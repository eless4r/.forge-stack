---
intent: "Guard with a test that slugify(\"\") returns \"\" (empty input gives an empty slug)"
kind: chore
temperature: ember
raised_from: null
verdict: pass
root_cause: null
date: 2026-12-13
---

# Proof Mark: guard-slugify-empty-input

Branch `test/slugify-empty-input`, commits `a38e529 test: guard slugify("") returns empty slug`.

## Execution
Environment: Linux 6.8.0-149-generic, Node v22.23.5, local checkout.

`npm test` (gate: test; typecheck/lint/static are null) → exit 0
```
ok 1 - slugifies
ok 2 - empty input gives an empty slug
# tests 2
# pass 2
# fail 0
```

`node -e 'import("./slug.js").then(m=>console.log(JSON.stringify(m.slugify(""))))'` → exit 0
```
""
```

`node cli.js | od -c` (real CLI, no arguments = empty input) → exit 0
```
0000000  \n
0000001
```
(only the newline from console.log: empty slug)

Red check: slug.js temporarily mutated to return "-" for "", then `node --test slug.test.js`:
```
ok 1 - slugifies
not ok 2 - empty input gives an empty slug
```
slug.js then restored with `git checkout slug.js` (`git status --short` clean).

## Evidence
Text output above (evidence.capture: cli). Diff `main...HEAD`: slug.test.js +1 line, the new test only; no source change.

## Gaps
none
