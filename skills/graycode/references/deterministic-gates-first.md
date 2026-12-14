# Deterministic gates first

**Rule.** Types, tests, linters and static analysis run first. An LLM's opinion comes after them, never instead of them.

## When it applies

Every Quench (pt-BR: Resfriar) of the Forge Loop, every review, and every time you are tempted to ask a model "does this look right?".

## How to check

- The gates are the commands in `.forge/forge.md`, run in order: typecheck, lint, static, test.
- All of them pass before a model reviews the change. A red gate ends the Quench; fix the code, do not argue with the gate.
- A model review only flags what no gate can catch: intent, naming, design. If it flags something a tool could catch, that is a missing gate (see `graycode/every-lesson-becomes-a-gate`).

## What it is NOT

- Not "skip review when the gates are green". Gates catch what is checkable; review catches the rest.
- Not a reason to silence a gate (disable a rule, skip a test) to get green. Changing a gate is its own strike, with a written reason.
