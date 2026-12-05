import { useEffect, useRef, useState } from "react";
import { ArrowUp, Eraser, X } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { useIde } from "@/lib/ide";
import { getFile } from "@/lib/files";
import { IconButton, SidePane } from "./SidePane";
import FileIcon from "./FileIcon";

const SUGGESTIONS = ["What have you built?", "Any awards?", "How do I reach you?"];

const CHIP =
  "flex items-center gap-1.5 rounded-[3px] border border-vs-contrast px-2 py-[3px] text-[12px] text-vs-text hover:border-vs-accent";

function Reply({ message }) {
  const { open } = useWorkspace();
  const { isNarrow, setChatOpen } = useIde();
  return (
    <>
      <p className="whitespace-pre-wrap break-words leading-[1.55]">{message.text}</p>
      {message.files.length || message.links.length ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {message.files.map((id) => {
            const file = getFile(id);
            return file ? (
              <button
                key={id}
                type="button"
                className={CHIP}
                onClick={() => {
                  open(id);
                  if (isNarrow) setChatOpen(false);
                }}
              >
                <FileIcon ext={file.ext} className="h-[13px] w-[13px]" />
                {file.name}
              </button>
            ) : null;
          })}
          {message.links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className={CHIP}>
              {link.label}
            </a>
          ))}
        </div>
      ) : null}
    </>
  );
}

export default function Chat() {
  const { messages, ask, clearChat, setChatOpen, isNarrow } = useIde();
  const [draft, setDraft] = useState("");
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isNarrow) inputRef.current?.focus();
  }, [isNarrow]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  const send = (e) => {
    e.preventDefault();
    ask(draft);
    setDraft("");
  };

  return (
    <SidePane
      title="Copilot"
      label="Copilot chat"
      actions={
        <>
          <IconButton label="Clear chat" icon={Eraser} disabled={!messages.length} onClick={clearChat} />
          <IconButton label="Close chat" icon={X} onClick={() => setChatOpen(false)} />
        </>
      }
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-2 text-[13px]" aria-live="polite">
        {messages.length === 0 ? (
          <div className="flex flex-col items-start gap-1.5 pt-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" className={CHIP} onClick={() => ask(s)}>
                {s}
              </button>
            ))}
          </div>
        ) : (
          messages.map((message, i) =>
            message.role === "user" ? (
              <p key={i} className="my-3 ml-6 break-words rounded-[4px] bg-vs-contrast px-3 py-1.5">
                {message.text}
              </p>
            ) : (
              <div key={i} className="my-3">
                <Reply message={message} />
              </div>
            )
          )
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} className="flex flex-none gap-1.5 border-t border-vs-border p-2">
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask about projects, awards, skills"
          aria-label="Message"
          maxLength={200}
          className="h-[28px] min-w-0 flex-1 border border-vs-contrast bg-vs-contrast px-2 text-[13px] text-vs-text outline-none placeholder:text-vs-descr focus:border-vs-accent"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!draft.trim()}
          className="flex h-[28px] w-[28px] flex-none items-center justify-center rounded-[3px] bg-vs-accent text-white disabled:opacity-40"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </form>
    </SidePane>
  );
}
