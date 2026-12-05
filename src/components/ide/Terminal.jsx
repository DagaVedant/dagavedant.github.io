import { useEffect, useRef, useState } from "react";
import { useIde } from "@/lib/ide";
import { WORKSPACE_NAME } from "@/lib/files";
import { PS_PROMPT } from "./bootScript";

const TONE_CLASS = {
  ok: "term-ok",
  warn: "term-warn",
  error: "term-error",
  dim: "term-dim",
  path: "term-path",
  accent: "text-vs-accent",
  text: "text-vs-text",
};

function Line({ line }) {
  if (line.kind === "blank") return <div className="h-[19px]" />;
  if (line.kind === "cmd") {
    return (
      <div className="min-h-[19px]">
        <span className="term-dim">{line.prompt ?? PS_PROMPT}</span>
        <span className="text-vs-text">{line.text}</span>
      </div>
    );
  }
  return (
    <div className="min-h-[19px] whitespace-pre-wrap">
      {line.parts.map((p, i) => {
        const className = TONE_CLASS[p.tone] || "text-vs-text";
        return p.href ? (
          <a
            key={i}
            href={p.href}
            target={p.href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className={`${className} hover:underline`}
          >
            {p.text}
          </a>
        ) : (
          <span key={i} className={className}>
            {p.text}
          </span>
        );
      })}
    </div>
  );
}

export default function Terminal({ terminal, focused }) {
  const { exec, focusTick, selectTerminal, terminals, isNarrow } = useIde();
  const [draft, setDraft] = useState("");
  const [cursor, setCursor] = useState(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const prompt = terminal.profile === "bash" ? `${WORKSPACE_NAME} $ ` : PS_PROMPT;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [terminal.lines]);

  useEffect(() => {
    if (focused && focusTick && !isNarrow) inputRef.current?.focus({ preventScroll: true });
  }, [focusTick, focused, isNarrow]);

  const recall = (step) => {
    const { history } = terminal;
    if (!history.length) return;
    const next = Math.min(history.length, Math.max(0, (cursor ?? history.length) + step));
    setCursor(next);
    setDraft(history[next] ?? "");
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter") {
      exec(terminal.id, draft);
      setDraft("");
      setCursor(null);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      recall(-1);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      recall(1);
    } else if (e.key === "c" && e.ctrlKey && e.currentTarget.selectionStart === e.currentTarget.selectionEnd) {
      setDraft("");
      setCursor(null);
    }
  };

  const active = terminals.activeId === terminal.id;

  return (
    <div
      ref={scrollRef}
      role="presentation"
      onMouseUp={() => {
        if (!String(window.getSelection())) inputRef.current?.focus({ preventScroll: true });
      }}
      onFocus={() => {
        if (!active) selectTerminal(terminal.id);
      }}
      className="min-h-0 min-w-0 flex-1 cursor-text overflow-y-auto px-5 py-2 font-mono text-[12.5px] leading-[19px]"
    >
      {terminal.lines.map((line, i) => (
        <Line key={i} line={line} />
      ))}
      <label className="flex min-h-[19px] items-center">
        <span className="term-dim whitespace-pre">{prompt}</span>
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label={`Terminal ${terminal.id} input`}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          className="min-w-0 flex-1 border-0 bg-transparent p-0 font-mono text-[12.5px] leading-[19px] text-vs-text caret-vs-text outline-none focus-visible:outline-none"
        />
      </label>
    </div>
  );
}
