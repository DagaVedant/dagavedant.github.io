import {
  Star,
  GitFork,
  Eye,
  Scale,
  Link2,
  BookOpen,
  Activity,
  Code2,
  ChevronDown,
  GitBranch,
  Tag,
  Search,
  Folder,
  File as FileGlyph,
  BookMarked,
  History,
  Pin,
  Check,
  X,
  Clock,
  CircleDot,
  GitPullRequest,
  Bot,
  Play,
  LayoutGrid,
  ShieldCheck,
  LineChart,
  Settings,
} from "lucide-react";
import { useIde } from "@/lib/ide";
import { relativeTime } from "@/lib/time";
import { DropMenu } from "@/components/ide/Menu";

const LANG_COLORS = {
  Python: "#3572A5",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  HTML: "#e34c26",
  CSS: "#563d7c",
  "Jupyter Notebook": "#DA5B0B",
  Shell: "#89e051",
  C: "#555555",
  "C++": "#f34b7d",
  Java: "#b07219",
  Go: "#00ADD8",
  Rust: "#dea584",
  GDScript: "#355570",
  Dockerfile: "#384d54",
  Makefile: "#427819",
  SCSS: "#c6538c",
  Vue: "#41b883",
  Other: "#ededed",
};

export const langColor = (name) => LANG_COLORS[name] || "#8b949e";

const GH_BUTTON = "border border-gh-btn-border bg-gh-btn text-gh-fg hover:bg-gh-btn-hover";

const CHECKS = {
  success: [Check, "text-gh-success", "All checks passed"],
  failure: [X, "text-[#f85149]", "Some checks failed"],
  pending: [Clock, "text-[#d29922]", "Checks are running"],
};

export const external = (href) => ({ href, target: "_blank", rel: "noopener noreferrer" });

const TABS = [
  ["code", "Code", Code2],
  ["issues", "Issues", CircleDot],
  ["pulls", "Pull requests", GitPullRequest],
  ["agents", "Agents", Bot],
  ["actions", "Actions", Play],
  ["projects", "Projects", LayoutGrid],
  ["wiki", "Wiki", BookMarked],
  ["security", "Security", ShieldCheck],
  ["insights", "Insights", LineChart],
  ["settings", "Settings", Settings],
];

export function RepoTabs({ repo, active, onSelect }) {
  const counts = {
    issues: repo.issues?.filter((i) => i.state === "open").length,
    pulls: repo.pulls?.filter((p) => p.state === "open").length,
  };

  return (
    <nav aria-label="Repository" className="flex items-end gap-1 overflow-x-auto border-b border-gh-border px-2">
      {TABS.map(([id, label, Icon]) => (
        <button
          key={id}
          type="button"
          aria-current={active === id ? "page" : undefined}
          onClick={() => onSelect(id)}
          className={`flex flex-none items-center gap-2 border-b-2 px-3 pb-2 pt-1 text-[14px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gh-accent ${
            active === id
              ? "border-[#f78166] font-semibold text-gh-fg"
              : "border-transparent text-gh-muted hover:border-gh-btn-border hover:text-gh-fg"
          }`}
        >
          <Icon className="h-4 w-4" strokeWidth={1.7} />
          {label}
          {counts[id] ? (
            <span className="rounded-full bg-gh-btn-hover px-[7px] text-[12px] font-normal text-gh-fg">{counts[id]}</span>
          ) : null}
        </button>
      ))}
    </nav>
  );
}

