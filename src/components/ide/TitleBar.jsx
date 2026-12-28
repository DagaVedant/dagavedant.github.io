import { ChevronLeft, ChevronRight, Search, Minus, Square, X, Menu } from "lucide-react";
import { useIde } from "@/lib/ide";
import { WORKSPACE_NAME } from "@/lib/files";
import { MenuBar } from "./Menu";

const MENUS = {
  File: ["file.open", "file.resume", "-", "file.download", "file.copyLink", "file.github", "-", "file.close", "file.closeOthers", "file.closeAll"],
  Edit: ["edit.copy", "edit.copyFile", "file.copyLink"],
  Selection: ["selection.all", "selection.line", "selection.clear"],
  View: ["palette", "-", "view.explorer", "view.scm", "view.debug", "view.extensions", "view.testing", "view.chat", "-", "view.problems", "view.output", "view.debugConsole", "view.terminal", "view.ports", "-", "view.sidebar", "view.panel", "view.split", "view.minimap", "-", "view.zoomIn", "view.zoomOut", "view.zoomReset", "view.fullscreen", "view.reset"],
  Go: ["go.back", "go.forward", "-", "file.open", "go.symbol", "go.line", "-", "go.next", "go.previous"],
  Run: ["run.file", "run.demo", "view.debug", "-", "run.tests"],
  Terminal: ["term.new", "term.split", "term.clear", "term.kill", "-", "run.file"],
  Help: ["help.welcome", "help.about", "help.shortcuts", "-", "help.contact", "help.source"],
};

const BUTTON =
  "flex h-6 min-w-6 items-center justify-center rounded-[3px] text-vs-descr hover:bg-white/10 hover:text-vs-text disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent";

function VSCodeLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
      <path
        d="M23.15 2.587 18.21.21a1.494 1.494 0 0 0-1.705.29l-9.46 8.63-4.12-3.128a.999.999 0 0 0-1.276.057L.327 7.261a1 1 0 0 0-.001 1.479L3.899 12 .326 15.26a1 1 0 0 0 .001 1.479L1.65 17.94a.999.999 0 0 0 1.276.057l4.12-3.128 9.46 8.63a1.492 1.492 0 0 0 1.704.29l4.942-2.377A1.5 1.5 0 0 0 24 20.06V3.94a1.5 1.5 0 0 0-.85-1.353Zm-5.146 14.861L10.826 12l7.178-5.448v10.896Z"
        fill="#0065A9"
      />
    </svg>
  );
}

function LayoutGlyph({ side, on }) {
  const rects = {
    left: { x: 1.5, y: 2.5, width: 4, height: 11 },
    panel: { x: 1.5, y: 9.5, width: 13, height: 4 },
    right: { x: 10.5, y: 2.5, width: 4, height: 11 },
  };
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
      <rect x="1.5" y="2.5" width="13" height="11" rx="1" stroke="currentColor" strokeWidth="1" fill="none" />
      <rect {...rects[side]} fill="currentColor" opacity={on ? 0.9 : 0.2} />
    </svg>
  );
}

export default function TitleBar() {
  const ide = useIde();
  const { commands, openPalette } = ide;

  const menus = Object.entries(MENUS).map(([label, ids]) => ({
    label,
    items: ids.map((id) => (id === "-" ? id : commands[id])),
  }));

  const arrow = (id, Icon) => (
    <button
      type="button"
      onClick={commands[id].run}
      disabled={commands[id].disabled}
      aria-label={commands[id].title}
      title={commands[id].title}
      className={BUTTON}
    >
      <Icon className="h-4 w-4" />
    </button>
  );

  const layout = (side, on, id, label) => (
    <button
      type="button"
      onClick={commands[id].run}
      aria-pressed={on}
      aria-label={label}
      title={label}
      className={BUTTON}
    >
      <LayoutGlyph side={side} on={on} />
    </button>
  );

  const windowButton = (label, onClick, icon, disabled) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`${BUTTON} w-7 ${label === "Close window" ? "hover:!bg-[#c42b1c] hover:!text-white" : ""}`}
    >
      {icon}
    </button>
  );

  return (
    <header className="flex h-full select-none items-center gap-2 border-b border-vs-border bg-vs-chrome px-2 text-[13px] text-vs-text">
      <div className="flex flex-none items-center gap-2 pl-1">
        <VSCodeLogo />

        <button
          type="button"
          onClick={ide.toggleSidebar}
          aria-label="Toggle side bar"
          aria-expanded={ide.drawerOpen}
          className={`${BUTTON} h-7 w-7 text-vs-text lg:hidden`}
        >
          <Menu className="h-[18px] w-[18px]" strokeWidth={1.6} />
        </button>

        <MenuBar menus={menus} className="hidden items-center lg:flex" />
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-center gap-2 px-2">
        <span className="hidden items-center sm:flex">
          {arrow("go.back", ChevronLeft)}
          {arrow("go.forward", ChevronRight)}
        </span>

        <button
          type="button"
          onClick={() => openPalette("")}
          title="Go to File (Ctrl+P)"
          className="flex h-[24px] w-full min-w-0 max-w-[560px] items-center justify-center gap-2 rounded-[6px] border border-vs-border bg-vs-editor/70 px-3 text-[12px] text-vs-descr transition-colors hover:bg-vs-editor"
        >
          <Search className="h-[13px] w-[13px] flex-none" />
          <span className="truncate text-vs-text/85">{WORKSPACE_NAME}</span>
        </button>
      </div>

      <div className="flex flex-none items-center gap-1">
        <a href="/" className="flex h-6 items-center whitespace-nowrap rounded-[3px] px-2 text-[12px] text-vs-descr hover:bg-white/10 hover:text-vs-text">
          Poster site
        </a>
        <span className="hidden items-center gap-1 pr-2 lg:flex">
          {layout("left", ide.sidebarVisible, "view.sidebar", "Toggle primary side bar")}
          {layout("panel", ide.panelOpen, "view.panel", "Toggle panel")}
          {layout("right", ide.chatOpen, "view.chat", "Toggle Copilot chat")}
        </span>
        {windowButton("Minimize window", () => ide.setWindowState("minimized"), <Minus className="h-[13px] w-[13px]" />)}
        {windowButton(
          "Toggle full screen",
          commands["view.fullscreen"].run,
          <Square className="h-[11px] w-[11px]" />,
          commands["view.fullscreen"].disabled
        )}
        {windowButton("Close window", ide.closeWindow, <X className="h-[15px] w-[15px]" />)}
      </div>
    </header>
  );
}
