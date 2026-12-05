import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useWorkspace } from "@/lib/workspace";
import { useIsNarrow } from "@/hooks/useMediaQuery";
import { GITHUB_OWNER, WORKSPACE_NAME, getFile, loadRepoChunk, repoFor } from "@/lib/files";
import { filePath, runCommand } from "@/lib/shell";
import { answer } from "@/lib/ask";
import { encodeText, withEol } from "@/lib/encode";
import { revealLine } from "@/lib/editorDom";
import { REPOS, askData, readFileFull, resumeUrl, shellData } from "@/lib/siteData";
import { DOCS } from "@/content/docs";
import { contactLinks } from "@/data/portfolio-data";
import { BOOT_LINES, PS_PROMPT } from "@/components/ide/bootScript";

const IdeContext = createContext(null);

export const PROFILES = ["powershell", "bash"];
export const TAB_SIZES = [2, 4, 8];
export const SITE_SOURCE = `https://github.com/${GITHUB_OWNER}/${GITHUB_OWNER.toLowerCase()}.github.io`;

const promptFor = (profile) => (profile === "bash" ? `${WORKSPACE_NAME} $ ` : PS_PROMPT);

const stamp = () => new Date().toLocaleTimeString([], { hour12: false });

const BUILT = shellData.generatedAt?.slice(0, 10) ?? "unknown";

export const openExternal = (href) => window.open(href, "_blank", "noopener,noreferrer");

function saveAs(href, name) {
  const link = document.createElement("a");
  link.href = href;
  link.download = name;
  link.click();
}

function usePersisted(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      const sameShape =
        typeof stored === typeof initial && Array.isArray(stored) === Array.isArray(initial);
      return stored !== null && sameShape ? stored : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, setValue];
}

const firstTerminal = () => ({
  list: [{ id: 1, group: 1, profile: "powershell", lines: BOOT_LINES, history: [], failed: false }],
  activeId: 1,
  seq: 1,
});

function addTerminal(state, profile, split) {
  const id = state.seq + 1;
  const current = state.list.find((t) => t.id === state.activeId);
  const group = split && current ? current.group : id;
  return {
    seq: id,
    activeId: id,
    list: [...state.list, { id, group, profile, lines: [], history: [], failed: false }],
  };
}

async function runChecks() {
  const check = async (name, test) => {
    try {
      const detail = await test();
      return { name, ok: !detail, detail: detail || "" };
    } catch (error) {
      return { name, ok: false, detail: error.message };
    }
  };

  return Promise.all([
    check("resume.pdf is reachable", async () => {
      const res = await fetch(resumeUrl(), { method: "HEAD", cache: "no-store" });
      if (!res.ok) return `server returned ${res.status}`;
      return res.headers.get("content-type")?.includes("pdf") ? "" : "response is not a PDF";
    }),
    check("every document has a renderer", () => {
      const missing = shellData.files.filter((f) => f.kind === "doc" && !DOCS[f.doc]);
      return missing.map((f) => f.name).join(", ");
    }),
    check("contact links are well formed", () => {
      const bad = contactLinks.filter((c) => !/^(mailto:.+@.+|tel:\+?\d+|https:\/\/.+)$/.test(c.href));
      return bad.map((c) => c.label).join(", ");
    }),
    ...REPOS.map((repo) =>
      check(`${repo.repo} data loads`, async () =>
        (await loadRepoChunk(repo.repo)) ? "" : "no data file in this build"
      )
    ),
  ]);
}

