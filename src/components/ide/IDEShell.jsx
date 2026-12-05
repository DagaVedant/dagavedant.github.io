import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { useIde } from "@/lib/ide";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { WORKSPACE_NAME, getFile } from "@/lib/files";
import QuickOpen from "./QuickOpen";
import PanelResizer from "./PanelResizer";
import TitleBar from "./TitleBar";
import ActivityBar from "./ActivityBar";
import Explorer from "./Explorer";
import { Extensions, RunAndDebug, SourceControl, Testing } from "./SideViews";
import Chat from "./Chat";
import TabStrip from "./TabStrip";
import Breadcrumb from "./Breadcrumb";
import Minimap from "./Minimap";
import Panel from "./Panel";
import StatusBar from "./StatusBar";
import FileIcon from "./FileIcon";
import { IconButton } from "./SidePane";
import { FilePane } from "./Editor";

const VIEWS = { scm: SourceControl, debug: RunAndDebug, extensions: Extensions, testing: Testing };

export default function IDEShell({ children }) {
  useGlobalKeys();

  const { activeFile } = useWorkspace();
  const ide = useIde();
  const isMobile = useIsMobile();

  const View = VIEWS[ide.view];
  const split = ide.splitId ? getFile(ide.splitId) : null;
  const hidden = ide.windowState !== "normal";
  const panel = !ide.panelOpen ? "closed" : ide.panelMax ? "max" : "open";

  const skipToContent = (e) => {
    e.preventDefault();
    ide.editorEl?.focus();
  };

  return (
    <>
      <div
        className="ide-root"
        data-sidebar={ide.drawerOpen ? "open" : "closed"}
        data-collapsed={ide.sidebarHidden || undefined}
        data-chat={ide.chatOpen ? "open" : "closed"}
        data-panel={panel}
        style={{ "--ide-tab": ide.tabSize }}
        inert={hidden ? "" : undefined}
      >
        <a
          href="#ide-editor-content"
          onClick={skipToContent}
          className="absolute left-2 top-2 z-[100] -translate-y-[200%] rounded-[3px] bg-vs-chrome px-3 py-2 text-[13px] text-vs-text outline outline-1 outline-vs-accent transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>

        <TitleBar />

        <div className="ide-middle">
          <ActivityBar />

          <div className="ide-sidebar-host">
            <div className="h-full" hidden={Boolean(View)}>
              <Explorer />
            </div>
            {View ? <View /> : null}
          </div>

          <div className="ide-main">
            <div className="ide-editor">
              <TabStrip />
              <Breadcrumb />

              <div className="flex min-h-0 overflow-hidden max-md:flex-col">
                <div className="flex min-h-0 min-w-0 flex-1">
                  <div
                    id="ide-editor-content"
                    ref={ide.setEditorEl}
                    tabIndex={-1}
                    className="ide-editor-scroll h-full flex-1 outline-none focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-vs-accent"
                  >
                    <div className="h-full" style={ide.zoom === 1 ? undefined : { zoom: ide.zoom }}>
                      {children}
                    </div>
                  </div>
                  {ide.minimap && !split && activeFile && activeFile.kind !== "pdf" ? (
                    <Minimap source={ide.editorEl} />
                  ) : null}
                </div>

                {split ? (
                  <section
                    aria-label={`Split editor, ${split.name}`}
                    className="flex min-h-0 min-w-0 flex-1 flex-col border-l border-vs-border max-md:border-l-0 max-md:border-t"
                  >
                    <div className="flex h-[30px] flex-none items-center gap-2 border-b border-vs-border bg-vs-chrome pl-3 pr-2 text-[13px]">
                      <FileIcon ext={split.ext} className="h-4 w-4 flex-none" />
                      <span className="min-w-0 flex-1 truncate">{split.name}</span>
                      <IconButton label="Close split editor" icon={X} onClick={() => ide.setSplitId(null)} />
                    </div>
                    <div className="ide-editor-scroll flex-1">
                      <FilePane file={split} />
                    </div>
                  </section>
                ) : null}
              </div>
            </div>

            {panel === "open" && !isMobile ? <PanelResizer /> : null}
            <Panel />
          </div>

          {ide.chatOpen ? (
            <div className="ide-chat-host">
              <Chat />
            </div>
          ) : null}
        </div>

        <div
          className="ide-scrim"
          role="presentation"
          onClick={() => {
            ide.setDrawerOpen(false);
            ide.setChatOpen(false);
          }}
        />

        <StatusBar />
        <QuickOpen />
      </div>

      {hidden ? <WindowPlaceholder state={ide.windowState} onRestore={() => ide.setWindowState("normal")} /> : null}
    </>
  );
}

function WindowPlaceholder({ state, onRestore }) {
  const action = state === "closed" ? "Reopen" : "Restore";
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Window ${state}`}
      className="fixed inset-0 z-[95] flex items-end bg-black"
      onKeyDown={(e) => {
        if (e.key === "Escape") onRestore();
      }}
    >
      <div className="flex h-11 w-full items-center border-t border-vs-border bg-vs-chrome px-2">
        <button
          type="button"
          autoFocus
          onClick={onRestore}
          className="flex h-8 items-center gap-2 rounded-[4px] px-3 text-[13px] text-vs-text hover:bg-white/10"
        >
          <img src="/favicon.svg" alt="" className="h-4 w-4" />
          {action} {WORKSPACE_NAME}
        </button>
      </div>
    </div>
  );
}

const KEYS = {
  p: "file.open",
  b: "view.sidebar",
  j: "view.panel",
  g: "go.line",
  "\\": "view.split",
  pagedown: "go.next",
  pageup: "go.previous",
};

function useGlobalKeys() {
  const ide = useIde();
  const latest = useRef(ide);
  latest.current = ide;

  useEffect(() => {
    const onKeyDown = (e) => {
      const current = latest.current;
      if (current.windowState !== "normal") return;
      if (e.key === "Escape" && current.isNarrow && (current.drawerOpen || current.chatOpen)) {
        current.setDrawerOpen(false);
        current.setChatOpen(false);
        return;
      }
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      let id;
      if (e.code === "Backquote" || key === "`") id = "view.terminal";
      else if (e.shiftKey) id = key === "p" ? "palette" : undefined;
      else id = KEYS[key];
      const command = current.commands[id];
      if (!command || command.disabled) return;
      e.preventDefault();
      command.run();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
