# No proof, no loot

**Rule.** Work is not done until you have checked the real thing: run the feature, read the actual value, inspect the diff. Green unit tests prove the parts agree with the mocks; they do not prove the blade cuts.

## When it applies

Before you say "done", "fixed" or "works", and before you open a PR.

## How to check

- The Proof Mark exists: intent, temperature, the exact command run against the real target, its real output, and a verdict.
- The proof matches the heat. Ember: a command that reproduces the behavior plus the test that guards it. Forge: that plus a real acceptance run. Temper: an end-to-end run in a real environment.
- When a check fails, suspect how you observed before you suspect the system.
- Prefer a scripted check that reruns over a one-time look.

## What it is NOT

- Not proof: "it compiles", file timestamps, cached output, a subagent saying it passed, a log you did not produce.
- Not a reason to fake a result when the real path is blocked. Report the blocker; an honest gap beats an invented proof.
