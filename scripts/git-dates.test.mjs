// Run: npm run test:git-dates
import { test } from "node:test";
import assert from "node:assert/strict";
import { gitDater } from "./git-dates.mjs";

const BOUNDARY = "b0b0b0";
/** A fake git: `shallow` answers for the two is-shallow checks, `log` maps a path to "hash date". */
function fakeGit({ shallow = ["false"], unshallow = () => {}, log = {} }) {
  const calls = [];
  const answers = [...shallow];
  const git = (args) => {
    calls.push(args.join(" "));
    if (args[1] === "--is-shallow-repository") return answers.shift() ?? "false";
    if (args[0] === "fetch") return unshallow();
    if (args[1] === "--git-path") return ".git/shallow";
    if (args[0] === "log") {
      const hit = log[args.at(-1)];
      if (!hit) throw new Error("unknown path");
      return hit;
    }
    throw new Error(`unexpected git ${args.join(" ")}`);
  };
  return { git, calls };
}
const read = () => `${BOUNDARY}\n`;
const quiet = (fn) => {
  const warn = console.warn;
  console.warn = () => {};
  try { return fn(); } finally { console.warn = warn; }
};

test("still shallow: a date from the boundary commit is dropped, a real one kept", () => {
  const { git, calls } = fakeGit({
    shallow: ["true", "true"],
    unshallow: () => { throw new Error("no remote"); },
    log: { "old.ts": `${BOUNDARY} 2026-12-01`, "new.ts": "c1c1c1 2026-12-08" },
  });
  const date = quiet(() => gitDater(".", git, read));
  assert.equal(date(["old.ts"]), null);
  assert.equal(date(["new.ts"]), "2026-12-08");
  assert.ok(calls.includes("fetch --unshallow --quiet"));
});

test("unshallow succeeds: no commit is treated as a boundary", () => {
  const { git } = fakeGit({ shallow: ["true", "false"], log: { "old.ts": `${BOUNDARY} 2026-09-14` } });
  assert.equal(gitDater(".", git, read)(["old.ts"]), "2026-09-14");
});

test("full clone: dates pass through and nothing is fetched", () => {
  const { git, calls } = fakeGit({ log: { "a.ts": "a1a1a1 2026-11-20" } });
  assert.equal(gitDater(".", git, read)(["a.ts"]), "2026-11-20");
  assert.ok(!calls.some((c) => c.startsWith("fetch")));
});

test("no git at all: unknown, never the build date", () => {
  const git = () => { throw new Error("git not found"); };
  assert.equal(gitDater(".", git, read)(["a.ts"]), null);
});
