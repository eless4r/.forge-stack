---
name: hammer
description: "Runs the forge loop: one verifiable strike at a time, each followed by a Quench that runs the project's gates from .forge/forge.md (typecheck, lint, static, test); stops to test the premise after two failures that share it, and fixes bugs at the root cause, recording root_cause for the Proof Mark. Use when implementing a change, fixing a bug, or working through a task step by step / martelar, golpe, resfriar, loop da forja."
license: MIT
metadata:
  forged_from:
    - repo: cursor/plugins
      path: pstack/skills/principle-sequence-verifiable-units/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
    - repo: cursor/plugins
      path: pstack/skills/principle-attack-the-premise/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
    - repo: cursor/plugins
      path: pstack/skills/principle-fix-root-causes/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
    - repo: cursor/plugins
      path: pstack/skills/tdd/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
    - repo: mattpocock/skills
      path: skills/engineering/tdd/SKILL.md
      commit: 7dd7987c1ed67ba8703b93955830fc755546ec21
    - repo: obra/superpowers
      path: skills/test-driven-development/SKILL.md
      commit: 522986dabe61efd8bee711a6ffe30df679cf6195
---

# hammer

The forge loop. Work moves in **strikes**: one verifiable change, then a **Quench** (pt-BR: Resfriar) that says whether it held. Principles: `graycode/one-bit-per-strike`, `graycode/deterministic-gates-first`. Reply in the user's language.

## 0. Before the first strike

1. **Gates.** Read `.forge/forge.md` from the repository root and take `commands.typecheck`, `commands.lint`, `commands.static`, `commands.test`. If the file is missing, stop and tell the user to run `/forge-the-forge` first. Never guess gate commands.
2. **Heat.** If no temperature was set for this task, run the `temperature` skill. At Temper, wait for the human's approval before striking.
3. **Baseline.** Run the Quench once before touching anything. A gate already red is not yours: report it and ask whether to proceed, so its failure is never blamed on your strike.

## 1. Strike

Before each strike, write its **intent** in one line: what changes and which check will show it worked. If the intent needs "and", it is two strikes.

Then make that one change, and nothing else. Where a cheap local test can show the behavior, write it first and watch it fail for the intended reason (red), then make the smallest change that turns it green. A test that passes before the change, or fails for another reason (typo, import, setup), does not count yet: fix the test first. Prefer no new test over a bad one (testing mocks, timing, or the implementation's internals); then name the closest executable check instead.

## 2. Quench

Run the non-null gates in this order: **typecheck → lint → static → test**. Stop at the first one that fails. Report each as one line: the command and its exit code, plus the failing lines when it fails.

- **All green:** the strike held. Commit it if the human asked for commits, then go to the next strike, or to `proof` when the work is done.
- **Red:** back to the fire. Read the failure, then strike again.

Never call a strike done on your reading of the code. Only the Quench says so.

## 3. Two failures on one premise: stop

A **premise** is the one sentence every attempt assumed (e.g. "the bug is in the discount math"). When two strikes that share a premise both fail the Quench:

1. **Stop.** No third fix on that premise.
2. **Write the premise down** in your message, labelled `Premise:`, before running anything else.
3. **Test it directly**: find one observation that would come out differently if the premise were false (print the actual value, run the function alone, read the real input), and make it. Look at how the failures are distributed, not only at how large they are.
4. Write the result: `Premise holds` or `Premise false: <what the evidence showed>`. Only then strike again, aimed where the evidence points.

## 4. Bugs: fix the root cause

When the task is a bug:

- **Reproduce first**, as a failing test or a command whose output shows the bug.
- Ask "why" until the answer is a wrong decision in the code. When stuck, instrument and read the actual state.
- The **root cause** is the first place the system did something it should not, or failed to handle a state it should handle. Fix it there, not where the symptom surfaced.
- A guard (a check, retry, default, clamp, swallowed error) counts as the fix **only if the state it handles is legitimate**. If that state should never exist, the guard hides the bug: find what produced it.
- Look for the same fault elsewhere and fix the pattern, not only the instance.
- Record one line for the Proof Mark: `root_cause: "<the first place the system went wrong, file:function, and why>"`. No `root_cause`, no bugfix.

## 5. Heat only rises

If a strike reveals a bigger blast radius than rated (another module, a public contract, data, auth, money), raise the temperature with the `temperature` skill, tell the user in one line, and record `raised_from:` for the Proof Mark. At Temper, stop for approval. Never lower the heat yourself.

## Log

Keep the loop visible **as you go**, not only in the final summary: write the intent line in your message before the strike's first edit, the Quench line right after the gates run, and the `Premise:` block before the probe that tests it. One block per strike:

```
Strike 2: return the discount as a number from parseDiscount -> test "applies 10% discount" goes green
Quench: typecheck null | lint "npm run lint" exit 0 | static null | test "npm test" exit 0
```

After a premise stop, add the `Premise:` block from step 3. When the work is done, hand off to `proof` with: intent, kind, temperature, `raised_from`, the last green Quench and, for bugs, `root_cause`.
