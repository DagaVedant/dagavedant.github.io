
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { FILES, getFile } from "@/lib/files";

const STORAGE_KEY = "vd-workspace";

const WorkspaceContext = createContext(null);

function pathForFile(file) {
  return file.parent ? `${file.parent}/${file.name}` : file.name;
}

function pathFromHash(hash) {
  const raw = hash.replace(/^#\/?/, "");
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function fileIdFromHash(hash) {
  const path = pathFromHash(hash);
  if (!path) return null;
  for (const file of FILES.values()) {
    if (pathForFile(file) === path) return file.id;
  }
  return undefined;
}

function readStored() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.tabs)) return null;
    
    const tabs = parsed.tabs.filter((id) => FILES.has(id));
    if (tabs.length === 0) return null;
    const activeId = tabs.includes(parsed.activeId) ? parsed.activeId : tabs[tabs.length - 1];
    return { tabs, activeId };
  } catch {
    return null;
  }
}

const historyIndex = () => window.history.state?.i;

function writeStored(tabs, activeId) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ tabs, activeId }));
  } catch {}
}

function pageUrl(hashPathValue) {
  const base = window.location.pathname + window.location.search;
  return hashPathValue ? `${base}#/${hashPathValue}` : base;
}

export function WorkspaceProvider({ children }) {
  const restored = useRef(readStored()).current;
  const hashId = useRef(fileIdFromHash(window.location.hash)).current;
  const hashReady = useRef(false);

  const [tabs, setTabs] = useState(() => {
    const base = restored?.tabs ?? [];
    if (hashId && !base.includes(hashId)) return [...base, hashId];
    return base;
  });
  const [activeId, setActiveId] = useState(() => {
    if (hashId) return hashId;
    return restored?.activeId ?? null;
  });

  
  const [paletteOpen, setPaletteOpen] = useState(false);

  const [nav, setNav] = useState(() => {
    const i = historyIndex() ?? 0;
    return { i, max: i };
  });
  const navRef = useRef(nav);
  navRef.current = nav;

  const moveTo = useCallback((i, max) => {
    navRef.current = { i, max };
    setNav({ i, max });
  }, []);

  useEffect(() => {
    if (historyIndex() === undefined) window.history.replaceState({ i: 0 }, "");
  }, []);

  useEffect(() => {
    writeStored(tabs, activeId);
  }, [tabs, activeId]);

  const activeFile = useMemo(() => (activeId ? getFile(activeId) : null), [activeId]);

  useEffect(() => {
    document.title = activeFile ? `${activeFile.name} - Vedant Daga` : "Vedant Daga";
  }, [activeFile]);

  useEffect(() => {
    const desiredPath = activeFile ? pathForFile(activeFile) : "";
    const currentPath = pathFromHash(window.location.hash);
    const parsed = fileIdFromHash(window.location.hash);

    if (desiredPath === currentPath) {
      hashReady.current = true;
      return;
    }

    if (desiredPath === "" && parsed === undefined) {
      hashReady.current = true;
      return;
    }

    const url = pageUrl(desiredPath);
    if (!hashReady.current) {
      hashReady.current = true;
      window.history.replaceState({ i: navRef.current.i }, "", url);
    } else {
      const i = navRef.current.i + 1;
      window.history.pushState({ i }, "", url);
      moveTo(i, i);
    }
  }, [activeFile, moveTo]);

  useEffect(() => {
    const applyFromUrl = () => {
      const known = historyIndex();
      if (known === undefined) {
        const i = navRef.current.i + 1;
        window.history.replaceState({ i }, "");
        moveTo(i, i);
      } else {
        moveTo(known, Math.max(navRef.current.max, known));
      }

      const id = fileIdFromHash(window.location.hash);
      if (id === undefined) return;
      if (id) {
        setTabs((prev) => (prev.includes(id) ? prev : [...prev, id]));
        setActiveId(id);
      } else {
        setActiveId(null);
      }
    };

    window.addEventListener("hashchange", applyFromUrl);
    window.addEventListener("popstate", applyFromUrl);
    return () => {
      window.removeEventListener("hashchange", applyFromUrl);
      window.removeEventListener("popstate", applyFromUrl);
    };
  }, [moveTo]);

  const open = useCallback((id) => {
    if (!FILES.has(id)) return;
    setTabs((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setActiveId(id);
    setPaletteOpen(false);
  }, []);

  const close = useCallback((id) => {
    setTabs((prev) => {
      const index = prev.indexOf(id);
      if (index === -1) return prev;
      const next = prev.filter((t) => t !== id);

      setActiveId((current) => {
        if (current !== id) return current;
        if (next.length === 0) return null;
        
        return next[Math.min(index, next.length - 1)];
      });

      return next;
    });
  }, []);

  const closeAll = useCallback(() => {
    setTabs([]);
    setActiveId(null);
  }, []);

  const closeOthers = useCallback((id) => {
    setTabs((prev) => (prev.includes(id) ? [id] : prev));
    setActiveId(id);
  }, []);

  
  const cycle = useCallback(
    (delta) => {
      if (tabs.length < 2) return;
      const i = tabs.indexOf(activeId);
      const next = (i + delta + tabs.length) % tabs.length;
      setActiveId(tabs[next]);
    },
    [tabs, activeId]
  );

  const value = useMemo(
    () => ({
      tabs,
      activeId,
      activeFile,
      open,
      close,
      closeAll,
      closeOthers,
      cycle,
      setActiveId,
      paletteOpen,
      setPaletteOpen,
      canBack: nav.i > 0,
      canForward: nav.i < nav.max,
    }),
    [tabs, activeId, activeFile, open, close, closeAll, closeOthers, cycle, paletteOpen, nav]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside <WorkspaceProvider>");
  return ctx;
}
