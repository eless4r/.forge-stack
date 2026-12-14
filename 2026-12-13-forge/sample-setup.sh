#!/bin/sh
# Builds a throwaway Node repo (slugger) configured for the forge: .forge/forge.md, a local bare
# remote with a forge-proofs branch, and every forge-stack skill in .claude/skills/.
# Usage: sample-setup.sh <dir> <forge-stack skills dir>
set -e
D=$1; SKILLS=$2
mkdir -p "$D"; cd "$D"
git init -q --bare remote.git
git init -q -b main work; cd work
git config user.email sample@example.com; git config user.name Sample
cat > package.json <<'EOF'
{ "name": "slugger", "version": "1.0.0", "type": "module", "main": "slug.js", "scripts": { "test": "node --test" } }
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
printf '# slugger\n\nPublished on npm. `import { slugify } from "slugger"`.\n' > README.md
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
mkdir -p .claude/skills; cp -R "$SKILLS"/* .claude/skills/
printf '.claude/\n' > .gitignore
git add -A; git commit -qm "chore: initial slugger"
git remote add origin "$D/remote.git"; git push -q origin main
# forge-proofs exactly as /forge-the-forge creates it
blob=$(printf '# Proof Marks\n' | git hash-object -w --stdin)
tree=$(printf '100644 blob %s\tREADME.md\n' "$blob" | git mktree)
commit=$(git commit-tree "$tree" -m "chore: start forge-proofs")
git push -q origin "$commit:refs/heads/forge-proofs"
echo "ready: $D/work"
