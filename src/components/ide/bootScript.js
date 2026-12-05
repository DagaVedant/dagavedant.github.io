import { REPO_DATA, WORKSPACE_NAME } from "@/lib/files";

const t = (text, tone) => ({ text, tone });

const latestCommits = (limit) => {
  const all = [];
  for (const repo of Object.values(REPO_DATA.repos ?? {})) {
    for (const c of repo.commits ?? []) {
      all.push({
        sha: c.sha,
        message: c.message,
        date: c.date,
        repo: repo.repo,
      });
    }
  }
  all.sort((a, b) => new Date(b.date) - new Date(a.date));
  return all.slice(0, limit);
};

const commits = latestCommits(10);

export const PS_PROMPT = `PS C:\\${WORKSPACE_NAME}> `;

export const BOOT_LINES = [
  {
    kind: "cmd",
    text: `git log --oneline -n ${commits.length}`,
  },
  ...commits.map((c) => ({
    kind: "out",
    parts: [
      t(c.sha, "accent"),
      t(` ${c.repo} `, "dim"),
      t(c.message, "text"),
    ],
  })),
  { kind: "blank" },
];
