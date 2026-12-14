#!/bin/sh
# Builds a throwaway Node repo with a local bare remote, the forge-stack pre-push hook (from the
# forge-the-forge asset), and .forge/forge.md pointing the second brain at a plain folder that
# simulates an Obsidian vault. Usage: sample-setup.sh <dir> <forge-stack checkout>
set -e
D=$1; FS=$2
rm -rf "$D"; mkdir -p "$D/vault/Forge"; cd "$D"
git init -q --bare remote.git
git init -q -b main slugger; cd slugger
git config user.email sample@example.com; git config user.name Sample
cat > package.json <<'EOF'
{ "name": "slugger", "version": "1.0.0", "type": "module", "scripts": { "test": "node --test" } }
EOF
cat > slug.js <<'EOF'
export function slugify(s, max = Infinity) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, max).replace(/-$/, "");
}
EOF
mkdir .forge; cat > .forge/forge.md <<EOF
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
  kind: obsidian
  how: "new note in $D/vault/Forge/ named assay-<slug>.md"
temperature:
  overrides: []
---

# Forge configuration
EOF
mkdir -p .claude/skills; cp -R "$FS/skills/assay" .claude/skills/assay
printf '.claude/\n' > .gitignore
git add -A; git commit -qm "chore: initial slugger"
git remote add origin "$D/remote.git"; git push -q origin main
# the hook exactly as /forge-the-forge installs it
hooks=$(git rev-parse --git-path hooks); cp "$FS/skills/forge-the-forge/assets/pre-push" "$hooks/pre-push"; chmod +x "$hooks/pre-push"
echo "ready: $D/slugger"
