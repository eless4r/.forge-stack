---
name: graycode
description: "The Code of the forge: eight short, checkable engineering principles that other skills and reviews cite by name as graycode/<slug>. Use when reviewing a diff, judging scope or ceremony, deciding if work is proven, or citing a violated principle / código cinza, o Código, princípios da forja, revisar diff, citar princípio."
license: MIT
metadata:
  forged_from:
    - repo: cursor/plugins
      path: pstack/skills/principle-sequence-verifiable-units/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
    - repo: cursor/plugins
      path: pstack/skills/principle-prove-it-works/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
    - repo: cursor/plugins
      path: pstack/skills/principle-laziness-protocol/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
    - repo: cursor/plugins
      path: pstack/skills/principle-subtract-before-you-add/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
    - repo: cursor/plugins
      path: pstack/skills/principle-encode-lessons-in-structure/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
    - repo: cursor/plugins
      path: pstack/skills/principle-guard-the-context-window/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
    - repo: dietrichgebert/ponytail
      path: skills/ponytail/SKILL.md
      commit: 5cc61361772831d090f2f4c37129580d3be692ff
---

# graycode: the Code

Eight rules an agent can check. Load only the reference you need.

| # | Principle | Applies when | Reference |
|---|---|---|---|
| 1 | Neither dogma nor carelessness (Gray Code) | choosing how much structure a solution gets | [neither-dogma-nor-carelessness](references/neither-dogma-nor-carelessness.md) |
| 2 | One bit per strike | splitting work, sizing a commit or PR, reviewing a diff | [one-bit-per-strike](references/one-bit-per-strike.md) |
| 3 | Heat matches risk | deciding how much process a task gets | [heat-matches-risk](references/heat-matches-risk.md) |
| 4 | No proof, no loot | about to say "done" | [no-proof-no-loot](references/no-proof-no-loot.md) |
| 5 | The least code that works | writing or reviewing any new line | [least-code-that-works](references/least-code-that-works.md) |
| 6 | Deterministic gates first | checking quality, before any LLM review | [deterministic-gates-first](references/deterministic-gates-first.md) |
| 7 | Ownership never changes hands | using subagents or a cold reviewer | [ownership-never-changes-hands](references/ownership-never-changes-hands.md) |
| 8 | Every lesson becomes a gate | the same mistake or correction shows up twice | [every-lesson-becomes-a-gate](references/every-lesson-becomes-a-gate.md) |

Root cause is not a principle here: the process enforces it (`/hammer` and the `root_cause:` field of the Proof Mark).

## How to cite

Cite by name, `graycode/<slug>`, plus the line that breaks it:

> `graycode/one-bit-per-strike`: this diff renames `User` and changes the retry policy. Split it.

One violation, one citation. Do not cite a principle as decoration.
