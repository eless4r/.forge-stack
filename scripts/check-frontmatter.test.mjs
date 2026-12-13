import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const scriptPath = fileURLToPath(new URL("./check-frontmatter.mjs", import.meta.url));
const VALID_SHA = "0123456789abcdef0123456789abcdef01234567";

function withFixture({ frontmatter, pluginSkills = ["./skills/demo"], dirName = "demo" }, fn) {
  const root = mkdtempSync(join(tmpdir(), "fm-test-"));
  try {
    mkdirSync(join(root, "skills", dirName), { recursive: true });
    mkdirSync(join(root, ".claude-plugin"), { recursive: true });
    const body = frontmatter === null ? "# No frontmatter\n" : `---\n${frontmatter}---\n# Demo\n`;
    writeFileSync(join(root, "skills", dirName, "SKILL.md"), body);
    writeFileSync(join(root, ".claude-plugin", "plugin.json"), JSON.stringify({ skills: pluginSkills }));
    fn(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function runCheck(root) {
  try {
    const stdout = execFileSync(process.execPath, [scriptPath], {
      env: { ...process.env, FORGE_STACK_ROOT: root },
      encoding: "utf8",
    });
    return { code: 0, stdout, stderr: "" };
  } catch (err) {
    return { code: err.status ?? 1, stdout: err.stdout ?? "", stderr: err.stderr ?? "" };
  }
}

const validFrontmatter = `name: demo
description: "Demo skill: valid."
license: MIT
metadata:
  forged_from:
    - repo: owner/repo
      path: skills/demo/SKILL.md
      commit: ${VALID_SHA}
`;

describe("check-frontmatter", () => {
  it("passes for a valid skill and matching plugin.json", () => {
    withFixture({ frontmatter: validFrontmatter }, (root) => {
      const res = runCheck(root);
      assert.equal(res.code, 0, res.stderr);
      assert.match(res.stdout, /All SKILL\.md frontmatter checks pass\./);
    });
  });

  const invalidCases = [
    ["missing frontmatter block", { frontmatter: null }, /no frontmatter block/],
    ["strict YAML parse error (unquoted colon)", { frontmatter: validFrontmatter.replace('description: "Demo skill: valid."', "description: Demo: broken") }, /SKILL\.md:/],
    ["name mismatch with directory", { frontmatter: validFrontmatter.replace("name: demo", "name: other") }, /does not match directory/],
    ["empty description", { frontmatter: validFrontmatter.replace('description: "Demo skill: valid."', 'description: ""') }, /missing `description`/],
    ["non-MIT license", { frontmatter: validFrontmatter.replace("license: MIT", "license: Apache-2.0") }, /license must be "MIT"/],
    ["missing metadata.forged_from", { frontmatter: validFrontmatter.replace(/metadata:[\s\S]*/, "") }, /metadata\.forged_from must be a non-empty list/],
    ["invalid forged_from.repo", { frontmatter: validFrontmatter.replace("repo: owner/repo", "repo: invalid") }, /forged_from\[0\]\.repo/],
    ["empty forged_from.path", { frontmatter: validFrontmatter.replace("path: skills/demo/SKILL.md", 'path: ""') }, /forged_from\[0\]\.path/],
    ["short forged_from.commit", { frontmatter: validFrontmatter.replace(VALID_SHA, "abc123") }, /forged_from\[0\]\.commit/],
    ["skill missing from plugin.json", { frontmatter: validFrontmatter, pluginSkills: [] }, /missing entry for \.\/skills\/demo/],
    ["stale entry in plugin.json", { frontmatter: validFrontmatter, pluginSkills: ["./skills/demo", "./skills/ghost"] }, /entry \.\/skills\/ghost has no SKILL\.md/],
  ];

  for (const [label, opts, pattern] of invalidCases) {
    it(`fails on ${label}`, () => {
      withFixture(opts, (root) => {
        const res = runCheck(root);
        assert.equal(res.code, 1);
        assert.match(res.stderr, pattern);
      });
    });
  }
});