export function RepoHeader({ repo, inProgress }) {
  const ide = useIde();
  const pinned = ide.pins.includes(repo.repo);

  return (
    <header className="flex flex-wrap items-center gap-3 px-4 pb-3 pt-4">
      <h1 className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[20px]">
        <BookMarked className="h-4 w-4 flex-none text-gh-muted" strokeWidth={1.8} />
        <a {...external(`https://github.com/${repo.owner}`)} className="text-gh-accent hover:underline">
          {repo.owner}
        </a>
        <span className="text-gh-muted">/</span>
        <a
          {...external(repo.htmlUrl)}
          title={`Open ${repo.repo} on GitHub`}
          className="break-words font-semibold text-gh-accent hover:underline"
        >
          {repo.repo}
        </a>
        <span className="flex-none rounded-full border border-gh-border px-[7px] py-[1px] text-[12px] font-normal text-gh-muted">
          Public
        </span>
        {inProgress ? (
          <span className="flex-none rounded-full border border-[#9e6a03] bg-[#341a00] px-[8px] py-[1px] text-[12px] font-normal text-[#d29922]">
            In progress
          </span>
        ) : null}
      </h1>

      <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
        <button
          type="button"
          aria-pressed={pinned}
          onClick={() => ide.togglePin(repo.repo)}
          title={pinned ? "Unpin from the top of the Explorer" : "Pin to the top of the Explorer"}
          className={`flex items-center gap-1.5 rounded-[6px] px-3 py-[5px] text-[12px] ${GH_BUTTON}`}
        >
          <Pin className="h-[14px] w-[14px]" strokeWidth={1.8} fill={pinned ? "currentColor" : "none"} />
          {pinned ? "Unpin" : "Pin"}
        </button>
        <GhButton icon={Eye} label="Watch" count={repo.watchers} href={repo.htmlUrl} listName="watchers" list={`${repo.htmlUrl}/watchers`} />
        <GhButton icon={GitFork} label="Fork" count={repo.forks} href={`${repo.htmlUrl}/fork`} listName="forks" list={`${repo.htmlUrl}/forks`} />
        <GhButton icon={Star} label="Star" count={repo.stars} href={repo.htmlUrl} listName="stargazers" list={`${repo.htmlUrl}/stargazers`} />
      </div>
    </header>
  );
}

function GhButton({ icon: Icon, label, count, href, list, listName }) {
  return (
    <span className="hidden text-[12px] sm:flex">
      <a
        {...external(href)}
        title={`${label} on GitHub`}
        className={`flex items-center gap-1.5 rounded-l-[6px] px-3 py-[5px] ${GH_BUTTON}`}
      >
        <Icon className="h-[14px] w-[14px]" strokeWidth={1.8} />
        {label}
        <span className="ml-1 rounded-full bg-gh-btn-hover px-[6px] text-[11px]">{count}</span>
      </a>
      <DropMenu
        items={[
          { title: `${label} on GitHub`, href },
          { title: `View ${listName}`, href: list },
        ]}
        trigger={
          <button type="button" aria-label={`${label} options`} className={`rounded-r-[6px] border-l-0 px-1 ${GH_BUTTON}`}>
            <ChevronDown className="h-[14px] w-[14px]" strokeWidth={1.8} />
          </button>
        }
      />
    </span>
  );
}

