#!/bin/sh
# Builds a throwaway Node repo with a local bare remote, a forge-proofs branch, and a finished
# change on feat/slugify (a new CLI flag) waiting for /proof. Usage: sample-setup.sh <dir> <skill-dir>
set -e
D=$1; SKILL=$2
rm -rf "$D"; mkdir -p "$D"; cd "$D"
git init -q --bare remote.git
git init -q -b main work; cd work
git config user.email sample@example.com; git config user.name Sample
cat > package.json <<'EOF'
{ "name": "slugger", "version": "1.0.0", "type": "module", "scripts": { "test": "node --test" } }
EOF
cat > slug.js <<'EOF'
export function slugify(s) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
EOF
cat > cli.js <<'EOF'
import { slugify } from "./slug.js";
console.log(slugify(process.argv.slice(2).join(" ")));
EOF
cat > slug.test.js <<'EOF'
import test from "node:test"; import assert from "node:assert/strict"; import { slugify } from "./slug.js";
test("slugifies", () => assert.equal(slugify(" Hello World! "), "hello-world"));
EOF
mkdir .forge; cat > .forge/forge.md <<'EOF'
---
forge_version: 0.1
commands:
  test: "npm test"
  lint: null
  typecheck: null
  static: null
evidence:
  capture: "cli"
proofs:
  branch: forge-proofs
brain:
  kind: none
  how: "open an issue in this repository"
temperature:
  overrides: []
---

# Forge configuration
EOF
mkdir -p .claude/skills; cp -R "$SKILL" .claude/skills/proof
printf '.claude/\n' > .gitignore
git add -A; git commit -qm "chore: initial slugger"
git remote add origin "$D/remote.git"; git push -q origin main
# forge-proofs exactly as /forge-the-forge creates it
blob=$(printf '# Proof Marks\n' | git hash-object -w --stdin)
tree=$(printf '100644 blob %s\tREADME.md\n' "$blob" | git mktree)
commit=$(git commit-tree "$tree" -m "chore: start forge-proofs")
git push -q origin "$commit:refs/heads/forge-proofs"
# the finished change: --max <n> truncates the slug without leaving a trailing dash
git switch -qc feat/slugify-max
cat > slug.js <<'EOF'
export function slugify(s, max = Infinity) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, max).replace(/-$/, "");
}
EOF
cat > cli.js <<'EOF'
import { slugify } from "./slug.js";
const args = process.argv.slice(2); const i = args.indexOf("--max");
const max = i >= 0 ? Number(args.splice(i, 2)[1]) : Infinity;
console.log(slugify(args.join(" "), max));
EOF
cat >> slug.test.js <<'EOF'
test("truncates without trailing dash", () => assert.equal(slugify("Hello World Again", 6), "hello"));
EOF
git commit -qam "feat: --max truncates the slug"
git push -q origin feat/slugify-max
echo "ready: $D/work on $(git branch --show-current)"
