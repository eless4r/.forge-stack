import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const hook = fileURLToPath(new URL("../skills/forge-the-forge/assets/pre-push", import.meta.url));

let root, repo, hooks;
const git = (...args) => spawnSync("git", args, { cwd: repo, encoding: "utf8" });

before(() => {
  root = mkdtempSync(join(tmpdir(), "pre-push-test-"));
  repo = join(root, "repo");
  spawnSync("git", ["init", "-q", "--bare", join(root, "origin.git")]);
  spawnSync("git", ["init", "-q", repo]);
  git("config", "user.email", "t@example.com");
  git("config", "user.name", "t");
  git("commit", "-q", "--allow-empty", "-m", "init");
  git("remote", "add", "origin", join(root, "origin.git"));
  hooks = join(repo, git("rev-parse", "--git-path", "hooks").stdout.trim());
  copyFileSync(hook, join(hooks, "pre-push"));
  chmodSync(join(hooks, "pre-push"), 0o755);
});

after(() => rmSync(root, { recursive: true, force: true }));

describe("forge-the-forge pre-push hook", () => {
  it("refuses to push an assay/* branch", () => {
    git("branch", "assay/x");
    const r = git("push", "origin", "assay/x");
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /refusing to push an assay\/\* branch/);
    assert.notEqual(git("ls-remote", "--exit-code", "--heads", "origin", "assay/x").status, 0);
  });

  it("refuses a local branch pushed to an assay/* name", () => {
    assert.notEqual(git("push", "origin", "HEAD:refs/heads/assay/y").status, 0);
  });

  it("lets other branches through and runs a chained hook with the same stdin", () => {
    const marker = join(root, "chained.out");
    writeFileSync(join(hooks, "pre-push.forge-chained"), `#!/bin/sh\ncat > "${marker}"\n`);
    chmodSync(join(hooks, "pre-push.forge-chained"), 0o755);
    git("branch", "feat/ok");
    const r = git("push", "origin", "feat/ok");
    assert.equal(r.status, 0, r.stderr);
    assert.match(readFileSync(marker, "utf8"), /refs\/heads\/feat\/ok/);
  });

  it("propagates a failing chained hook", () => {
    writeFileSync(join(hooks, "pre-push.forge-chained"), "#!/bin/sh\nexit 3\n");
    git("branch", "feat/blocked");
    assert.notEqual(git("push", "origin", "feat/blocked").status, 0);
  });
});
