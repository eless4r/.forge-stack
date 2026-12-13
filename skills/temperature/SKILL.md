---
name: temperature
description: "Rates a task's risk as Ember, Forge or Temper against four criteria (undo, blast radius, data/security/money, novelty), enforces the rules of the fire, and states the ceremony and minimum proof required. Use when starting a task, before the first strike, when the risk changes mid-task, or when picking the temp:* label / temperatura, calor, brasa, forja, têmpera, qual a temperatura."
license: MIT
metadata:
  forged_from:
    - repo: cursor/plugins
      path: pstack/skills/poteto-mode/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
---

# temperature

Rate the **risk** of a task before the first strike. This measures what breaks if you are wrong, not how hard the work is: a hard refactor behind a flag can be Ember, a one-line migration that drops a column is Temper.

Canonical names: **Ember / Forge / Temper** (pt-BR: Brasa / Forja / Têmpera). Principle: `graycode/heat-matches-risk`.

## 1. Score each criterion

| Criterion | 🔥 Ember | 🔥🔥 Forge | 🔥🔥🔥 Temper |
|---|---|---|---|
| Can you undo it? | trivially (revert, no trace) | with some sweat (redeploy, backfill) | hardly (data gone, contract shipped, message sent) |
| Blast radius | one file or module | one feature | several modules or a public contract (API, schema, CLI, file format) |
| Data, security, money | untouched | reads | writes, migrations, deletes, auth, permissions, payments |
| Novelty | known pattern in this codebase | a variation of a known pattern | uncharted (new tech, new domain, no prior art here) |

If a criterion is unclear, read the code until it is clear. If it stays unclear, score it hotter.

## 2. Apply project overrides

If `.forge/forge.md` exists, read `temperature.overrides`. Each entry is an extra criterion for this project. If the task matches it, the task takes at least the heat it names. Overrides only raise heat; ignore any that would lower it.

## 3. The hottest criterion wins

The temperature is the hottest column any criterion (or override) landed in. Not an average, not a vote.

## 4. Rules of the fire

1. **Heat only rises on its own.** When you learn something mid-task that scores hotter, raise the temperature, say so in one line, and record `raised_from:` in the Proof Mark. Never lower it yourself; lowering takes a human.
2. **Temper needs the human's nod.** At Temper, output the rating and the plan, then **stop and wait for approval** before any strike. Do not start "the safe part" while waiting.
3. **The proof scales with the heat** (table below). Ember still proves; it proves less.
4. **The temperature goes on the record:** in the Proof Mark (`temperature:`) and as the PR label `temp:ember`, `temp:forge` or `temp:temper`.

Irreversible actions (force-push to shared branches, deploys, data deletion, messages to customers) always pause for a human, whatever the temperature.

## 5. Ceremony and minimum proof

| Temperature | Ceremony | Minimum proof |
|---|---|---|
| 🔥 Ember | loop + minimal proof | a command that reproduces the behavior + the test that guards it |
| 🔥🔥 Forge | grilling + acceptance tests + proof | the above + an acceptance test run for real |
| 🔥🔥🔥 Temper | brainstorm + spec/ADR + adversarial review + end-to-end proof | an end-to-end run in a real environment + the full Proof Mark |

An Assay (spike, `/assay`) is not a temperature: its code never merges. What it learns sets the temperature of the real piece.

## Output

Reply in the user's language with exactly this shape:

```
Temperature: Forge (🔥🔥)   label: temp:forge
- Undo: Ember — <one line why>
- Blast radius: Forge — <one line why>
- Data/security/money: Ember — <one line why>
- Novelty: Ember — <one line why>
- Overrides: none | <which one matched and the heat it sets>
Ceremony: <from the table>
Minimum proof: <from the table>
```

At Temper, end with: `Temper needs your approval before I start. Approve?` and stop.
