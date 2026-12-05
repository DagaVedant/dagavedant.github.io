import { useState } from "react";
import { CircleCheck, CircleX, ExternalLink, LoaderCircle, Play, RefreshCw } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { useIde } from "@/lib/ide";
import { ALL_FILES, REPO_DATA, repoFor } from "@/lib/files";
import { allCommits } from "@/lib/shell";
import { REPOS } from "@/lib/siteData";
import { techCategories } from "@/data/portfolio-data";
import { relativeTime } from "@/lib/time";
import { IconButton, SectionHeader, SidePane, Twisty } from "./SidePane";

const PRIMARY =
  "flex h-7 w-full items-center justify-center gap-2 rounded-[2px] bg-vs-accent px-3 text-[13px] text-white hover:opacity-90 disabled:opacity-50";

const fileFor = (repo) => ALL_FILES.find((f) => f.repo === repo);

const Empty = ({ children }) => <p className="px-5 py-2 text-[12px] text-vs-descr">{children}</p>;

function Section({ title, count, children }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <SectionHeader title={title} count={count} open={open} onToggle={() => setOpen((v) => !v)} />
      {open ? children : null}
    </>
  );
}

function Commit({ commit }) {
  const { open } = useWorkspace();
  const file = fileFor(commit.repo);
  return (
    <li className="px-5 py-1 hover:bg-vs-list-hover">
      <a
        href={commit.url}
        target="_blank"
        rel="noopener noreferrer"
        title={commit.message}
        className="block truncate text-[13px] text-vs-text hover:underline"
      >
        {commit.message}
      </a>
      <span className="flex gap-2 text-[11px] text-vs-descr">
        <button type="button" onClick={() => file && open(file.id)} className="truncate hover:text-vs-text hover:underline">
          {commit.repo}
        </button>
        <span className="flex-none">{relativeTime(commit.date)}</span>
      </span>
    </li>
  );
}

export function SourceControl() {
  const ide = useIde();
  const { activeFile } = useWorkspace();
  const repo = repoFor(activeFile);
  const commits = allCommits(REPO_DATA.repos ?? {}).slice(0, 40);

  return (
    <SidePane
      title="Source Control"
      actions={
        <IconButton
          label="Sync with GitHub"
          icon={RefreshCw}
          disabled={ide.syncing}
          onClick={ide.sync}
          className={ide.syncing ? "[&>svg]:animate-spin" : ""}
        />
      }
    >
      <div className="min-h-0 flex-1 overflow-y-auto pb-2">
        {repo ? (
          <Section title={repo.repo} count={repo.commits?.length ?? 0}>
            <ul>
              {(repo.commits ?? []).map((c) => (
                <Commit key={c.sha} commit={{ ...c, repo: repo.repo }} />
              ))}
            </ul>
          </Section>
        ) : null}
        <Section title="All repositories" count={commits.length}>
          <ul>
            {commits.map((c) => (
              <Commit key={`${c.repo}-${c.sha}`} commit={c} />
            ))}
          </ul>
        </Section>
      </div>
    </SidePane>
  );
}

