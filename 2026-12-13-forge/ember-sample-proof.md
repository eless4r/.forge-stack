---
intent: "Add a test guarding that slugify(\"\") returns \"\" (empty input gives an empty slug)"
kind: chore
temperature: ember
raised_from: null
verdict: pass
root_cause: null
date: 2026-12-13
---

# Proof Mark: guard-slugify-empty-input

Branch `test/slugify-empty-input`, commits `a4312f7 test: guard that slugify("") returns an empty slug` (from `git log --oneline main..HEAD`).

## Execution
Environment: Linux 6.8.0-149-generic, Node v22.23.5, local checkout.

`npm test` (gates typecheck/lint/static are null in .forge/forge.md) → exit 0
```
ok 1 - slugifies
ok 2 - empty input gives an empty slug
# tests 2
# pass 2
# fail 0
```

Reproduce the behavior against the real module:
`node -e 'import("./slug.js").then(m=>console.log(JSON.stringify(m.slugify(""))))'` → exit 0
```
""
```
Real CLI with no args: `node cli.js | od -c` → `\n` only (empty slug).

Guard goes red on a regression (temporary mutant `if (s === "") return "x";` in slug.js, then restored; `git status` clean afterwards):
`npm test` → exit 1
```
ok 1 - slugifies
not ok 2 - empty input gives an empty slug
# pass 1
# fail 1
```

## Evidence
Text output above (evidence.capture: cli). Diff `main...HEAD`: slug.test.js +1 line, the new test only; no production code changed.

## Gaps
The test passed before it was added because the behavior already existed, so there was no natural red. The mutation check stands in for it. Inputs that contain only whitespace or punctuation are out of scope and not tested.
