import { useEffect, useRef, useState } from "react";
import { useWorkspace } from "@/lib/workspace";
import { useIde } from "@/lib/ide";
import { ALL_FILES } from "@/lib/files";
import { rankFiles } from "@/lib/fuzzy";
import { showSymbol, useSymbols } from "@/lib/editorDom";
import FileIcon from "./FileIcon";

function Highlighted({ text, indices }) {
  if (!indices?.length) return text;
  const set = new Set(indices);
  return (
    <>
      {[...text].map((ch, i) =>
        set.has(i) ? (
          <span key={i} className="font-semibold text-vs-accent">
            {ch}
          </span>
        ) : (
          <span key={i}>{ch}</span>
        )
      )}
    </>
  );
}

export default function QuickOpen() {
  const { paletteOpen, setPaletteOpen, open } = useWorkspace();
  const ide = useIde();
  const symbols = useSymbols(ide.editorEl);

  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (!paletteOpen) return;
    setQuery(ide.paletteSeed.current);
    ide.paletteSeed.current = "";
    setIndex(0);
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [paletteOpen]);

  useEffect(() => {
    setIndex(0);
  }, [query]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-i="${index}"]`)?.scrollIntoView({ block: "nearest" });
  }, [index]);

  if (!paletteOpen) return null;

  const prefix = [">", ":", "@"].includes(query[0]) ? query[0] : "";
  const term = query.slice(prefix.length).trim().toLowerCase();

  const modes = {
    "": () => ({
      title: "Go to File",
      empty: "No matching files",
      items: rankFiles(ALL_FILES, query)
        .slice(0, 12)
        .map(({ file, indices }) => ({
          key: file.id,
          icon: file.ext,
          label: file.name,
          indices,
          detail: file.parent,
          run: () => open(file.id),
        })),
    }),
    ">": () => ({
      title: "Command Palette",
      empty: "No matching commands",
      items: Object.entries(ide.commands)
        .filter(([, c]) => !c.disabled && c.title.toLowerCase().includes(term))
        .map(([id, c]) => ({
          key: id,
          label: c.title,
          trailing: c.keys,
          run: () => setTimeout(c.run, 20),
        })),
    }),
    ":": () => {
      const line = Number(term);
      return {
        title: "Go to Line",
        empty: "Type a line number",
        items:
          Number.isInteger(line) && line > 0
            ? [{ key: "line", label: `Go to line ${line}`, run: () => ide.gotoLine(line) }]
            : [],
      };
    },
    "@": () => ({
      title: "Go to Symbol",
      empty: "No symbols found",
      items: symbols
        .filter((s) => s.label.toLowerCase().includes(term))
        .map((s, i) => ({ key: `${s.label}-${i}`, label: s.label, run: () => showSymbol(s) })),
    }),
  };

  const { title, empty, items } = modes[prefix]();

  const choose = (i) => {
    setPaletteOpen(false);
    items[i]?.run();
  };

  const move = (delta) => setIndex((i) => (items.length ? (i + delta + items.length) % items.length : 0));

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setPaletteOpen(false);
    } else if (e.key === "ArrowDown" || (e.key === "n" && e.ctrlKey)) {
      e.preventDefault();
      move(1);
    } else if (e.key === "ArrowUp" || (e.key === "p" && e.ctrlKey)) {
      e.preventDefault();
      move(-1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(index);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80]"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setPaletteOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="mx-auto mt-[6px] w-[min(600px,92vw)] overflow-hidden rounded-[6px] border border-vs-border bg-vs-quickinput shadow-[0_8px_28px_rgba(0,0,0,0.55)]"
        onKeyDown={onKeyDown}
      >
        <div className="p-[6px]">
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search files by name"
            aria-label={title}
            spellCheck={false}
            className="h-[26px] w-full border border-vs-accent bg-vs-contrast px-2 text-[13px] text-vs-text outline-none placeholder:text-vs-descr"
          />
        </div>

        <ul ref={listRef} className="max-h-[42vh] overflow-y-auto pb-1" role="listbox">
          {items.length === 0 ? (
            <li className="px-3 py-2 text-[13px] text-vs-descr">{empty}</li>
          ) : (
            items.map((item, i) => (
              <li key={item.key} data-i={i} role="option" aria-selected={i === index}>
                <button
                  type="button"
                  tabIndex={-1}
                  onMouseMove={() => setIndex(i)}
                  onClick={() => choose(i)}
                  className={`flex w-full items-center gap-2 px-3 py-[3px] text-left text-[13px] ${
                    i === index ? "bg-vs-list-active text-vs-text" : "text-vs-text/90"
                  }`}
                >
                  {item.icon ? <FileIcon ext={item.icon} className="h-4 w-4 flex-none" /> : null}
                  <span className="truncate">
                    <Highlighted text={item.label} indices={item.indices} />
                  </span>
                  {item.detail ? <span className="ml-1 truncate text-[12px] text-vs-descr">{item.detail}</span> : null}
                  {item.trailing ? (
                    <span className="ml-auto flex-none pl-4 text-[12px] text-vs-descr">{item.trailing}</span>
                  ) : null}
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
