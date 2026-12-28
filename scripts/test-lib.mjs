import assert from "node:assert/strict";
import { findFile, lookup, runCommand } from "../src/lib/shell.js";
import { NO_ANSWER, answer } from "../src/lib/ask.js";
import { encodeText, withEol } from "../src/lib/encode.js";
import { createDrops } from "../src/poster/drops.js";
import { place } from "../src/poster/waveFilm.js";

const files = [
  { id: "about", name: "about.md" },
  { id: "repo:StudyBuddy", name: "StudyBuddy.py", parent: "projects", repo: "StudyBuddy" },
];
const repos = { StudyBuddy: { repo: "StudyBuddy", homepage: "https://example.test", commits: [] } };
const data = { files, repos, contacts: [], read: () => "one\ntwo" };

assert.equal(findFile("projects\\StudyBuddy.py", files).id, "repo:StudyBuddy");
assert.equal(findFile("missing", files), null);
assert.equal(runCommand("cat about.md", data).lines.length, 2);
assert.deepEqual(runCommand("run studybuddy", data).effect, { type: "url", href: "https://example.test" });
assert.equal(runCommand("rm -rf /", data).ok, false);

assert.equal(lookup('a.b[0]["c"]', { a: { b: [{ c: 1 }] } }).value, "1");
assert.equal(lookup("a.constructor", { a: {} }).ok, false);
assert.equal(lookup("alert(1)", {}).ok, false);

const askData = { repos: [{ repo: "StudyBuddy", htmlUrl: "u", fileId: "repo:StudyBuddy" }], about: "bio" };
assert.deepEqual(answer("Tell me about StudyBuddy", askData).files, ["repo:StudyBuddy"]);
assert.equal(answer("zzz", askData).text, NO_ANSWER);

assert.equal(withEol("a\r\nb\nc", "CRLF"), "a\r\nb\r\nc");
assert.deepEqual([...encodeText("A", "UTF-16 LE")], [0xff, 0xfe, 0x41, 0]);
assert.deepEqual([...encodeText("A", "UTF-8 with BOM")], [0xef, 0xbb, 0xbf, 0x41]);

// the wave film: words stand at the start, are both behind the wave in between, and swap by the end
assert.deepEqual([place(-1).film, place(0).film, place(1).film, place(2).film], [0, 0, 1, 1]);
assert.deepEqual([place(0).sunk, place(0.49).sunk, place(1).sunk], [[0, 1], [1, 1], [1, 0]]);

// water on glass: a small bead stays put, a heavy drop runs, two that touch become one
const glass = createDrops();
glass.add(0.2, 0.8, 0, 0, 0.05);
glass.add(0.8, 0.8, 0, 0, 0.148);
for (let i = 0; i < 90; i += 1) glass.step(1 / 120);
assert.ok(Math.abs(glass.drops[0].y - 0.8) < 0.005 && glass.drops[1].y < 0.75);
const pair = createDrops();
pair.add(0.5, 0.5, 0, 0, 0.05);
pair.add(0.52, 0.5, 0, 0, 0.05);
for (let i = 0; i < 60; i += 1) pair.step(1 / 120);
assert.equal(pair.drops.length, 1);

console.log("lib tests passed");
