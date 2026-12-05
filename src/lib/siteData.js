import { ALL_FILES, GITHUB_OWNER, REPO_DATA, WORKSPACE_NAME, loadRepoChunk, repoFor } from "@/lib/files";
import { DOCS } from "@/content/docs";
import {
  aboutBio,
  certifications,
  contactLinks,
  education,
  hobbies,
  leadership,
  personal,
  projects,
  recognitions,
  techCategories,
} from "@/data/portfolio-data";

export const REPOS = Object.values(REPO_DATA.repos ?? {});

export const resumeUrl = () => `${import.meta.env.BASE_URL}resume.pdf`;

export function readFile(file) {
  if (file.kind === "repo") {
    const repo = repoFor(file);
    return repo ? [repo.repo, repo.description, repo.homepage, repo.htmlUrl].filter(Boolean).join("\n") : null;
  }
  const doc = DOCS[file.doc];
  if (!doc) return null;
  if (doc.kind !== "sh") return doc.source;
  return [doc.source.shebang, "", ...doc.source.commands.map((c) => `${c.cmd} ${c.arg}`)].join("\n");
}

export async function readFileFull(file) {
  if (file.kind === "repo") {
    const chunk = await loadRepoChunk(file.repo);
    if (chunk?.readme) return chunk.readme;
  }
  return readFile(file);
}

const contacts = contactLinks.map(({ label, value, href }) => ({ label, value, href }));

export const shellData = {
  files: ALL_FILES,
  repos: REPO_DATA.repos ?? {},
  contacts,
  read: readFile,
  generatedAt: REPO_DATA.generatedAt,
  owner: `${personal.firstName} ${personal.lastName}`,
  cwd: `C:\\${WORKSPACE_NAME}`,
};

const repoFile = (name) => ALL_FILES.find((f) => f.repo === name);

export const askData = {
  about: aboutBio,
  certifications,
  contacts,
  education,
  hobbies,
  leadership,
  recognitions,
  techCategories,
  repos: REPOS.map((r) => ({
    ...r,
    fileId: repoFile(r.repo)?.id,
    title: projects.find((p) => p.github.endsWith(`/${r.repo}`))?.title,
  })),
};

export const debugScope = {
  personal,
  projects,
  education,
  leadership,
  certifications,
  recognitions,
  hobbies,
  techCategories,
  contacts,
  repos: REPO_DATA.repos ?? {},
  github: GITHUB_OWNER,
};
