// Forged from mattpocock/skills@7dd7987c1ed67ba8703b93955830fc755546ec21 (scripts/check-frontmatter.mjs)
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseDocument } from "yaml";

const root = process.env.FORGE_STACK_ROOT
  ? resolve(process.env.FORGE_STACK_ROOT)
  : fileURLToPath(new URL("..", import.meta.url));

const failures = [];
const skillDirs = [];
const skillsRoot = join(root, "skills");

if (existsSync(skillsRoot)) {
  for (const entry of readdirSync(skillsRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const skillFile = join(skillsRoot, entry.name, "SKILL.md");
    if (existsSync(skillFile)) skillDirs.push(skillFile);
  }
}

const REPO_RE = /^[^/\s]+\/[^/\s]+$/;
const SHA_RE = /^[0-9a-f]{40}$/;

for (const file of skillDirs.sort()) {
  const where = relative(root, file);
  const dirName = basename(dirname(file));
  const match = readFileSync(file, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    failures.push(`${where}: no frontmatter block`);
    continue;
  }
  const doc = parseDocument(match[1], { strict: true, uniqueKeys: true });
  if (doc.errors.length > 0) {
    failures.push(`${where}: ${doc.errors[0].message.split("\n")[0]}`);
    continue;
  }
  const data = doc.toJS();

  if (typeof data?.name !== "string" || data.name.trim() === "") {
    failures.push(`${where}: missing \`name\``);
  } else if (data.name !== dirName) {
    failures.push(`${where}: name \`${data.name}\` does not match directory \`${dirName}\``);
  }

  if (typeof data?.description !== "string" || data.description.trim() === "") {
    failures.push(`${where}: missing \`description\``);
  }

  if (data?.license !== "MIT") {
    failures.push(`${where}: license must be "MIT"`);
  }

  const forgedFrom = data?.metadata?.forged_from;
  if (!Array.isArray(forgedFrom) || forgedFrom.length === 0) {
    failures.push(`${where}: metadata.forged_from must be a non-empty list`);
  } else {
    for (let i = 0; i < forgedFrom.length; i++) {
      const item = forgedFrom[i];
      if (typeof item?.repo !== "string" || !REPO_RE.test(item.repo)) {
        failures.push(`${where}: metadata.forged_from[${i}].repo must be owner/repo`);
      }
      if (typeof item?.path !== "string" || item.path.trim() === "") {
        failures.push(`${where}: metadata.forged_from[${i}].path must be non-empty`);
      }
      if (typeof item?.commit !== "string" || !SHA_RE.test(item.commit)) {
        failures.push(`${where}: metadata.forged_from[${i}].commit must be a 40-char hex SHA`);
      }
    }
  }
}

const pluginPath = join(root, ".claude-plugin", "plugin.json");
const plugin = JSON.parse(readFileSync(pluginPath, "utf8"));
const pluginSkills = new Set(Array.isArray(plugin.skills) ? plugin.skills : []);
const diskSkills = new Set(skillDirs.map((f) => `./skills/${basename(dirname(f))}`));

for (const entry of diskSkills) {
  if (!pluginSkills.has(entry)) {
    failures.push(`.claude-plugin/plugin.json: missing entry for ${entry}`);
  }
}
for (const entry of pluginSkills) {
  if (!diskSkills.has(entry)) {
    failures.push(`.claude-plugin/plugin.json: entry ${entry} has no SKILL.md`);
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("All SKILL.md frontmatter checks pass.");
