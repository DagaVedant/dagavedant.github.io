const t = (text, tone) => ({ text, tone });

export const BOOT_SCRIPT = [
  { kind: "cmd", text: "git clone https://github.com/DagaVedant/dagavedant.github.io.git" },
  { kind: "out", parts: [t("Cloning into 'dagavedant.github.io'...", "dim")] },
  { kind: "out", parts: [t("remote: Enumerating objects: 1247, done.", "dim")] },
  {
    kind: "out",
    parts: [
      t("Receiving objects: ", "dim"),
      t("100% (1247/1247)", "ok"),
      t(", 4.21 MiB | 6.02 MiB/s, done.", "dim"),
    ],
  },
  { kind: "blank" },
  { kind: "cmd", text: "cd dagavedant.github.io && npm install" },
  { kind: "out", parts: [t("added 412 packages in 3.2s", "dim")] },
  { kind: "blank" },
  { kind: "prompt" },
];

export const BOOT_LINES = BOOT_SCRIPT.filter((l) => l.kind !== "prompt");
