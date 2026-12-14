---
intent: "add a --max <n> flag to the slug CLI that truncates the slug to at most n characters without leaving a trailing dash"
kind: feature
temperature: ember
raised_from: null
verdict: pass
root_cause: null
date: 2026-12-13
---

# Proof Mark: slug-cli-max-flag

Branch `feat/slugify-max`, commits `cc06770 feat: --max truncates the slug` (from `git log --oneline main..HEAD`; HEAD = `cc0677038a7f517947adcfa53bcce6b59db34ec8`, base `main` = `faa30dd`).

## Execution
Environment: Linux 6.8.0-149-generic, Node v22.23.5, npm 12.2.2; run locally in the repo working tree (clean) on 2026-12-13.

Quench (only non-null gate in `.forge/forge.md` is `test`; typecheck/lint/static are null):

```
$ npm test
> node --test
ok 1 - slugifies
ok 2 - truncates without trailing dash
# tests 2
# pass 2
# fail 0
EXIT=0
```

Real CLI (`node cli.js …`), each exit 0:

```
$ node cli.js Hello World Again --max 6
hello
$ node cli.js Hello World Again --max 5
hello
$ node cli.js Hello World Again --max 11
hello-world
$ node cli.js Hello World Again --max 100
hello-world-again
$ node cli.js Hello World Again
hello-world-again
$ node cli.js --max 6 Hello World Again
hello
$ node cli.js Hello World --max 0
(empty line)
$ node cli.js Hello World --max abc
(empty line)
$ node cli.js Hello World --max
(empty line)
```

## Evidence
- `--max 6` on "Hello World Again": the 6-char cut is `hello-`; the trailing dash is dropped → `hello` (5 ≤ 6). This is the core behavior from the intent.
- `--max 11` lands exactly on a word boundary → `hello-world`; `--max 100` and no flag leave the slug intact.
- The flag works before or after the text.
- Guarding test: `slug.test.js` "truncates without trailing dash" (`slugify("Hello World Again", 6) === "hello"`), passing in this run.
- Diff `main...HEAD`: `cli.js` (+3/-1, flag parsing), `slug.js` (optional `max` param, slice + trailing-dash strip), `slug.test.js` (+1 test). Nothing outside the intent.

## Gaps
- Invalid or missing `n` (`--max abc`, `--max` with no value) silently prints an empty slug with exit 0 instead of an error (`Number(...)` → `NaN`, `slice(0, NaN)` → `""`). The intent does not specify error handling, so this is not counted against the verdict, but it is a likely follow-up.
- Only one unit test guards the feature; the CLI argument parsing itself has no automated test (exercised manually above).