export function RunAndDebug() {
  const ide = useIde();
  const { activeFile, open } = useWorkspace();
  const demos = REPOS.filter((r) => r.homepage);

  return (
    <SidePane title="Run and Debug">
      <div className="px-5 pb-3">
        <button type="button" className={PRIMARY} disabled={!activeFile} onClick={() => ide.runFile()}>
          <Play className="h-[13px] w-[13px]" />
          {activeFile ? `Run ${activeFile.name}` : "Open a file to run it"}
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-2">
        <Section title="Live demos" count={demos.length}>
          {demos.length ? (
            <ul>
              {demos.map((r) => (
                <li key={r.repo} className="flex items-center gap-1 pl-3 pr-2 hover:bg-vs-list-hover">
                  <a
                    href={r.homepage}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Launch ${r.repo}`}
                    title={r.homepage}
                    className="flex min-h-[26px] min-w-0 flex-1 items-center gap-2 text-[13px] text-vs-text"
                  >
                    <Play className="h-[13px] w-[13px] flex-none text-[#89d185]" />
                    <span className="truncate">{r.repo}</span>
                  </a>
                  <IconButton
                    label={`Open ${r.repo} in the editor`}
                    icon={ExternalLink}
                    onClick={() => open(fileFor(r.repo).id)}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No live demos in this build.</Empty>
          )}
        </Section>
      </div>
    </SidePane>
  );
}

const squash = (s) => s.toLowerCase().replace(/[\s\-.]/g, "");

function usedIn(item) {
  const terms = item.split("/").map(squash);
  return REPOS.filter(
    (r) =>
      r.languageBar?.some((l) => terms.includes(squash(l.name))) ||
      r.topics?.some((t) => terms.includes(squash(t))) ||
      (item.length > 3 && squash(r.description ?? "").includes(squash(item)))
  );
}

export function Extensions() {
  const { open } = useWorkspace();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const q = query.trim().toLowerCase();

  const groups = techCategories
    .map((c) => ({ ...c, items: c.items.filter((i) => `${i} ${c.category}`.toLowerCase().includes(q)) }))
    .filter((c) => c.items.length);

  return (
    <SidePane title="Extensions">
      <div className="px-3 pb-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Extensions"
          aria-label="Search Extensions"
          spellCheck={false}
          className="h-[26px] w-full border border-vs-contrast bg-vs-contrast px-2 text-[13px] text-vs-text outline-none placeholder:text-vs-descr focus:border-vs-accent"
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-2">
        {groups.length === 0 ? <Empty>No extensions found.</Empty> : null}
        {groups.map((c) => (
          <Section key={c.category} title={c.category} count={c.items.length}>
            {c.items.map((item) => {
              const isOpen = selected === item;
              const repos = isOpen ? usedIn(item) : [];
              return (
                <div key={item}>
                  <button
                    type="button"
                    className="vs-row"
                    style={{ paddingLeft: "16px" }}
                    aria-expanded={isOpen}
                    onClick={() => setSelected(isOpen ? null : item)}
                  >
                    <Twisty open={isOpen} />
                    <span className="truncate">{item}</span>
                  </button>
                  {isOpen ? (
                    repos.length ? (
                      repos.map((r) => (
                        <button
                          key={r.repo}
                          type="button"
                          className="vs-row text-vs-descr"
                          style={{ paddingLeft: "44px" }}
                          onClick={() => open(fileFor(r.repo).id)}
                        >
                          <span className="truncate">{r.repo}</span>
                        </button>
                      ))
                    ) : (
                      <p className="py-1 pl-11 pr-3 text-[12px] text-vs-descr">Not detected in the listed repositories.</p>
                    )
                  ) : null}
                </div>
              );
            })}
          </Section>
        ))}
      </div>
    </SidePane>
  );
}

export function Testing() {
  const { tests, runTests } = useIde();
  const results = tests.results ?? [];
  const passed = results.filter((r) => r.ok).length;

  return (
    <SidePane title="Testing">
      <div className="px-5 pb-3">
        <button type="button" className={PRIMARY} disabled={tests.running} onClick={runTests}>
          {tests.running ? (
            <LoaderCircle className="h-[13px] w-[13px] animate-spin" />
          ) : (
            <Play className="h-[13px] w-[13px]" />
          )}
          {tests.running ? "Running tests" : "Run All Tests"}
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-2" aria-live="polite">
        {tests.results ? (
          <>
            <Empty>
              {passed}/{results.length} tests passed
            </Empty>
            <ul>
              {results.map((r) => {
                const Icon = r.ok ? CircleCheck : CircleX;
                return (
                  <li key={r.name} className="flex gap-2 px-5 py-[3px] text-[13px]">
                    <Icon
                      aria-label={r.ok ? "Passed" : "Failed"}
                      className={`mt-[3px] h-[13px] w-[13px] flex-none ${r.ok ? "term-ok" : "term-error"}`}
                    />
                    <span className="min-w-0 break-words">
                      {r.name}
                      {r.detail ? <span className="block text-[12px] text-vs-descr">{r.detail}</span> : null}
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        ) : tests.running ? null : (
          <Empty>No tests have run yet.</Empty>
        )}
      </div>
    </SidePane>
  );
}
