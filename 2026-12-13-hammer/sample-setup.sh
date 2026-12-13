#!/bin/sh
set -e
D=/home/jarvis/.hermes/profiles/ultron/cache/scratch/fs05-proof
rm -rf $D; mkdir -p $D/sample && cd $D/sample
mkdir -p .forge .claude/skills && cp -r /home/jarvis/projetos/forge-stack/.worktrees/fs-05-hammer/skills/hammer .claude/skills/
cat > package.json <<'EOF'
{ "name": "cart", "version": "1.0.0", "private": true, "scripts": { "test": "node --test" } }
EOF
cat > config.js <<'EOF'
// Store settings. DISCOUNT can come from the environment, e.g. DISCOUNT="15%".
function loadConfig(env = process.env) {
  return { discount: Number(env.DISCOUNT ?? "10%") };
}
module.exports = { loadConfig };
EOF
cat > cart.js <<'EOF'
const { loadConfig } = require("./config");

function total(items, config = loadConfig()) {
  const gross = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  return Math.round((gross - (gross * config.discount) / 100) * 100) / 100;
}
module.exports = { total };
EOF
cat > cart.test.js <<'EOF'
const test = require("node:test");
const assert = require("node:assert");
const { total } = require("./cart");

test("charges price times quantity", () => {
  assert.strictEqual(total([{ price: 10, qty: 2 }], { discount: 0 }), 20);
});
EOF
cat > show.js <<'EOF'
console.log(require("./cart").total([{ price: 50, qty: 2 }]));
EOF
cat > .forge/forge.md <<'EOF'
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
  how: "open an issue in this repository titled 'Learning: <topic>'"
temperature:
  overrides: []
---

# Forge configuration
EOF
git init -q
git config user.name t; git config user.email t@t
git add -A; git commit -qm init
npm test 2>&1 | grep -E '^# (pass|fail)'
node show.js
