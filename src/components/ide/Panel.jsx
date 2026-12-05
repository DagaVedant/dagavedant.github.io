import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  CircleX,
  Eraser,
  MoreHorizontal,
  Plus,
  SplitSquareHorizontal,
  SquareTerminal,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import { PROFILES, useIde } from "@/lib/ide";
import { lookup } from "@/lib/shell";
import { REPOS, debugScope } from "@/lib/siteData";
import { IconButton } from "./SidePane";
import { DropMenu } from "./Menu";
import Terminal from "./Terminal";

const TABS = [
  ["problems", "Problems"],
  ["output", "Output"],
  ["debug", "Debug Console"],
  ["terminal", "Terminal"],
  ["ports", "Ports"],
];

const PROFILE_COLOR = { powershell: "#5391FE", bash: "#89d185" };

const SCROLL = "min-h-0 flex-1 overflow-auto px-5 py-2";

const Quiet = ({ children }) => <p className="text-[13px] text-vs-descr">{children}</p>;

function Problems({ items }) {
  return (
    <div className={SCROLL}>
      {items.length ? (
        <ul>
          {items.map((problem, i) => {
            const error = problem.severity === "error";
            const Icon = error ? CircleX : TriangleAlert;
            return (
              <li key={i} className="flex gap-2 py-[2px] text-[13px]">
                <Icon
                  aria-label={error ? "Error" : "Warning"}
                  className={`mt-[3px] h-[13px] w-[13px] flex-none ${error ? "term-error" : "term-warn"}`}
                />
                <span className="min-w-0 break-words">
                  {problem.message} <span className="text-vs-descr">{problem.source}</span>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <Quiet>No problems have been detected in the workspace.</Quiet>
      )}
    </div>
  );
}

function useStickToBottom(dependency) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [dependency]);
  return ref;
}

function Output({ entries }) {
  const ref = useStickToBottom(entries);
  return (
    <div ref={ref} className={`${SCROLL} font-mono text-[12.5px] leading-[19px]`}>
      {entries.length ? (
        entries.map((entry, i) => (
          <div key={i} className="break-words">
            <span className="term-dim">[{entry.time}] </span>
            {entry.message}
          </div>
        ))
      ) : (
        <Quiet>No output yet.</Quiet>
      )}
    </div>
  );
}

function DebugConsole({ entries, onSubmit }) {
  const [draft, setDraft] = useState("");
  const ref = useStickToBottom(entries);

  const submit = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSubmit(draft.trim());
    setDraft("");
  };

  return (
    <>
      <div ref={ref} className={`${SCROLL} font-mono text-[12.5px] leading-[19px]`} aria-live="polite">
        {entries.map((entry, i) => (
          <div key={i} className="mb-1">
            <div className="term-dim break-words">&gt; {entry.expression}</div>
            <pre className={`whitespace-pre-wrap break-words ${entry.ok ? "" : "term-error"}`}>{entry.value}</pre>
          </div>
        ))}
      </div>
      <form onSubmit={submit} className="flex flex-none items-center gap-2 border-t border-vs-border/60 px-5 py-1">
        <span aria-hidden="true" className="term-dim font-mono text-[12.5px]">
          &gt;
        </span>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Evaluate a property path, for example education"
          aria-label="Evaluate expression"
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          className="min-w-0 flex-1 border-0 bg-transparent font-mono text-[12.5px] leading-[22px] text-vs-text outline-none placeholder:text-vs-descr"
        />
      </form>
    </>
  );
}

function Ports() {
  const live = REPOS.filter((r) => r.homepage);
  return (
    <div className={SCROLL}>
      {live.length ? (
        <table className="w-full table-fixed text-left text-[13px]">
          <thead className="text-vs-descr">
            <tr>
              <th scope="col" className="w-2/5 py-1 pr-3 font-normal">
                Project
              </th>
              <th scope="col" className="py-1 font-normal">
                Forwarded Address
              </th>
            </tr>
          </thead>
          <tbody>
            {live.map((r) => (
              <tr key={r.repo} className="hover:bg-vs-list-hover">
                <td className="truncate py-[3px] pr-3">{r.repo}</td>
                <td className="truncate py-[3px]">
                  <a href={r.homepage} target="_blank" rel="noopener noreferrer" className="text-gh-link hover:underline">
                    {r.homepage.replace(/^https?:\/\//, "")}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <Quiet>No forwarded ports.</Quiet>
      )}
    </div>
  );
}

function TerminalView() {
  const { terminals, selectTerminal, killTerminal } = useIde();
  const active = terminals.list.find((t) => t.id === terminals.activeId);
  if (!active) return <div className={SCROLL} />;
  const group = terminals.list.filter((t) => t.group === active.group);

  return (
    <div className="flex min-h-0 flex-1">
      <div className="flex min-w-0 flex-1 divide-x divide-vs-border">
        {group.map((t) => (
          <Terminal key={t.id} terminal={t} focused={t.id === active.id} />
        ))}
      </div>
      {terminals.list.length > 1 ? (
        <ul className="w-[132px] flex-none overflow-y-auto border-l border-vs-border py-1 max-sm:w-[96px]">
          {terminals.list.map((t) => (
            <li
              key={t.id}
              className={`flex items-center pr-1 hover:bg-vs-list-hover ${t.id === active.id ? "bg-vs-list-active" : ""}`}
            >
              <button
                type="button"
                onClick={() => selectTerminal(t.id)}
                aria-current={t.id === active.id || undefined}
                className="flex h-[22px] min-w-0 flex-1 items-center gap-1.5 pl-2 text-left text-[12px]"
              >
                <SquareTerminal className="h-[13px] w-[13px] flex-none text-vs-descr" />
                <span className="truncate">
                  {t.profile} {t.id}
                </span>
              </button>
              <IconButton label={`Kill terminal ${t.id}`} icon={Trash2} onClick={() => killTerminal(t.id)} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function TerminalActions() {
  const ide = useIde();
  const active = ide.terminals.list.find((t) => t.id === ide.terminals.activeId);

  const transcript = () =>
    (active?.lines ?? [])
      .map((line) => {
        if (line.kind === "blank") return "";
        if (line.kind === "cmd") return `${line.prompt ?? "> "}${line.text}`;
        return line.parts.map((p) => p.text).join("");
      })
      .join("\n");

  const profiles = PROFILES.map((profile) => ({
    title: profile,
    run: () => ide.newTerminal(profile),
  }));

  return (
    <>
      {active ? (
        <span className="mr-1 flex items-center gap-1 text-[12px] max-sm:hidden">
          <span style={{ color: PROFILE_COLOR[active.profile] }}>{active.profile}</span>
          {active.failed ? (
            <TriangleAlert
              aria-label="Last command failed"
              className="h-[13px] w-[13px]"
              style={{ color: "#CCA700" }}
              strokeWidth={1.6}
            />
          ) : null}
        </span>
      ) : null}
      <IconButton label="New terminal" icon={Plus} onClick={() => ide.newTerminal()} />
      <DropMenu items={profiles} trigger={<IconButton label="Choose terminal profile" icon={ChevronDown} className="!w-4" />} />
      <IconButton
        label="Split terminal"
        icon={SplitSquareHorizontal}
        disabled={!active}
        onClick={() => ide.newTerminal(active.profile, true)}
        className="max-sm:hidden"
      />
      <IconButton label="Kill terminal" icon={Trash2} disabled={!active} onClick={() => ide.killTerminal()} />
      <DropMenu
        items={[
          { title: "Clear Terminal", disabled: !active, run: () => ide.clearTerminal() },
          { title: "Copy Terminal Output", disabled: !active, run: () => ide.copy(transcript(), "terminal output") },
        ]}
        trigger={<IconButton label="Terminal actions" icon={MoreHorizontal} />}
      />
    </>
  );
}

export default function Panel() {
  const ide = useIde();
  const { panelOpen, panelTab, panelMax } = ide;
  const [evaluations, setEvaluations] = useState([]);

  const evaluate = (expression) =>
    setEvaluations((prev) => [...prev.slice(-49), { expression, ...lookup(expression, debugScope) }]);

  const tabsRef = useRef(null);

  useEffect(() => {
    const box = tabsRef.current;
    const tab = box?.querySelector('[aria-pressed="true"]');
    if (panelOpen && tab) box.scrollLeft = tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2;
  }, [panelOpen, panelTab]);

  const clear = {
    problems: [ide.clearProblems, ide.problems.length],
    output: [ide.clearOutput, ide.output.length],
    debug: [() => setEvaluations([]), evaluations.length],
  }[panelTab];

  return (
    <section aria-label="Panel" className="ide-panel">
      <div className="flex h-[35px] flex-none items-center justify-between gap-2 rounded-t-[7px] border-b border-vs-border/60 pl-3 pr-2">
        <div ref={tabsRef} className="relative flex min-w-0 items-center overflow-x-auto [scrollbar-width:none]">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={panelTab === id}
              onClick={() => ide.openPanel(id)}
              className={`relative flex-none whitespace-nowrap px-2 py-[9px] text-[11px] uppercase tracking-[0.04em] hover:text-vs-text ${
                panelTab === id ? "text-vs-text" : "text-vs-descr"
              }`}
            >
              {label}
              {id === "problems" && ide.problems.length ? (
                <span className="ml-1.5 rounded-full bg-vs-badge px-[6px] text-white">{ide.problems.length}</span>
              ) : null}
              {panelTab === id ? (
                <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-[1px] bg-vs-text" />
              ) : null}
            </button>
          ))}
        </div>

        <div className="flex flex-none items-center gap-1">
          {panelTab === "terminal" ? <TerminalActions /> : null}
          {clear ? <IconButton label="Clear" icon={Eraser} disabled={!clear[1]} onClick={clear[0]} /> : null}
          <IconButton
            label={panelMax ? "Restore panel size" : "Maximize panel size"}
            icon={panelMax ? ChevronDown : ChevronUp}
            onClick={() => ide.setPanelMax(!panelMax)}
          />
          <IconButton label="Close panel" icon={X} onClick={ide.closePanel} />
        </div>
      </div>

      {panelOpen ? (
        <>
          {panelTab === "problems" ? <Problems items={ide.problems} /> : null}
          {panelTab === "output" ? <Output entries={ide.output} /> : null}
          {panelTab === "debug" ? <DebugConsole entries={evaluations} onSubmit={evaluate} /> : null}
          {panelTab === "terminal" ? <TerminalView /> : null}
          {panelTab === "ports" ? <Ports /> : null}
        </>
      ) : null}
    </section>
  );
}
