const squash = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const list = (items) => items.map((i) => `- ${i}`).join("\n");

const TOPICS = [
  {
    test: /\b(contact|e-?mail|phone|reach|hire|call)\b/,
    files: ["contact"],
    text: (d) => list(d.contacts.map((c) => `${c.label}: ${c.value}`)),
  },
  {
    test: /\b(resume|cv)\b/,
    files: ["resume"],
    text: () => "The resume is in resume.pdf.",
  },
  {
    test: /\b(award|awards|won|win|wins|hackathons?|recognitions?|competitions?|nationals)\b/,
    files: ["credentials"],
    text: (d) => list(d.recognitions.map((r) => `${r.title} (${r.year})`)),
  },
  {
    test: /\b(certs?|certificates?|certifications?|credentials?|coursera)\b/,
    files: ["credentials"],
    text: (d) => list(d.certifications.map((c) => `${c.title} ${c.kind}, ${c.issuer}`)),
  },
  {
    test: /\b(school|education|grade|study|studies|academy|sophomore)\b/,
    files: ["education"],
    text: (d) => list(d.education.map((e) => `${e.degree} (${e.period})`)),
  },
  {
    test: /\b(lead|leads|leadership|volunteer\w*|teach\w*|mentor\w*|4-?h|club)\b/,
    files: ["leadership"],
    text: (d) => list(d.leadership.map((l) => `${l.role}, ${l.org}${l.period ? ` (${l.period})` : ""}`)),
  },
  {
    test: /\b(hobby|hobbies|fun|tennis|music|reading|gaming|outside)\b/,
    files: ["hobbies"],
    text: (d) => list(d.hobbies.map((h) => `${h.label}: ${h.description}`)),
  },
  {
    test: /\b(skills?|stack|languages?|tech|tools?|frameworks?|knows?|python|react)\b/,
    files: ["stack"],
    text: (d) => list(d.techCategories.map((c) => `${c.category}: ${c.items.join(", ")}`)),
  },
  {
    test: /\b(now|currently|working on|lately)\b/,
    files: ["now"],
    text: () => "Current work is written up in now.md.",
  },
  {
    test: /\b(projects?|built|build|made|repos?|repositor\w+|code)\b/,
    files: [],
    text: (d) => list(d.repos.map((r) => (r.description ? `${r.repo}: ${r.description}` : r.repo))),
  },
  {
    test: /\b(who|about|vedant|yourself)\b/,
    files: ["about"],
    text: (d) => d.about,
  },
];

export const NO_ANSWER =
  "I can only answer from what is on this site. Try projects, awards, skills, school, leadership, hobbies or contact.";

export function answer(question, data) {
  const asked = squash(question);
  const repo = data.repos.find((r) =>
    [r.repo, r.title].filter(Boolean).some((n) => squash(n).length > 4 && asked.includes(squash(n)))
  );

  if (repo) {
    const lines = [
      repo.description ? `${repo.repo}: ${repo.description}` : repo.repo,
      repo.language ? `Main language: ${repo.language}` : null,
      repo.commitCount ? `Commits: ${repo.commitCount}` : null,
    ].filter(Boolean);
    const links = [{ label: "Repository", href: repo.htmlUrl }];
    if (repo.homepage) links.unshift({ label: "Demo", href: repo.homepage });
    return { text: lines.join("\n"), files: [repo.fileId], links };
  }

  const q = question.toLowerCase();
  const topic = TOPICS.find((t) => t.test.test(q));
  if (!topic) return { text: NO_ANSWER, files: [], links: [] };
  return { text: topic.text(data), files: topic.files, links: [] };
}