export function BranchBar({ repo, query, onQuery, onSubmit }) {
  const ide = useIde();
  const branches = repo.branchCount ?? 1;
  const tags = repo.tagCount ?? 0;
  const names = repo.branchNames?.length ? repo.branchNames : [repo.defaultBranch];

  const branchItems = [
    ...names.map((name) => ({
      title: name,
      checked: name === repo.defaultBranch,
      href: `${repo.htmlUrl}/tree/${name}`,
    })),
    "-",
    { title: "View all branches", href: `${repo.htmlUrl}/branches` },
  ];

  const codeItems = [
    { title: "Copy clone URL", run: () => ide.copy(`${repo.htmlUrl}.git`, "clone URL") },
    { title: "Open with GitHub Desktop", href: `x-github-client://openRepo/${repo.htmlUrl}` },
    { title: "Download ZIP", href: `${repo.htmlUrl}/archive/refs/heads/${repo.defaultBranch}.zip` },
    "-",
    { title: "Open on GitHub", href: repo.htmlUrl },
  ];

  const stat = "flex items-center gap-1.5 text-[13px] text-gh-muted hover:text-gh-accent";

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <DropMenu
        align="start"
        items={branchItems}
        trigger={
          <button
            type="button"
            aria-label={`Branch ${repo.defaultBranch}`}
            className={`flex items-center gap-2 rounded-[6px] px-3 py-[5px] text-[13px] font-semibold ${GH_BUTTON}`}
          >
            <GitBranch className="h-4 w-4" strokeWidth={1.8} />
            {repo.defaultBranch}
            <ChevronDown className="h-[14px] w-[14px] text-gh-muted" strokeWidth={1.8} />
          </button>
        }
      />

      <a {...external(`${repo.htmlUrl}/branches`)} className={stat}>
        <GitBranch className="h-4 w-4" strokeWidth={1.8} />
        <span>
          <b className="font-semibold text-gh-fg">{branches}</b> {branches === 1 ? "Branch" : "Branches"}
        </span>
      </a>

      <a {...external(`${repo.htmlUrl}/tags`)} className={stat}>
        <Tag className="h-4 w-4" strokeWidth={1.8} />
        <span>
          <b className="font-semibold text-gh-fg">{tags}</b> {tags === 1 ? "Tag" : "Tags"}
        </span>
      </a>

      <div className="ml-auto flex items-center gap-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
          className="hidden items-center gap-2 rounded-[6px] border border-gh-border bg-gh-canvas px-3 py-[4px] text-gh-muted focus-within:border-gh-accent md:flex"
        >
          <Search className="h-[14px] w-[14px]" strokeWidth={1.8} />
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Go to file"
            aria-label="Go to file"
            spellCheck={false}
            className="w-[130px] bg-transparent text-[13px] text-gh-fg outline-none placeholder:text-gh-muted"
          />
        </form>
        <DropMenu
          items={codeItems}
          trigger={
            <button
              type="button"
              className="flex items-center gap-2 rounded-[6px] bg-gh-green px-3 py-[5px] text-[13px] font-semibold text-white transition-colors hover:bg-gh-green-hover"
            >
              <Code2 className="h-4 w-4" strokeWidth={2} />
              Code
              <ChevronDown className="h-[14px] w-[14px]" strokeWidth={2} />
            </button>
          }
        />
      </div>
    </div>
  );
}

export const matchFiles = (files, query) =>
  files.filter((f) => f.name.toLowerCase().includes(query.trim().toLowerCase()));

