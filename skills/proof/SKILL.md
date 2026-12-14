---
name: proof
description: "Proves a finished piece against the real target at the minimum its temperature demands, writes the Proof Mark (proof.md plus captures, with an honest pass/fail verdict), publishes it to the forge-proofs branch without switching the user's branch, and produces the Proof Mark section and temp:* label for the PR. Use when work is done and before saying done, fixed or works, opening a PR, or handing off / prova, marca de prova, provar."
license: MIT
metadata:
  forged_from:
    - repo: cursor/plugins
      path: pstack/skills/principle-prove-it-works/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
    - repo: cursor/plugins
      path: pstack/skills/show-me-your-work/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
    - repo: cursor/plugins
      path: pstack/skills/create-verification-skill/SKILL.md
      commit: 67f6abcbeaa4b549c30f7fd7074424b3f747dcab
    - repo: obra/superpowers
      path: skills/verification-before-completion/SKILL.md
      commit: 522986dabe61efd8bee711a6ffe30df679cf6195
---

# proof

The last step before "done". Run the real thing, write down what it showed, and stamp it: the **Proof Mark** (pt-BR: Marca de Prova). Principle: `graycode/no-proof-no-loot`. Reply in the user's language.

## 0. Inputs

- **From `hammer`'s handoff, or ask:** intent (one line), kind (`feature | bugfix | refactor | chore | docs`), temperature, `raised_from`, the last green Quench and, for a bugfix, `root_cause`. No temperature yet: run the `temperature` skill.
- **From `.forge/forge.md`:** `commands.*`, `evidence.capture`, `proofs.branch`. If the file is missing, stop and tell the user to run `/forge-the-forge` first.

## 1. Run the proof, fresh

Nothing from earlier in the session counts: a previous run, a subagent's "it passed", a log you did not produce, "it compiles". Run every check now, read the full output and the exit code.

1. **Quench:** the non-null gates in the order typecheck → lint → static → test.
2. **The minimum proof for the heat**, against the real target (the built app, the real CLI, the running service, the real file), never against mocks:

| Temperature | Minimum proof |
|---|---|
| 🔥 Ember | a command that reproduces the behavior + the test that guards it |
| 🔥🔥 Forge | the above + an acceptance run for real: drive the piece the way its user does |
| 🔥🔥🔥 Temper | an end-to-end run in a real environment + the full Proof Mark with captures |

3. **Bugfix:** run the original symptom and show it gone. Show the guarding test goes red without the fix (revert the fix, run, restore, run).
4. **Capture** per `evidence.capture`: `playwright` → screenshots (`.png`) of the action and of the resulting state; `curl` → request and response body saved as files; `cli`/`log` → the command and its output in the text. At Ember, text alone is enough. Check side effects too (file written, row inserted, message sent), not only what is on screen.

When a check fails, suspect how you observed before you suspect the system. When the real path is blocked (no environment, no credentials), say so; never fill the gap with plausible output.

## 2. Verdict

`pass` only when all of these hold; otherwise `fail`, with the reason:

- every non-null gate exited 0 in this run;
- the minimum proof for the temperature ran against the real target;
- re-read the intent line by line: everything it asks for is shown working, and the diff (`git diff <base>...HEAD --stat`, then the diff itself) holds nothing it did not ask for;
- `kind: bugfix` has a `root_cause` naming the first place the system went wrong. **No `root_cause`, verdict `fail`.**

## 3. Write the package

Folder `<YYYY-MM-DD>-<slug>/` (slug: kebab-case from the intent) with `proof.md` and the captures:

```markdown
---
intent: "<what the piece was supposed to do>"
kind: feature | bugfix | refactor | chore | docs
temperature: ember | forge | temper
raised_from: null | ember | forge
verdict: pass | fail
root_cause: "<the first place the system went wrong>"   # null unless kind is bugfix
date: YYYY-MM-DD
---

# Proof Mark: <slug>

Branch `<branch>`, commits `<sha> <subject>` (from `git log --oneline <base>..HEAD`).

## Execution
Environment: <OS, runtime versions, where it ran>.
<each command, verbatim, with its exit code and the relevant output, verbatim>

## Evidence
<captures with one line each saying what they show; at Ember, the text output>

## Gaps
<what was not proved and why; "none" only if nothing>
```

Before saving, check every file, hash and number you cite against disk (`git rev-parse`, `ls`, the saved output). Never cite one that does not exist.

## 4. Publish

**Remote `origin` exists:** commit the package to `proofs.branch` through a temporary worktree, so the user's branch and working tree never change:

```sh
b=forge-proofs; d=<YYYY-MM-DD>-<slug>; tmp=$(mktemp -d)
git fetch origin "$b"                        # missing? run /forge-the-forge (it creates the branch)
git worktree add --detach "$tmp" "origin/$b"
mkdir -p "$tmp/$d" && cp -R <package>/. "$tmp/$d/"
git -C "$tmp" add "$d" && git -C "$tmp" commit -m "proof: $d"
git -C "$tmp" push origin "HEAD:refs/heads/$b"
git worktree remove "$tmp"
```

Never force-push the proofs branch. If the push is rejected, fetch, re-add the worktree on the new tip and repeat.

Then build the **Proof Mark section** for the PR body, with links into the proofs branch (on GitHub: `https://github.com/<owner>/<repo>/blob/<branch>/<folder>/<file>`):

```markdown
## Proof Mark

**<verdict>** · <temperature> · <kind> — <intent>
<two or three lines: what ran against what, and what it showed>

Full mark: [proof.md](https://github.com/<owner>/<repo>/blob/forge-proofs/<folder>/proof.md)

![<what it shows>](https://github.com/<owner>/<repo>/blob/forge-proofs/<folder>/<img>?raw=true)
```

If a PR is open for the current branch (`gh pr view`), append the section to its body and add the label `temp:<temperature>` (`gh pr edit --body-file … --add-label temp:<temperature>`). If not, print the section and the label for whoever opens the PR.

**No remote:** do not publish; put the full `proof.md` in your final answer instead.

A `fail` Mark is still written and shown, never hidden. Publish it only if the human asks; the work is not done.

## Report

End with exactly:

```
Proof Mark: <verdict> · <temperature> · <kind>
Package: <folder>/proof.md (+ <n> captures)
Published: <branch>@<short sha> | not published (<why>)
PR: section added + temp:<temperature> | section printed below | no PR
Gaps: <one line or none>
```
