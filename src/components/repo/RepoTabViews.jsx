import { useState } from "react";
import {
  Bot,
  BookMarked,
  CheckCircle2,
  CircleDot,
  CircleSlash,
  Clock,
  GitMerge,
  GitPullRequest,
  GitPullRequestClosed,
  LayoutGrid,
  Play,
  Settings,
  XCircle,
} from "lucide-react";
import { useIde } from "@/lib/ide";
import { relativeTime } from "@/lib/time";
import ContributionGraph from "./ContributionGraph";
import { Languages, external } from "./RepoParts";

const GREEN_BUTTON =
  "inline-block rounded-[6px] bg-gh-green px-3 py-[5px] text-[13px] font-semibold text-white hover:bg-gh-green-hover";
const PLAIN_BUTTON =
  "inline-block rounded-[6px] border border-gh-btn-border bg-gh-btn px-3 py-[5px] text-[13px] text-gh-fg hover:bg-gh-btn-hover";

function Blankslate({ icon: Icon, title, children }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[6px] border border-gh-border px-4 py-12 text-center">
      <Icon className="h-6 w-6 text-gh-muted" strokeWidth={1.6} />
      <h2 className="text-[20px] font-semibold text-gh-fg">{title}</h2>
      {children}
    </div>
  );
}

function Box({ title, children }) {
  return (
    <section className="mb-6 overflow-hidden rounded-[6px] border border-gh-border">
      <h2 className="bg-gh-subtle px-4 py-3 text-[14px] font-semibold text-gh-fg">{title}</h2>
      {children}
    </section>
  );
}

function Row({ icon: Icon, color, title, href, detail }) {
  return (
    <li className="flex items-start gap-3 border-t border-gh-border px-4 py-3 hover:bg-gh-subtle">
      <Icon className={`mt-[2px] h-4 w-4 flex-none ${color}`} strokeWidth={1.9} />
      <div className="min-w-0">
        <a {...external(href)} className="break-words text-[15px] font-semibold text-gh-fg hover:text-gh-accent">
          {title}
        </a>
        <p className="text-[12px] text-gh-muted">{detail}</p>
      </div>
    </li>
  );
}

const ITEM_ICONS = {
  issues: {
    open: [CircleDot, "text-gh-success"],
    closed: [CheckCircle2, "text-[#a371f7]"],
  },
  pulls: {
    open: [GitPullRequest, "text-gh-success"],
    merged: [GitMerge, "text-[#a371f7]"],
    closed: [GitPullRequestClosed, "text-[#f85149]"],
  },
};

function ItemList({ repo, kind }) {
  const [filter, setFilter] = useState("open");
  const issues = kind === "issues";
  const noun = issues ? "issues" : "pull requests";
  const Icon = issues ? CircleDot : GitPullRequest;
  const page = `${repo.htmlUrl}/${kind}`;
  const create = issues ? `${repo.htmlUrl}/issues/new` : `${repo.htmlUrl}/compare`;
  const items = repo[kind];

  if (!items) {
    return (
      <Blankslate icon={Icon} title={issues ? "Issues" : "Pull requests"}>
        <a {...external(page)} className={GREEN_BUTTON}>
          View {noun} on GitHub
        </a>
      </Blankslate>
    );
  }

  const open = items.filter((i) => i.state === "open");
  const closed = items.filter((i) => i.state !== "open");
  const shown = filter === "open" ? open : closed;

  return (
    <>
      <div className="mb-3 flex justify-end">
        <a {...external(create)} className={GREEN_BUTTON}>
          {issues ? "New issue" : "New pull request"}
        </a>
      </div>
      <div className="overflow-hidden rounded-[6px] border border-gh-border">
        <div className="flex gap-4 bg-gh-subtle px-4 py-3 text-[14px]">
          {[
            ["open", `${open.length} Open`],
            ["closed", `${closed.length} Closed`],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={filter === id ? "font-semibold text-gh-fg" : "text-gh-muted hover:text-gh-fg"}
            >
              {label}
            </button>
          ))}
          <a {...external(page)} className="ml-auto text-gh-muted hover:text-gh-accent">
            View all
          </a>
        </div>
        <ul>
          {shown.length === 0 ? (
            <li className="border-t border-gh-border px-4 py-10 text-center text-[14px] text-gh-muted">
              No {filter} {noun}.
            </li>
          ) : (
            shown.map((item) => {
              const [StateIcon, color] = ITEM_ICONS[kind][item.state];
              return (
                <Row
                  key={item.number}
                  icon={StateIcon}
                  color={color}
                  title={item.title}
                  href={item.url}
                  detail={`#${item.number} ${item.state === "open" ? "opened" : item.state}, ${item.author}, ${relativeTime(item.date)}`}
                />
              );
            })
          )}
        </ul>
      </div>
    </>
  );
}

function runIcon(run) {
  if (run.status !== "completed") return [Clock, "text-[#d29922]"];
  if (run.conclusion === "success") return [CheckCircle2, "text-gh-success"];
  if (run.conclusion === "failure" || run.conclusion === "timed_out") return [XCircle, "text-[#f85149]"];
  return [CircleSlash, "text-gh-muted"];
}

