import { forwardRef, useEffect, useState } from "react";
import { Bell, BellDot, CircleX, GitBranch, RefreshCw, TerminalSquare, TriangleAlert } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { TAB_SIZES, useIde } from "@/lib/ide";
import { PROFILE_CONTRIBUTIONS, languageLabel } from "@/lib/files";
import { ENCODINGS } from "@/lib/encode";
import { cursorPosition } from "@/lib/editorDom";
import { DropMenu } from "./Menu";

const CELL = "flex h-full items-center gap-[5px] px-2 text-[12px] leading-none text-vs-statusbar-fg";

const Item = forwardRef(function Item({ label, className = "", children, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      className={`${CELL} hover:bg-white/20 focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-white ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});

const START = { line: 1, col: 1 };

function useCursor(root, fileId) {
  const [position, setPosition] = useState(START);

  useEffect(() => {
    setPosition(START);
  }, [fileId]);

  useEffect(() => {
    if (!root) return undefined;
    const read = () => {
      const next = cursorPosition(root);
      if (next) setPosition(next);
    };
    document.addEventListener("selectionchange", read);
    return () => document.removeEventListener("selectionchange", read);
  }, [root]);

  return position;
}

const Glyph = ({ icon: Icon, className = "" }) => (
  <Icon className={`h-[13px] w-[13px] ${className}`} strokeWidth={1.8} />
);

export default function StatusBar() {
  const { activeFile, activeId } = useWorkspace();
  const ide = useIde();
  const cursor = useCursor(ide.editorEl, activeId);
  const errors = ide.problems.filter((p) => p.severity === "error").length;
  const warnings = ide.problems.length - errors;
  const text = activeFile && activeFile.kind !== "pdf";

  const spaces = TAB_SIZES.map((size) => ({
    title: `Spaces: ${size}`,
    checked: ide.tabSize === size,
    run: () => ide.setTabSize(size),
  }));

  const encodings = ENCODINGS.map((encoding) => ({
    title: `Download as ${encoding}`,
    checked: ide.encoding === encoding,
    disabled: !text,
    run: () => {
      ide.setEncoding(encoding);
      ide.download(activeFile, encoding);
    },
  }));

  const endings = ["LF", "CRLF"].map((eol) => ({
    title: eol,
    checked: ide.eol === eol,
    run: () => ide.setEol(eol),
  }));

  const notes = ide.notes.list.length
    ? [
        ...ide.notes.list.slice(0, 8).map((note) => ({
          title: note.message,
          run: () => ide.openPanel("output"),
        })),
        "-",
        { title: "Clear All Notifications", run: ide.clearNotes },
      ]
    : [{ title: "No new notifications", disabled: true }];

  return (
    <footer className="flex h-full select-none items-stretch justify-between overflow-hidden bg-vs-statusbar text-vs-statusbar-fg">
      <div className="flex items-stretch">
        <Item
          label={`main branch, ${PROFILE_CONTRIBUTIONS.total} contributions in the last year`}
          onClick={() => ide.revealView("scm")}
        >
          <Glyph icon={GitBranch} />
          main
        </Item>
        <Item label="Sync with GitHub" onClick={ide.sync} disabled={ide.syncing} className="max-sm:hidden">
          <Glyph icon={RefreshCw} className={ide.syncing ? "animate-spin" : ""} />
        </Item>
        <Item label={`${errors} errors, ${warnings} warnings`} onClick={() => ide.openPanel("problems")}>
          <Glyph icon={CircleX} />
          {errors}
          <Glyph icon={TriangleAlert} className="ml-1" />
          {warnings}
        </Item>
      </div>

      <div className="flex items-stretch">
        <Item
          label={`Line ${cursor.line}, column ${cursor.col}. Go to line`}
          onClick={() => ide.openPalette(":")}
          disabled={!activeFile}
          className="max-lg:hidden"
        >
          Ln {cursor.line}, Col {cursor.col}
        </Item>
        <DropMenu side="top" items={spaces} trigger={<Item className="max-lg:hidden">Spaces: {ide.tabSize}</Item>} />
        <DropMenu side="top" items={encodings} trigger={<Item className="max-sm:hidden">{ide.encoding}</Item>} />
        <DropMenu side="top" items={endings} trigger={<Item className="max-sm:hidden">{ide.eol}</Item>} />
        <span className={CELL}>{languageLabel(activeFile)}</span>

        <Item
          label={ide.panelOpen ? "Hide panel" : "Show panel"}
          aria-pressed={ide.panelOpen}
          onClick={ide.commands["view.panel"].run}
        >
          <Glyph icon={TerminalSquare} />
        </Item>

        <DropMenu
          side="top"
          items={notes}
          onOpenChange={(open) => {
            if (!open) ide.readNotes();
          }}
          trigger={
            <Item label={ide.notes.unread ? `Notifications, ${ide.notes.unread} unread` : "Notifications"}>
              <Glyph icon={ide.notes.unread ? BellDot : Bell} />
            </Item>
          }
        />
      </div>
    </footer>
  );
}
