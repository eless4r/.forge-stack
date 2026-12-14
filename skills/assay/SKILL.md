---
name: assay
description: "Runs a throwaway spike that answers one question: builds it fast in an assay/<slug> worktree outside the main checkout (no TDD, no spec, no production proof), checks the pre-push hook keeps it local, then saves what it taught (question, finding, evidence, suggested temperature for the real piece) to the second brain from .forge/forge.md, or to a repository issue, and offers to delete the worktree. The code never merges. Use when the user wants to try an idea, compare approaches or answer a design question before building it for real / ensaio, spike, protótipo descartável."
license: MIT
metadata:
  forged_from:
    - repo: mattpocock/skills
      path: skills/engineering/prototype/SKILL.md
      commit: 7dd7987c1ed67ba8703b93955830fc755546ec21
    - repo: cursor/plugins
      path: pstack/skills/poteto-mode/playbooks/prototype.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
---

# assay

An assay (pt-BR: ensaio) is **throwaway code that answers one question**. You own the answer, not the code: what goes back to the user and the second brain is the learning, never the spike. Reply in the user's language.

The forge rules invert here: no TDD, no spec, no tests, no Proof Mark, no polish. The rigor moves to picking the right question and observing the answer honestly.

## 0. The question

Write it in one line before anything else: which behavior, approach, layout, timing or library decides the real build. No question, no assay: send the user to `hammer`. If the question is open, say which variants you will try (propose ones the user did not ask for when they are cheap).

## 1. Preconditions

1. Read `.forge/forge.md` from the repository root (`git rev-parse --show-toplevel`) for `brain.kind` and `brain.how`. If it is missing, stop and tell the user to run `/forge-the-forge` first.
2. **The hook.** `hooks=$(git rev-parse --git-path hooks)`; `grep -q "forge-stack assay guard" "$hooks/pre-push"`. If it is not there, stop and tell the user to run `/forge-the-forge` (it installs the hook). Never push to test it.

## 2. The worktree

Slug: kebab-case of the question, a few words. Create the worktree **next to** the main checkout, never inside it:

```sh
top=$(git rev-parse --show-toplevel)
git worktree add -b "assay/<slug>" "$top/../$(basename "$top")-assay-<slug>" HEAD
```

All assay work happens in that folder. The main checkout and its branch stay untouched.

## 3. Build fast, look at the answer

- The smallest thing that exercises the question: one script, one HTML file with CDN deps, one throwaway route. Trivial to run with one command, written at the top of the first file.
- State in memory. If persistence is the question, use a scratch DB or file named `ASSAY-wipe-me`.
- Comparing approaches: build them side by side (a switcher, or one run per variant), each labelled.
- **The observation is the test.** Print the full relevant state after every action, time what you are deciding, screenshot each visual variant. Keep the real output: it is the evidence.
- Local commits on `assay/<slug>` are fine; pushing is not (the hook refuses it). Never merge or cherry-pick assay code into another branch. If the answer is "yes", the real build starts over in `hammer`.

## 4. Write the learning

```markdown
# Assay: <question>

- **Question:** <one line>
- **Finding:** <the answer, with the variants tried and the tradeoffs>
- **Evidence:** <the command and its real output, timings, or screenshot paths>
- **Suggested temperature for the real piece:** ember | forge | temper, with the reason (rate it with the `temperature` skill)
- **Spike:** branch `assay/<slug>` at `<worktree path>` (local only, deleted unless kept)
- **Date:** YYYY-MM-DD, repository `<owner/repo or folder name>`
```

Never write a finding the evidence does not show. An inconclusive assay is a valid learning: say so, and what would settle it.

## 5. Save it

Follow `brain.how` from `.forge/forge.md`:

- **`gbrain`** or **`obsidian`**: save the learning as `brain.how` says. Read it back (the page or file) to confirm it landed.
- **`none`**: open an issue in this repository: `gh issue create --title "Assay: <question>" --body-file <learning.md>`. Without `gh` or a GitHub remote, put the learning in your final answer and say it was not saved.

## 6. Clean up

Show the learning and where it was saved, then **offer** (do not just do it) to delete the spike:

```sh
git worktree remove --force <worktree path> && git branch -D assay/<slug>
```

If the user wants to keep it, leave both; the hook keeps the branch local.

## Report

```
Assay: <question>
Answer: <one line>
Saved: <brain kind and where> | issue <url> | not saved (<why>)
Spike: <worktree path> on assay/<slug>, deleted | kept
Next: hammer at <temperature> | another assay | drop it
```
