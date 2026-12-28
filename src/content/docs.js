import {
  aboutBio,
  aboutHighlights,
  education,
  leadership,
  leadershipIntro,
  techCategories,
  certifications,
  certificationsInProgress,
  recognitions,
  hobbies,
  contactLinks,
  personal,
} from "@/data/portfolio-data";

const bullets = (category, fallback) =>
  techCategories
    .find((c) => c.category === category || c.category.includes(category))
    ?.items.map((i) => `- ${i}`)
    .join("\n") ?? fallback;

export const aboutMd = `# About

${aboutBio}

${aboutHighlights.map((h) => `## ${h.title}\n\n${h.description}`).join("\n\n")}
`;

export const educationMd = `# Education

${education
  .map(
    (e) => `## ${e.degree}\n\n**${e.school}** · \`${e.period}\`\n\n${e.details || ""}`.trimEnd()
  )
  .join("\n\n")}
`;

export const leadershipMd = `# Leadership

${leadershipIntro}

${leadership
  .map((l) => {
    const head = `## ${l.role}\n\n**${l.org}**${l.period ? ` · \`${l.period}\`` : ""}`;
    const body = l.details ? `\n\n${l.details}` : "";
    const points =
      Array.isArray(l.points) && l.points.length
        ? `\n\n${l.points.map((p) => `- ${p}`).join("\n")}`
        : "";
    return head + body + points;
  })
  .join("\n\n")}
`;

const certSection = (list, heading) =>
  list.length
    ? `## ${heading}\n\n${list
        .map((c) => {
          const title = c.href ? `[${c.title}](${c.href})` : c.title;
          const issuer = c.issuer ? `, ${c.issuer}` : "";
          const kind = c.kind ? ` (${c.kind})` : "";
          const id = c.credentialId ? ` \`${c.credentialId}\`` : "";
          return `- ${title}${kind}${issuer}${id}`;
        })
        .join("\n")}`
    : "";

export const credentialsMd = [
  "# Credentials",
  "",
  certSection(certifications, "Certifications"),
  certSection(certificationsInProgress, "In progress"),
  recognitions.length
    ? `## Awards & recognition\n\n${recognitions
        .map((r) =>
          r.description
            ? `### ${r.title}\n\n\`${r.year}\`. ${r.description}`
            : `### ${r.title}\n\n\`${r.year}\``
        )
        .join("\n\n")}`
    : "",
]
  .filter(Boolean)
  .join("\n\n");

export const hobbiesMd = `# Hobbies

${hobbies.map((h) => `## ${h.label}\n\n${h.description}`).join("\n\n")}
`;

export const nowMd = `# Now

What I'm working on, as of December 2026. Sophomore year at
Edison Academy.

## Building

**Infralert.** A phone on the dash finds potholes with its camera and motion
sensors. A spot goes on the town map only when more than one driver's phone
agrees, and faces and plates in photos are blurred. Built for the Presidential SI
Challenge.

**SmartBin.** A lid that sorts what you throw away. A camera and a small neural
network on an ESP32-S3 decide whether an item is recyclable, and the pan tilts
it into the right side. This is the cheaper rebuild of my first version, which ran
on a Pi Zero.

**StudyBuddy.** You upload a worksheet you have already done, mark the questions
you got wrong, and it gives you back a record of what you know rather
than what you think you know. A vision model pulls the questions out, you confirm
what it read, and a review queue schedules the ones you missed. After the first
few worksheets it runs on your own API key or a local Ollama instance.

**Pi Computer Vision and AI.** 64 small projects on a Raspberry Pi 5 and its
camera, from filters to measuring to a finished photo booth, with a website that
has one page per theme.

## Figuring out

- Where the remaining error lives in the voice model. It sits at 0.854 AUC on
  224 speakers it never saw, which is decent, and I want to know whether the
  misses are a data problem or a feature problem before I touch the architecture.
- How small a local model can get before it stops being useful on a Pi. The
  garden monitor runs two at once.

## Looking for

Summer research or an internship in applied ML. I am most interested in the
version of the problem where the model has to run on real hardware and cannot
phone home for help.

## Elsewhere

Teaching IoT at the Robbinsville 4-H Innovation Club, and playing JV tennis.

_Updated December 2026._
`;

export const usesMd = `# Uses

The tools I reach for. Everything here shows up somewhere in the
projects on this site.

## Editor and shell

- **VS Code**, Dark Modern. It is the theme this whole site is wearing.
- **Windows and PowerShell**, usually with a \`.venv\` already activated.
- **ruff** for linting Python, and \`pyproject.toml\` over loose config files.

## Languages

${bullets("Languages", "- Python")}

Python for anything with a model in it, TypeScript for anything with a screen.

## Machine learning

${bullets("AI", "- PyTorch")}

**PyTorch** for models I train myself: the LSTMs and Transformers in the
portfolio analyzer, the CNN work. **scikit-learn** when the honest answer is that
the problem does not need a neural network. **Weights & Biases** so I can tell
which run was which a week later.

## Local models

**Ollama**, on almost everything. The chatbot and the garden monitor run against
a local model because an API key is one more thing that can expire in the middle
of a demo. StudyBuddy can use either one.

## Web and backend

- **Next.js** and **React**, with **Tailwind**.
- **FastAPI** when there is a model behind the endpoint, **Flask** when the thing
  is small enough that FastAPI would be showing off.
- **Postgres** with **pgvector** for anything that needs embeddings.
- **InfluxDB** for sensor readings, since they are time series and nothing else.

## Solvers

**OR-Tools** and **SimPy**. Scheduling and queueing problems have real answers.

## Hardware

- **Raspberry Pi**. The garden monitor lives on one, running two models at once.
- **Arduino**. Sensors, and most of what I teach at the 4-H lab.
- **Onshape** and a 3D printer.
- A breadboard, a soldering iron, and a drawer of parts that used to be something
  else.

## Deploying

**Vercel** for front ends, **Render** when something needs a Python process
running, **GitHub Pages** for this site. The build here pulls my repo data from
the GitHub API every couple of days, so what you are reading is current.
`;

export const stackJson = JSON.stringify(
  {
    name: `${personal.firstName.toLowerCase()}-${personal.lastName.toLowerCase()}`,
    role: ["AI / ML", "Full-stack", "IoT"],
    ...Object.fromEntries(
      techCategories.map((c) => [
        c.category
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "_")
          .replace(/^_|_$/g, ""),
        c.items,
      ])
    ),
  },
  null,
  2
);

export const contactSh = {
  shebang: "#!/usr/bin/env bash",
  comment: "",
  commands: contactLinks.map((c) => {
    const isMail = c.href.startsWith("mailto:");
    const isTel = c.href.startsWith("tel:");
    const cmd = isMail ? "mail" : isTel ? "call" : "open";
    return {
      cmd,
      arg: c.value,
      href: c.href,
      label: c.label,
      external: !isMail && !isTel,
    };
  }),
};

export const DOCS = {
  about: { kind: "md", source: aboutMd },
  education: { kind: "md", source: educationMd },
  leadership: { kind: "md", source: leadershipMd },
  credentials: { kind: "md", source: credentialsMd },
  hobbies: { kind: "md", source: hobbiesMd },
  now: { kind: "md", source: nowMd },
  uses: { kind: "md", source: usesMd },
  stack: { kind: "json", source: stackJson },
  contact: { kind: "sh", source: contactSh },
};
