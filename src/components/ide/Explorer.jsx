import { useState } from "react";
import { MoreHorizontal, Pin } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { useIde } from "@/lib/ide";
import { TREE, WORKSPACE_NAME, repoFor } from "@/lib/files";
import { showSymbol, useSymbols } from "@/lib/editorDom";
import { relativeTime } from "@/lib/time";
import { IconButton, SectionHeader, SidePane, Twisty } from "./SidePane";
import { DropMenu } from "./Menu";
import FileIcon from "./FileIcon";

const indent = (depth) => ({ paddingLeft: `${8 + depth * 12}px` });

const FOLDERS = TREE.filter((n) => n.kind === "folder").map((n) => n.id);

function FileRow({ file, depth, isActive, pinned, onOpen }) {
  return (
    <button
      type="button"
      className="vs-row"
      style={indent(depth)}
      data-active={isActive || undefined}
      onClick={() => onOpen(file.id)}
      title={file.name}
    >
      <FileIcon ext={file.ext} className="h-4 w-4 flex-none" />
      <span className="truncate">{file.name}</span>
      <span className="ml-auto flex flex-none items-center gap-1 pr-1">
        {pinned ? <Pin aria-label="Pinned" className="h-3 w-3 text-vs-descr" /> : null}
        {file.inProgress ? (
          <span title="In progress" className="text-[15px] leading-none text-vs-accent">
            •
          </span>
        ) : null}
      </span>
    </button>
  );
}

export default function Explorer() {
  const { activeId, activeFile, open } = useWorkspace();
  const ide = useIde();
  const [expanded, setExpanded] = useState(() => new Set(["projects"]));
  const [rootOpen, setRootOpen] = useState(true);
  const [panes, setPanes] = useState({ outline: false, timeline: false });
  const [shown, setShown] = useState({ outline: true, timeline: true });
  const symbols = useSymbols(ide.editorEl);
  const commits = repoFor(activeFile)?.commits ?? [];

  const toggle = (id) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const flip = (set, key) => set((prev) => ({ ...prev, [key]: !prev[key] }));

  const pinned = (file) => ide.pins.includes(file.repo);

  const menu = [
    {
      title: "Collapse Folders",
      run: () => setExpanded(new Set()),
    },
    {
      title: "Expand Folders",
      run: () => {
        setRootOpen(true);
        setExpanded(new Set(FOLDERS));
      },
    },
    "-",
    { title: "Outline", checked: shown.outline, run: () => flip(setShown, "outline") },
    { title: "Timeline", checked: shown.timeline, run: () => flip(setShown, "timeline") },
  ];

  const row = (file, depth) => (
    <FileRow
      key={file.id}
      file={file}
      depth={depth}
      pinned={pinned(file)}
      isActive={activeId === file.id}
      onOpen={open}
    />
  );

  return (
    <SidePane
      title="Explorer"
      actions={<DropMenu items={menu} trigger={<IconButton label="Explorer actions" icon={MoreHorizontal} />} />}
    >
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden pb-2">
        <button
          type="button"
          className="vs-row font-semibold uppercase tracking-[0.02em]"
          style={{ paddingLeft: "8px", fontSize: "11px" }}
          onClick={() => setRootOpen((v) => !v)}
          aria-expanded={rootOpen}
        >
          <Twisty open={rootOpen} />
          <span className="truncate">{WORKSPACE_NAME}</span>
        </button>

        {rootOpen
          ? TREE.map((node) => {
              if (node.kind !== "folder") return row(node, 1);
              const isOpen = expanded.has(node.id);
              const children = [...node.children].sort((a, b) => pinned(b) - pinned(a));
              return (
                <div key={node.id}>
                  <button
                    type="button"
                    className="vs-row"
                    style={indent(1)}
                    onClick={() => toggle(node.id)}
                    aria-expanded={isOpen}
                  >
                    <Twisty open={isOpen} />
                    <span className="truncate">{node.name}</span>
                  </button>
                  {isOpen ? children.map((child) => row(child, 2)) : null}
                </div>
              );
            })
          : null}
      </div>

      {shown.outline ? (
        <div className="flex max-h-[35%] min-h-0 flex-none flex-col border-t border-vs-border">
          <SectionHeader title="Outline" open={panes.outline} onToggle={() => flip(setPanes, "outline")} />
          {panes.outline ? (
            <div className="min-h-0 overflow-y-auto">
              {symbols.length ? (
                symbols.map((symbol, i) => (
                  <button
                    key={`${symbol.label}-${i}`}
                    type="button"
                    className="vs-row"
                    style={indent(Math.max(1, symbol.depth - 1))}
                    title={symbol.label}
                    onClick={() => {
                      showSymbol(symbol);
                      ide.setDrawerOpen(false);
                    }}
                  >
                    <span className="truncate">{symbol.label}</span>
                  </button>
                ))
              ) : (
                <p className="px-5 py-1 text-[12px] text-vs-descr">No symbols found</p>
              )}
            </div>
          ) : null}
        </div>
      ) : null}

      {shown.timeline ? (
        <div className="flex max-h-[35%] min-h-0 flex-none flex-col border-t border-vs-border">
          <SectionHeader title="Timeline" open={panes.timeline} onToggle={() => flip(setPanes, "timeline")} />
          {panes.timeline ? (
            <div className="min-h-0 overflow-y-auto">
              {commits.length ? (
                commits.map((c) => (
                  <a
                    key={c.sha}
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="vs-row"
                    style={indent(1)}
                    title={c.message}
                  >
                    <span className="truncate">{c.message}</span>
                    <span className="ml-auto flex-none text-[11px] text-vs-descr">{relativeTime(c.date)}</span>
                  </a>
                ))
              ) : (
                <p className="px-5 py-1 text-[12px] text-vs-descr">No timeline information was provided.</p>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
    </SidePane>
  );
}
