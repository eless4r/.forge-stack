---
name: forge
description: "Front door of the forge: restates the goal and the smallest result that meets it, makes sure the repository is configured, rates the temperature, then routes the work: an assay when running something settles the open question, otherwise the ceremony the heat demands (Ember straight to the loop, Forge grilling plus acceptance tests, Temper brainstorm plus spec/ADR plus adversarial review and a stop for the human's approval), then hammer and proof. Use when starting a piece of work with the forge-stack skills, or when unsure which forge skill comes next / forjar, forja, usar a forja, por onde começo."
license: MIT
disable-model-invocation: true
metadata:
  forged_from:
    - repo: cursor/plugins
      path: pstack/skills/poteto-mode/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
    - repo: mattpocock/skills
      path: skills/engineering/ask-matt/SKILL.md
      commit: 7dd7987c1ed67ba8703b93955830fc755546ec21
---

# forge

The front door. This skill does no work of its own: it decides **which** forge skill runs next and in what order, then hands over. You stay the owner of the whole piece from goal to proof (`graycode/ownership-never-changes-hands`). Reply in the user's language.

Before stating what another skill does, read its `SKILL.md`; the summaries here are for routing only.

## 1. Goal and smallest result

Open with two lines, before anything else:

```
Goal: <the user's goal, restated in your words>
Smallest result: <the least change that meets it>
```

If you cannot write the smallest result, the goal is unclear: ask the one question that would settle it, then stop. Principle: `graycode/least-code-that-works`.

## 2. The forge is configured

Look for `.forge/forge.md` at the repository root (`git rev-parse --show-toplevel`). If it is missing, stop and tell the user to run `/forge-the-forge` first, then `/forge` again. `forge-the-forge` is manual-only: never write `.forge/forge.md` yourself.

## 3. Temperature

Run the `temperature` skill on the smallest result and show its block. If the rating is Temper, keep its approval question for the end of step 5; do the Temper ceremony first.

## 4. Assay or forge

If a question decides the build and **running something settles it faster than arguing about it** (does this library do X, which of two layouts reads better, how slow is this query), route to `assay`. Say the question in one line and stop: the assay's learning sets the temperature of the real piece, so run `/forge` again with it.

Otherwise, go on to the ceremony.

## 5. Ceremony by temperature

The external skills named below are **optional**: use one if it is installed in this session, otherwise do the step yourself as described. Never stop because one is missing.

| Temperature | Ceremony | Then |
|---|---|---|
| 🔥 Ember | none | `hammer` |
| 🔥🔥 Forge | grilling + acceptance tests | `hammer` |
| 🔥🔥🔥 Temper | brainstorm + spec/ADR + adversarial review + **stop for approval** | `hammer`, only after the nod |

- **Grilling** (optional: `grill-with-docs`, `grill-me` or `grilling` from mattpocock/skills). Interview the user one question at a time, each with your recommended answer, until every decision the build depends on is settled. Read the code for facts; ask the human only for decisions.
- **Acceptance tests.** From the grilling, write the observable behaviors that mean "done" as a numbered list in the user's words. Each becomes a failing test in `hammer`'s first strikes, and `proof` runs them for real.
- **Brainstorm** (optional: `brainstorming` from obra/superpowers). Lay out two or three real approaches with their tradeoffs and pick one, saying why.
- **Spec/ADR.** Write the chosen approach, what it changes, what it does not, how it will be proved, and how to undo it, where the repository keeps specs or ADRs (`docs/adr/` if it keeps none). No code yet: this is the only file Temper writes before the approval.
- **Adversarial review** (optional: `code-review` from mattpocock/skills, `interrogate` from cursor/plugins). Attack the spec as a reviewer who wants it to fail: blast radius, data loss, the undo path, the proof. A subagent or a second model can play the reviewer; you own the verdict. Fix the spec or list what you will not fix and why.
- **Stop.** Show the temperature block, the spec path and the review findings, then end with `Temper needs your approval before I start. Approve?` and wait. No strike, not even "the safe part", until the human says yes.

## 6. Loop and proof

Hand over to `hammer` with the goal, the temperature and, at Forge, the acceptance tests. When `hammer` is done, `proof` stamps the Proof Mark. Nothing is "done" before the proof (`graycode/no-proof-no-loot`).

If the heat rises in the middle (`hammer` will say so), the new temperature's ceremony applies from that point: at Temper, stop for approval before the next strike.

## Route

After step 4, show the route in one block so the user can correct it before you go on:

```
Goal: <one line>
Smallest result: <one line>
Temperature: <Ember | Forge | Temper>   label: temp:<...>
Route: assay | <ceremony steps> -> hammer -> proof
Optional skills used: <names> | none (did the steps by hand)
```