export function IdeProvider({ children }) {
  const ws = useWorkspace();
  const isNarrow = useIsNarrow();
  const { activeFile, activeId, open } = ws;

  const [view, setView] = useState("explorer");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelTab, setPanelTab] = useState("terminal");
  const [panelMax, setPanelMax] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [splitId, setSplitId] = useState(null);
  const [windowState, setWindowState] = useState("normal");
  const [editorEl, setEditorEl] = useState(null);
  const [minimap, setMinimap] = usePersisted("vd-minimap", true);
  const [zoom, setZoom] = usePersisted("vd-zoom", 1);
  const [tabSize, setTabSize] = usePersisted("vd-tab-size", 2);
  const [eol, setEol] = usePersisted("vd-eol", "LF");
  const [encoding, setEncoding] = usePersisted("vd-encoding", "UTF-8");
  const [pins, setPins] = usePersisted("vd-pins", []);
  const [terminals, setTerminals] = useState(firstTerminal);
  const [focusTick, setFocusTick] = useState(0);
  const [problems, setProblems] = useState([]);
  const [output, setOutput] = useState(() => [{ time: stamp(), message: `site data built ${BUILT}` }]);
  const [notes, setNotes] = useState(() => ({
    unread: 0,
    list: [{ time: stamp(), message: `Site data built ${BUILT}` }],
  }));
  const [tests, setTests] = useState({ running: false, results: null });
  const [syncing, setSyncing] = useState(false);
  const paletteSeed = useRef("");

  const log = (message) =>
    setOutput((prev) => [...prev.slice(-199), { time: stamp(), message }]);

  const notify = (message) => {
    setNotes((prev) => ({
      unread: prev.unread + 1,
      list: [{ time: stamp(), message }, ...prev.list].slice(0, 20),
    }));
    log(message);
  };

  const replaceProblems = (source, items) =>
    setProblems((prev) => [...prev.filter((p) => p.source !== source), ...items]);

  useEffect(() => {
    const add = (message) => {
      if (/ResizeObserver loop/.test(message)) return;
      setProblems((prev) => [...prev.slice(-49), { severity: "error", source: "Runtime", message }]);
    };
    const onError = (e) => add(e.message || "Unknown error");
    const onRejection = (e) => add(String(e.reason?.message ?? e.reason));
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  useEffect(() => {
    if (!isNarrow) setDrawerOpen(false);
  }, [isNarrow]);

  const firstRender = useRef(true);
  useEffect(() => {
    if (activeId) {
      const file = getFile(activeId);
      if (file) log(`opened ${filePath(file)}`);
    }
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setDrawerOpen(false);
    setPanelMax(false);
  }, [activeId]);

  const showView = (next) => {
    const visible = isNarrow ? drawerOpen : !sidebarHidden;
    const hide = visible && view === next;
    setView(next);
    if (isNarrow) {
      setDrawerOpen(!hide);
      setChatOpen(false);
    } else setSidebarHidden(hide);
  };

  const revealView = (next) => {
    setView(next);
    if (isNarrow) setDrawerOpen(true);
    else setSidebarHidden(false);
  };

  const toggleSidebar = () => {
    if (isNarrow) setDrawerOpen((v) => !v);
    else setSidebarHidden((v) => !v);
  };

  const openPanel = (tab = panelTab) => {
    setPanelOpen(true);
    setPanelTab(tab);
    setDrawerOpen(false);
    if (tab === "terminal") {
      setTerminals((s) => (s.list.length ? s : addTerminal(s, "powershell", false)));
      setFocusTick((n) => n + 1);
    }
  };

  const closePanel = () => {
    setPanelOpen(false);
    setPanelMax(false);
  };

  const newTerminal = (profile = "powershell", split = false) => {
    setTerminals((s) => addTerminal(s, profile, split));
    setPanelOpen(true);
    setPanelTab("terminal");
    setFocusTick((n) => n + 1);
  };

  const killTerminal = (id = terminals.activeId) => {
    const list = terminals.list.filter((t) => t.id !== id);
    setTerminals((s) => {
      const rest = s.list.filter((t) => t.id !== id);
      const activeNext = s.activeId === id ? rest[rest.length - 1]?.id ?? null : s.activeId;
      return { ...s, list: rest, activeId: activeNext };
    });
    if (!list.length) closePanel();
  };

  const clearTerminal = (id = terminals.activeId) =>
    setTerminals((s) => ({
      ...s,
      list: s.list.map((t) => (t.id === id ? { ...t, lines: [], failed: false } : t)),
    }));

  const selectTerminal = (id) => {
    setTerminals((s) => ({ ...s, activeId: id }));
    setFocusTick((n) => n + 1);
  };

  const record = (state, id, input, result) => ({
    ...state,
    activeId: id,
    list: state.list.map((t) =>
      t.id !== id
        ? t
        : {
            ...t,
            failed: !result.ok,
            history: input.trim() ? [...t.history, input] : t.history,
            lines: result.clear
              ? []
              : [...t.lines, { kind: "cmd", prompt: promptFor(t.profile), text: input }, ...result.lines],
          }
    ),
  });

  const applyEffect = (effect, id) => {
    if (effect?.type === "open") open(effect.id);
    else if (effect?.type === "url") openExternal(effect.href);
    else if (effect?.type === "exit") killTerminal(id);
  };

  const exec = (id, input) => {
    const result = runCommand(input, shellData);
    setTerminals((s) => record(s, id, input, result));
    if (input.trim()) log(`terminal: ${input.trim()}`);
    applyEffect(result.effect, id);
  };

  const runInTerminal = (input) => {
    const result = runCommand(input, shellData);
    setTerminals((s) => {
      const ready = s.list.length ? s : addTerminal(s, "powershell", false);
      return record(ready, ready.activeId, input, result);
    });
    openPanel("terminal");
    log(`terminal: ${input}`);
    applyEffect(result.effect, terminals.activeId);
  };

  const runFile = (file = activeFile) => {
    if (!file) return;
    runInTerminal(`${file.kind === "doc" ? "cat" : "run"} ${filePath(file)}`);
  };

  const ask = (question) => {
    const text = question.trim();
    if (!text) return;
    const reply = answer(text, askData);
    setMessages((prev) => [...prev, { role: "user", text }, { role: "assistant", ...reply }]);
  };

  const openChat = (question) => {
    setChatOpen(true);
    setDrawerOpen(false);
    if (question) ask(question);
  };

  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`Copied ${label}`);
    } catch {
      notify(`Could not copy ${label}: the browser blocked the clipboard`);
    }
  };

  const copyLink = (file = activeFile) => {
    if (!file) return;
    const { origin, pathname } = window.location;
    copy(`${origin}${pathname}#/${filePath(file)}`, `link to ${file.name}`);
  };

  const copyContents = async (file = activeFile) => {
    if (!file || file.kind === "pdf") return;
    copy(withEol((await readFileFull(file)) ?? "", eol), `contents of ${file.name}`);
  };

  const download = async (file = activeFile, as = encoding) => {
    if (!file) return;
    if (file.kind === "pdf") {
      saveAs(resumeUrl(), "vedant-daga-resume.pdf");
      return;
    }
    const text = withEol((await readFileFull(file)) ?? "", eol);
    const url = URL.createObjectURL(new Blob([encodeText(text, as)]));
    const name = file.kind === "repo" ? `${file.repo}-README.md` : file.name;
    saveAs(url, name);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`Downloaded ${name} (${as}, ${eol})`);
  };

  const runTests = async () => {
    setTests({ running: true, results: null });
    const results = await runChecks();
    const failed = results.filter((r) => !r.ok);
    setTests({ running: false, results });
    replaceProblems(
      "Testing",
      failed.map((r) => ({ severity: "error", source: "Testing", message: `${r.name}: ${r.detail}` }))
    );
    notify(`Tests: ${results.length - failed.length} passed, ${failed.length} failed`);
  };

  const sync = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      const res = await fetch(
        `https://api.github.com/users/${GITHUB_OWNER}/repos?per_page=100&sort=pushed`,
        { cache: "no-store" }
      );
      if (!res.ok) throw new Error(`GitHub returned ${res.status}`);
      const built = new Date(shellData.generatedAt);
      const newer = (await res.json()).filter(
        (r) => shellData.repos[r.name] && new Date(r.pushed_at) > built
      );
      replaceProblems(
        "Sync",
        newer.map((r) => ({
          severity: "warning",
          source: "Sync",
          message: `${r.name} was pushed ${r.pushed_at.slice(0, 10)}, after this build`,
        }))
      );
      notify(
        newer.length
          ? `Repositories pushed after this build: ${newer.length}`
          : "Up to date with GitHub"
      );
    } catch (error) {
      notify(`Sync failed: ${error.message}`);
    } finally {
      setSyncing(false);
    }
  };

  const openPalette = (seed = "") => {
    paletteSeed.current = seed;
    ws.setPaletteOpen(true);
  };

  const splitEditor = () => {
    if (activeId) setSplitId(activeId);
  };

  const gotoLine = (number) => {
    if (editorEl && number > 0) revealLine(editorEl, number);
  };

  const zoomBy = (delta) =>
    setZoom((z) => Math.min(1.6, Math.max(0.8, Math.round((z + delta) * 10) / 10)));

  const toggleFullscreen = () => {
    const done = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
    done?.catch(() => notify("Full screen was blocked by the browser"));
  };

  const closeWindow = () => {
    ws.closeAll();
    setSplitId(null);
    closePanel();
    setChatOpen(false);
    setDrawerOpen(false);
    setWindowState("closed");
  };

  const resetLayout = () => {
    setView("explorer");
    setSidebarHidden(false);
    closePanel();
    setChatOpen(false);
    setSplitId(null);
    setMinimap(true);
    setZoom(1);
    document.documentElement.style.removeProperty("--ide-panel");
    try {
      localStorage.removeItem("vd-panel-h");
    } catch {}
  };

  const togglePin = (repo) =>
    setPins((prev) => (prev.includes(repo) ? prev.filter((p) => p !== repo) : [...prev, repo]));

  const command = (title, run, extra) => ({ title, run, ...extra });
  const noFile = { disabled: !activeFile };
  const demo = repoFor(activeFile)?.homepage;

  const commands = {
    "file.open": command("Go to File...", () => openPalette(""), { keys: "Ctrl+P" }),
    palette: command("Show All Commands", () => openPalette(">"), { keys: "Ctrl+Shift+P" }),
    "file.resume": command("Open Resume", () => open("resume")),
    "file.download": command("Download Active File", () => download(), noFile),
    "file.copyLink": command("Copy Link to File", () => copyLink(), noFile),
    "file.close": command("Close Editor", () => ws.close(activeId), noFile),
    "file.closeOthers": command("Close Other Editors", () => ws.closeOthers(activeId), {
      disabled: !activeFile || ws.tabs.length < 2,
    }),
    "file.closeAll": command("Close All Editors", ws.closeAll, { disabled: !ws.tabs.length }),
    "file.github": command("Open on GitHub", () =>
      openExternal(repoFor(activeFile)?.htmlUrl ?? `https://github.com/${GITHUB_OWNER}`)
    ),
    "edit.copy": command("Copy Selection", () => {
      const text = String(window.getSelection());
      if (text) copy(text, "selection");
      else notify("Nothing is selected");
    }),
    "edit.copyFile": command("Copy File Contents", () => copyContents(), {
      disabled: !activeFile || activeFile.kind === "pdf",
    }),
    "selection.all": command("Select All", () => window.getSelection().selectAllChildren(editorEl)),
    "selection.line": command("Select Line...", () => openPalette(":"), noFile),
    "selection.clear": command("Clear Selection", () => window.getSelection().removeAllRanges()),
    "view.explorer": command("Explorer", () => revealView("explorer")),
    "view.scm": command("Source Control", () => revealView("scm")),
    "view.debug": command("Run and Debug", () => revealView("debug")),
    "view.extensions": command("Extensions", () => revealView("extensions")),
    "view.testing": command("Testing", () => revealView("testing")),
    "view.chat": command("Copilot Chat", () => (chatOpen ? setChatOpen(false) : openChat())),
    "view.problems": command("Problems", () => openPanel("problems")),
    "view.output": command("Output", () => openPanel("output")),
    "view.debugConsole": command("Debug Console", () => openPanel("debug")),
    "view.terminal": command(
      "Terminal",
      () => (panelOpen && panelTab === "terminal" ? closePanel() : openPanel("terminal")),
      { keys: "Ctrl+`" }
    ),
    "view.ports": command("Ports", () => openPanel("ports")),
    "view.sidebar": command("Toggle Primary Side Bar", toggleSidebar, { keys: "Ctrl+B" }),
    "view.panel": command("Toggle Panel", () => (panelOpen ? closePanel() : openPanel()), {
      keys: "Ctrl+J",
    }),
    "view.split": command("Split Editor Right", splitEditor, { keys: "Ctrl+\\", ...noFile }),
    "view.minimap": command("Minimap", () => setMinimap((v) => !v), { checked: minimap }),
    "view.zoomIn": command("Zoom In Editor", () => zoomBy(0.1)),
    "view.zoomOut": command("Zoom Out Editor", () => zoomBy(-0.1)),
    "view.zoomReset": command("Reset Editor Zoom", () => setZoom(1)),
    "view.fullscreen": command("Toggle Full Screen", toggleFullscreen, {
      disabled: !document.fullscreenEnabled,
    }),
    "view.reset": command("Reset Layout", resetLayout),
    "go.back": command("Back", () => window.history.back(), { disabled: !ws.canBack }),
    "go.forward": command("Forward", () => window.history.forward(), { disabled: !ws.canForward }),
    "go.line": command("Go to Line...", () => openPalette(":"), { keys: "Ctrl+G", ...noFile }),
    "go.symbol": command("Go to Symbol...", () => openPalette("@"), noFile),
    "go.next": command("Next Editor", () => ws.cycle(1), { keys: "Ctrl+PageDown" }),
    "go.previous": command("Previous Editor", () => ws.cycle(-1), { keys: "Ctrl+PageUp" }),
    "run.file": command("Run Active File", () => runFile(), noFile),
    "run.demo": command("Open Live Demo", () => openExternal(demo), { disabled: !demo }),
    "run.tests": command("Run All Tests", () => {
      revealView("testing");
      runTests();
    }),
    "term.new": command("New Terminal", () => newTerminal()),
    "term.split": command("Split Terminal", () => newTerminal("powershell", true)),
    "term.clear": command("Clear Terminal", () => clearTerminal()),
    "term.kill": command("Kill Terminal", () => killTerminal(), { disabled: !terminals.list.length }),
    "help.welcome": command("Welcome", () => ws.setActiveId(null)),
    "help.about": command("About", () => open("about")),
    "help.shortcuts": command("Keyboard Shortcuts", () => openPalette(">")),
    "help.contact": command("Contact", () => open("contact")),
    "help.source": command("View Site Source", () => openExternal(SITE_SOURCE)),
  };

  const value = {
    isNarrow,
    view,
    showView,
    revealView,
    drawerOpen,
    setDrawerOpen,
    sidebarVisible: isNarrow ? drawerOpen : !sidebarHidden,
    sidebarHidden,
    toggleSidebar,
    panelOpen,
    panelTab,
    panelMax,
    setPanelMax,
    openPanel,
    closePanel,
    terminals,
    focusTick,
    exec,
    runInTerminal,
    runFile,
    newTerminal,
    killTerminal,
    clearTerminal,
    selectTerminal,
    chatOpen,
    setChatOpen,
    openChat,
    messages,
    ask,
    clearChat: () => setMessages([]),
    splitId,
    setSplitId,
    splitEditor,
    windowState,
    setWindowState,
    closeWindow,
    toggleFullscreen,
    editorEl,
    setEditorEl,
    gotoLine,
    minimap,
    zoom,
    tabSize,
    setTabSize,
    eol,
    setEol,
    encoding,
    setEncoding,
    pins,
    togglePin,
    problems,
    clearProblems: () => setProblems([]),
    output,
    clearOutput: () => setOutput([]),
    notes,
    readNotes: () => setNotes((prev) => ({ ...prev, unread: 0 })),
    clearNotes: () => setNotes({ unread: 0, list: [] }),
    tests,
    runTests,
    syncing,
    sync,
    copy,
    copyLink,
    copyContents,
    download,
    openPalette,
    paletteSeed,
    commands,
  };

  return <IdeContext.Provider value={value}>{children}</IdeContext.Provider>;
}

export function useIde() {
  const ctx = useContext(IdeContext);
  if (!ctx) throw new Error("useIde must be used inside <IdeProvider>");
  return ctx;
}