function Actions({ repo }) {
  const page = `${repo.htmlUrl}/actions`;
  if (!repo.runs?.length) {
    return (
      <Blankslate icon={Play} title={repo.runs ? "No workflow runs" : "Actions"}>
        <a {...external(page)} className={GREEN_BUTTON}>
          Open Actions on GitHub
        </a>
      </Blankslate>
    );
  }
  return (
    <Box title="Recent workflow runs">
      <ul>
        {repo.runs.map((run) => {
          const [icon, color] = runIcon(run);
          return (
            <Row
              key={run.url}
              icon={icon}
              color={color}
              title={run.title}
              href={run.url}
              detail={`${run.name} #${run.number}, ${run.conclusion ?? run.status}, ${run.branch}, ${relativeTime(run.date)}`}
            />
          );
        })}
      </ul>
      <p className="border-t border-gh-border px-4 py-3 text-[13px]">
        <a {...external(page)} className="text-gh-accent hover:underline">
          View all runs
        </a>
      </p>
    </Box>
  );
}

function Agents({ repo }) {
  const ide = useIde();
  return (
    <Blankslate icon={Bot} title="Agents">
      <button type="button" onClick={() => ide.openChat(`Tell me about ${repo.repo}`)} className={GREEN_BUTTON}>
        Ask Copilot about {repo.repo}
      </button>
    </Blankslate>
  );
}

function LinkSlate({ icon, title, href }) {
  return (
    <Blankslate icon={icon} title={title}>
      <a {...external(href)} className={GREEN_BUTTON}>
        Open {title.toLowerCase()} on GitHub
      </a>
    </Blankslate>
  );
}

function Details({ rows }) {
  return (
    <dl>
      {rows.map(([term, value, href]) => (
        <div key={term} className="flex flex-wrap gap-x-4 gap-y-1 border-t border-gh-border px-4 py-3 text-[14px]">
          <dt className="w-[150px] flex-none text-gh-muted">{term}</dt>
          <dd className="min-w-0 break-words text-gh-fg">
            {href ? (
              <a {...external(href)} className="text-gh-accent hover:underline">
                {value}
              </a>
            ) : (
              value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Security({ repo }) {
  const policy = repo.files.find((f) => /^security(\.md)?$/i.test(f.name));
  const blob = (name) => `${repo.htmlUrl}/blob/${repo.defaultBranch}/${name}`;
  const license = repo.files.find((f) => /^licen[sc]e/i.test(f.name));
  return (
    <Box title="Security">
      <Details
        rows={[
          ["Security policy", policy ? policy.name : "No security policy file", policy && blob(policy.name)],
          ["License", repo.license ?? "No license detected", license && blob(license.name)],
          ["Advisories", "View on GitHub", `${repo.htmlUrl}/security/advisories`],
        ]}
      />
    </Box>
  );
}

function Insights({ repo }) {
  return (
    <>
      <Box title={`Commit activity, latest ${repo.commitsSampled} commits`}>
        <div className="border-t border-gh-border p-4">
          <ContributionGraph days={repo.contributions.days} />
        </div>
      </Box>
      {repo.contributors?.length ? (
        <Box title="Contributors">
          <ul>
            {repo.contributors.map((c) => (
              <li key={c.login} className="flex items-center gap-3 border-t border-gh-border px-4 py-3 text-[14px]">
                <img src={c.avatar} alt="" loading="lazy" className="h-8 w-8 rounded-full" />
                <a {...external(c.url)} className="font-semibold text-gh-fg hover:text-gh-accent">
                  {c.login}
                </a>
                <span className="ml-auto text-gh-muted">
                  {c.contributions} commit{c.contributions === 1 ? "" : "s"}
                </span>
              </li>
            ))}
          </ul>
        </Box>
      ) : null}
      {repo.languageBar?.length ? (
        <Box title="Languages">
          <div className="border-t border-gh-border p-4">
            <Languages repo={repo} />
          </div>
        </Box>
      ) : null}
    </>
  );
}

function RepoSettings({ repo }) {
  const date = (iso) => new Date(iso).toLocaleDateString("en-US", { dateStyle: "medium" });
  return (
    <>
      <Box title="General">
        <Details
          rows={[
            ["Repository name", repo.repo],
            ["Visibility", "Public"],
            ["Default branch", repo.defaultBranch],
            ["Description", repo.description || "None"],
            ["Website", repo.homepage ? repo.homepage : "None", repo.homepage],
            ["Created", date(repo.createdAt)],
            ["Last push", date(repo.pushedAt)],
          ]}
        />
      </Box>
      <a {...external(`${repo.htmlUrl}/settings`)} className={`${PLAIN_BUTTON} flex w-fit items-center gap-2`}>
        <Settings className="h-4 w-4" strokeWidth={1.8} />
        Manage on GitHub (owner only)
      </a>
    </>
  );
}

const VIEWS = {
  issues: (repo) => <ItemList key="issues" repo={repo} kind="issues" />,
  pulls: (repo) => <ItemList key="pulls" repo={repo} kind="pulls" />,
  agents: (repo) => <Agents repo={repo} />,
  actions: (repo) => <Actions repo={repo} />,
  projects: (repo) => <LinkSlate icon={LayoutGrid} title="Projects" href={`${repo.htmlUrl}/projects`} />,
  wiki: (repo) => <LinkSlate icon={BookMarked} title="Wiki" href={`${repo.htmlUrl}/wiki`} />,
  security: (repo) => <Security repo={repo} />,
  insights: (repo) => <Insights repo={repo} />,
  settings: (repo) => <RepoSettings repo={repo} />,
};

export default function RepoTabView({ repo, tab }) {
  return <div className="mx-auto max-w-[1012px] px-3 py-5 sm:px-4 sm:py-6">{VIEWS[tab](repo)}</div>;
}
