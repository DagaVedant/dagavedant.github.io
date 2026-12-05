const part = (text, tone = "text", href) => ({ text, tone, href });
const out = (...parts) => ({ kind: "out", parts });
const text = (value, tone) => out(part(value, tone));

const HELP = [
  ["ls [projects]", "list files"],
  ["cat <file>", "print a file"],
  ["open <file>", "open a file in the editor"],
  ["run <file>", "run a project's live demo, or open it"],
  ["projects", "list projects"],
  ["git log [-n 20]", "recent commits"],
  ["git status", "branch and build date"],
  ["resume", "open resume.pdf"],
  ["contact", "contact links"],
  ["clear", "clear the terminal"],
  ["exit", "close this terminal"],
];

export const filePath = (file) => (file.parent ? `${file.parent}/${file.name}` : file.name);

export function findFile(arg, files) {
  const q = (arg ?? "").replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/$/, "").toLowerCase();
  if (!q) return null;
  return (
    files.find((f) =>
      [filePath(f), f.name, f.id, f.repo, f.name.replace(/\.[^.]+$/, "")]
        .filter(Boolean)
        .some((c) => c.toLowerCase() === q)
    ) ?? null
  );
}

export function allCommits(repos) {
  return Object.values(repos)
    .flatMap((r) => (r.commits ?? []).map((c) => ({ ...c, repo: r.repo })))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

export function runCommand(input, data) {
  const [cmd = "", ...args] = input.trim().split(/\s+/);
  const name = cmd.toLowerCase();
  const arg = args.join(" ");
  const ok = (lines, extra) => ({ ok: true, lines, ...extra });
  const fail = (message) => ({ ok: false, lines: [text(message, "error")] });
  const needFile = (then) => {
    if (!arg) return fail(`${cmd}: missing file name`);
    const file = findFile(arg, data.files);
    return file ? then(file) : fail(`${cmd}: ${arg}: no such file`);
  };

  switch (name) {
    case "":
      return ok([]);
    case "help":
      return ok(HELP.map(([c, d]) => out(part(c.padEnd(18), "accent"), part(d, "dim"))));
    case "ls":
    case "dir": {
      const folder = arg.replace(/[\\/]$/, "").toLowerCase();
      if (folder && folder !== "projects") return fail(`${cmd}: ${arg}: no such directory`);
      if (folder) return ok(data.files.filter((f) => f.parent === "projects").map((f) => text(f.name)));
      return ok([
        text("projects/", "path"),
        ...data.files.filter((f) => !f.parent).map((f) => text(f.name)),
      ]);
    }
    case "cat":
    case "type":
    case "gc":
    case "get-content":
      return needFile((file) => {
        const body = data.read(file);
        return body == null
          ? fail(`${cmd}: ${file.name} is binary. Try: open ${file.name}`)
          : ok(body.split("\n").map((l) => text(l)));
      });
    case "open":
    case "code":
      return needFile((file) =>
        ok([out(part("opened ", "dim"), part(filePath(file), "path"))], {
          effect: { type: "open", id: file.id },
        })
      );
    case "run":
      return needFile((file) => {
        const repo = file.repo ? data.repos[file.repo] : null;
        const url = repo ? repo.homepage || repo.htmlUrl : null;
        if (!url) {
          return ok([out(part("opened ", "dim"), part(filePath(file), "path"))], {
            effect: { type: "open", id: file.id },
          });
        }
        const label = repo.homepage ? "live demo: " : "no live demo, repository: ";
        return ok([out(part(label, "dim"), part(url, "path", url))], {
          effect: { type: "url", href: url },
        });
      });
    case "projects":
      return ok(
        Object.values(data.repos).map((r) =>
          out(part(r.repo.padEnd(30), "accent"), part(r.language ?? "", "dim"))
        )
      );
    case "git": {
      if (args[0] === "status") {
        return ok([
          text("On branch main"),
          text(`Site data built ${data.generatedAt?.slice(0, 10) ?? "unknown"}`, "dim"),
        ]);
      }
      if (args[0] === "log") {
        const n = args.indexOf("-n");
        const limit = n > -1 ? Number(args[n + 1]) || 10 : 10;
        return ok(
          allCommits(data.repos)
            .slice(0, limit)
            .map((c) =>
              out(part(c.sha, "accent"), part(` ${c.repo} `, "dim"), part(c.message, "text", c.url))
            )
        );
      }
      return fail("git: only log and status work here");
    }
    case "resume":
      return ok([text("opened resume.pdf", "dim")], { effect: { type: "open", id: "resume" } });
    case "contact":
      return ok(data.contacts.map((c) => out(part(c.label.padEnd(10), "dim"), part(c.value, "path", c.href))));
    case "whoami":
      return ok([text(data.owner)]);
    case "pwd":
      return ok([text(data.cwd, "path")]);
    case "echo":
      return ok([text(arg)]);
    case "clear":
    case "cls":
      return ok([], { clear: true });
    case "exit":
      return ok([], { effect: { type: "exit" } });
    default:
      return fail(`${cmd}: command not found. Type help for the list.`);
  }
}

const PATH = /^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*|\[\d+\]|\["[^"\]]*"\]|\['[^'\]]*'\])*$/;

export function lookup(expression, scope) {
  const source = expression.trim();
  if (!PATH.test(source)) {
    return { ok: false, value: "Only property paths work here, for example projects[0].title" };
  }
  let current = scope;
  for (const match of source.matchAll(/\["([^"]*)"\]|\['([^']*)'\]|\[(\d+)\]|\.?([A-Za-z_$][\w$]*)/g)) {
    const key = match.slice(1).find((group) => group !== undefined);
    if (current === null || typeof current !== "object" || !Object.hasOwn(current, key)) {
      return { ok: false, value: `ReferenceError: ${source} is not defined` };
    }
    current = current[key];
  }
  return { ok: true, value: JSON.stringify(current, (k, v) => (k === "icon" ? undefined : v), 2) };
}
