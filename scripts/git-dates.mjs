// Last-commit dates for the sitemap lastmod, safe in a shallow clone.
//
// Vercel builds from a shallow clone (depth 10). In a shallow clone
// `git log -1 -- <path>` does not fail for a file last changed before the
// clone boundary: git sees the boundary commit as adding every file, so it
// returns that commit and its date. The live sitemap dated 8 old URLs to the
// boundary that way (crawl-01, gap2-2-01).
//
// So: if the repo is shallow, try `git fetch --unshallow` once. If it is still
// shallow, a date that comes from a boundary commit (listed in .git/shallow)
// is unknown, and the caller falls back to the page's own date or omits
// <lastmod>. It never falls back to the build date, which moves every deploy.
//
// Option without code: set VERCEL_DEEP_CLONE=true in the Vercel project's
// environment variables so Vercel clones full history. Not set from here;
// confirm in Vercel's docs before relying on it.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Returns lastCommitDate(paths): "YYYY-MM-DD", or null when unknown.
 * `git(args)` and `read(path)` are injectable for scripts/git-dates.test.mjs.
 */
export function gitDater(
  cwd,
  git = (args) =>
    execFileSync("git", args, {
      cwd,
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 120_000,
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    }).trim(),
  read = (path) => readFileSync(resolve(cwd, path), "utf-8"),
) {
  let boundary = new Set();
  try {
    if (git(["rev-parse", "--is-shallow-repository"]) === "true") {
      try {
        git(["fetch", "--unshallow", "--quiet"]);
      } catch {
        // No remote or no network in the build: carry on shallow.
      }
      if (git(["rev-parse", "--is-shallow-repository"]) === "true") {
        const shallowFile = git(["rev-parse", "--git-path", "shallow"]);
        boundary = new Set(read(shallowFile).split(/\s+/).filter(Boolean));
        console.warn(`  git-dates: shallow clone, ${boundary.size} boundary commit(s); their dates count as unknown`);
      }
    }
  } catch {
    // Not a git checkout (a tarball): every date below comes back null.
  }

  return function lastCommitDate(paths) {
    try {
      const [hash, date] = git(["log", "-1", "--format=%H %cs", "--", ...paths]).split(" ");
      return DATE.test(date ?? "") && !boundary.has(hash) ? date : null;
    } catch {
      return null;
    }
  };
}