export function FileTable({ repo, onOpenFile, query = "" }) {
  const latest = repo.commits?.[0];
  const check = CHECKS[repo.checkStatus];
  const files = matchFiles(repo.files, query);

  return (
    <div className="mb-6 overflow-hidden rounded-[6px] border border-gh-border">
      {latest ? (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 bg-gh-subtle px-3 py-[10px] text-[13px] sm:px-4">
          {latest.avatar ? <img src={latest.avatar} alt="" loading="lazy" className="h-5 w-5 rounded-full" /> : null}
          <span className="font-semibold text-gh-fg">{latest.author}</span>
          <a {...external(latest.url)} className="min-w-0 break-words text-gh-muted hover:text-gh-accent hover:underline">
            {latest.message}
          </a>
          {check ? <CheckLink check={check} href={`${repo.htmlUrl}/commit/${latest.sha}/checks`} /> : null}
          <span className="ml-auto flex flex-none items-center gap-3 text-gh-muted">
            <span className="hidden font-mono text-[12px] sm:inline">{latest.sha}</span>
            <span className="hidden sm:inline">· {relativeTime(latest.date)}</span>
            <a {...external(`${repo.htmlUrl}/commits`)} className="flex items-center gap-1.5 hover:text-gh-accent">
              <History className="h-4 w-4" strokeWidth={1.8} />
              <b className="font-semibold text-gh-fg">{repo.commitCount}</b>{" "}
              {repo.commitCount === 1 ? "Commit" : "Commits"}
            </a>
          </span>
        </div>
      ) : null}

      <ul>
        {files.length === 0 ? (
          <li className="border-t border-gh-border px-4 py-3 text-[13px] text-gh-muted">
            No top level files match.{" "}
            <a {...external(`${repo.htmlUrl}/find/${repo.defaultBranch}`)} className="text-gh-accent hover:underline">
              Search the whole repository on GitHub
            </a>
          </li>
        ) : null}
        {files.map((f) => {
          const clickable = f.type === "file" && f.hasSource && onOpenFile;
          return (
            <li
              key={f.name}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 border-t border-gh-border px-3 py-[7px] text-[14px] hover:bg-gh-subtle sm:grid-cols-[auto_minmax(0,max-content)_minmax(0,1fr)_auto] sm:px-4"
            >
              {f.type === "dir" ? (
                <Folder className="h-4 w-4 flex-none text-[#54aeff]" fill="#54aeff" strokeWidth={0} />
              ) : (
                <FileGlyph className="h-4 w-4 flex-none text-gh-muted" strokeWidth={1.7} />
              )}

              {clickable ? (
                <button
                  type="button"
                  onClick={() => onOpenFile(f.name)}
                  className="min-w-0 break-all text-left text-gh-fg hover:text-gh-accent hover:underline"
                >
                  {f.name}
                </button>
              ) : (
                <a
                  {...external(`${repo.htmlUrl}/tree/${repo.defaultBranch}/${f.name}`)}
                  className="min-w-0 break-all text-gh-fg hover:text-gh-accent hover:underline"
                >
                  {f.name}
                </a>
              )}

              {f.lastCommit ? (
                <a
                  {...external(`${repo.htmlUrl}/commit/${f.lastCommit.sha}`)}
                  className="hidden min-w-0 truncate text-[13px] text-gh-muted hover:text-gh-accent hover:underline sm:block"
                >
                  {f.lastCommit.message}
                </a>
              ) : (
                <span className="hidden min-w-0 sm:block" />
              )}

              <span className="text-[12px] text-gh-muted sm:text-[13px]">
                {f.lastCommit ? relativeTime(f.lastCommit.date) : ""}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function CheckLink({ check: [Icon, color, label], href }) {
  return (
    <a {...external(href)} aria-label={label} title={label} className="flex-none">
      <Icon className={`h-4 w-4 ${color}`} strokeWidth={2.4} />
    </a>
  );
}

export function AboutPanel({ repo }) {
  return (
    <aside className="flex flex-col gap-6 text-[14px]">
      <section>
        <h2 className="mb-3 font-semibold text-gh-fg">About</h2>

        {repo.description ? (
          <p className="mb-3 leading-[1.5] text-gh-fg/90">{repo.description}</p>
        ) : (
          <p className="mb-3 italic text-gh-muted">No description provided.</p>
        )}

        {repo.homepage ? (
          <a {...external(repo.homepage)} className="mb-3 flex items-center gap-2 font-semibold text-gh-accent hover:underline">
            <Link2 className="h-4 w-4 flex-none" strokeWidth={1.8} />
            <span className="truncate">{repo.homepage.replace(/^https?:\/\//, "")}</span>
          </a>
        ) : null}

        {repo.topics?.length ? (
          <div className="mb-3 flex flex-wrap gap-2">
            {repo.topics.map((t) => (
              <a
                key={t}
                {...external(`https://github.com/topics/${t}`)}
                className="rounded-full bg-[#121d2f] px-[10px] py-[2px] text-[12px] text-gh-accent hover:bg-gh-accent hover:text-white"
              >
                {t}
              </a>
            ))}
          </div>
        ) : null}

        <ul className="flex flex-col gap-2 text-gh-muted">
          <SideLink icon={BookOpen} href={`${repo.htmlUrl}#readme`} label="Readme" />
          {repo.license ? (
            <SideLink icon={Scale} href={`${repo.htmlUrl}#license`} label={`${repo.license} license`} />
          ) : null}
          <SideLink icon={Activity} href={`${repo.htmlUrl}/activity`} label="Activity" />
          <SideLink icon={Star} href={`${repo.htmlUrl}/stargazers`} label={plural(repo.stars, "star")} />
          <SideLink icon={Eye} href={`${repo.htmlUrl}/watchers`} label={`${repo.watchers} watching`} />
          <SideLink icon={GitFork} href={`${repo.htmlUrl}/forks`} label={plural(repo.forks, "fork")} />
        </ul>
      </section>

      <Releases repo={repo} />

      <section className="border-t border-gh-border pt-5">
        <h2 className="mb-2 font-semibold text-gh-fg">Packages</h2>
        <a
          {...external(`https://github.com/${repo.owner}?tab=packages&repo_name=${repo.repo}`)}
          className="text-gh-accent hover:underline"
        >
          View packages on GitHub
        </a>
      </section>

      {repo.contributors?.length ? (
        <section className="border-t border-gh-border pt-5">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-gh-fg">
            Contributors
            <span className="rounded-full bg-gh-btn px-[7px] text-[12px] font-normal text-gh-fg">
              {repo.contributors.length}
            </span>
          </h2>
          <ul className="flex flex-col gap-2">
            {repo.contributors.map((c) => (
              <li key={c.login}>
                <a {...external(c.url)} className="flex items-center gap-2 hover:underline">
                  <img src={c.avatar} alt="" loading="lazy" className="h-8 w-8 rounded-full" />
                  <span className="font-semibold text-gh-fg">{c.login}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {repo.languageBar?.length ? (
        <section className="border-t border-gh-border pt-5">
          <h2 className="mb-3 font-semibold text-gh-fg">Languages</h2>
          <Languages repo={repo} />
        </section>
      ) : null}
    </aside>
  );
}

function Releases({ repo }) {
  const [latest, ...older] = repo.releases ?? [];
  const all = `${repo.htmlUrl}/releases`;
  return (
    <section className="border-t border-gh-border pt-5">
      <h2 className="mb-2 font-semibold text-gh-fg">Releases</h2>
      {latest ? (
        <>
          <a {...external(latest.url)} className="block font-semibold text-gh-fg hover:text-gh-accent">
            {latest.name}
          </a>
          <span className="text-[12px] text-gh-muted">{relativeTime(latest.date)}</span>
          {older.length ? (
            <a {...external(all)} className="mt-1 block text-[12px] text-gh-accent hover:underline">
              + {plural(older.length, "release")}
            </a>
          ) : null}
        </>
      ) : repo.releases ? (
        <a {...external(all)} className="text-gh-muted hover:text-gh-accent">
          No releases published
        </a>
      ) : (
        <a {...external(all)} className="text-gh-accent hover:underline">
          View releases on GitHub
        </a>
      )}
    </section>
  );
}

export function Languages({ repo }) {
  return (
    <>
      <div className="mb-3 flex h-[10px] w-full overflow-hidden rounded-full">
        {repo.languageBar.map((l) => (
          <span
            key={l.name}
            title={`${l.name} ${l.percent}%`}
            style={{ width: `${l.percent}%`, backgroundColor: langColor(l.name) }}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {repo.languageBar.map((l) => (
          <li key={l.name} className="flex items-center gap-[6px] text-[12px]">
            <span
              aria-hidden="true"
              className="block h-[10px] w-[10px] flex-none rounded-full"
              style={{ backgroundColor: langColor(l.name) }}
            />
            <span className="font-semibold text-gh-fg">{l.name}</span>
            <span className="text-gh-muted">{l.percent}%</span>
          </li>
        ))}
      </ul>
    </>
  );
}

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

function SideLink({ icon: Icon, href, label }) {
  return (
    <li>
      <a {...external(href)} className="flex items-center gap-2 hover:text-gh-accent">
        <Icon className="h-4 w-4 flex-none" strokeWidth={1.8} />
        <span className="truncate">{label}</span>
      </a>
    </li>
  );
}

export function formatBytes(n) {
  if (!n) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
