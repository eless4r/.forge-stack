---
name: forge-the-forge
description: "Configures the forge for one repository: proposes the deterministic gate commands, asks how to capture evidence and where the user's second brain lives, writes .forge/forge.md, installs the pre-push hook that keeps assay/* branches local, and creates the forge-proofs branch and temp:* labels on GitHub. Use when setting up a repository for the forge-stack skills, or re-running to change that setup / configurar a forja, forjar a forja, preparar o repositório para a forja."
license: MIT
disable-model-invocation: true
metadata:
  forged_from:
    - repo: mattpocock/skills
      path: skills/in-progress/software-factory/SKILL.md
      commit: 7dd7987c1ed67ba8703b93955830fc755546ec21
---

# forge-the-forge

Set up the forge once per repository. The result is `.forge/forge.md`, read by `hammer`, `proof` and `assay`, plus a local git hook and, on GitHub, a proofs branch and three labels.

Detection only **proposes**; the human confirms every value (`graycode/deterministic-gates-first`: a gate nobody confirmed is a guess). Reply in the user's language. Ask questions in small batches, each with your proposal as the default, so a plain "ok" accepts it. Never answer your own questions, and stop when there is no human present.

## 0. Read what is already there

Run from the repository root (`git rev-parse --show-toplevel`). If `.forge/forge.md` exists, show its current values first and use them as the defaults below. Re-running changes only what the human confirms; everything else stays byte-for-byte.

## 1. Gate commands

Look for the project's own commands before inventing any. Prefer, in order: a script the project already defines (`package.json` scripts, `Makefile` targets, `justfile`, `tox.ini`/`noxfile.py`, `pyproject.toml` tool sections), then the stack default:

| Found | test | lint | typecheck | static |
|---|---|---|---|---|
| `package.json` | `npm test` (or the `pnpm`/`yarn`/`bun` the lockfile says) | `lint` script, or `npx eslint .` if eslint is configured | `typecheck` script, or `npx tsc --noEmit` if `tsconfig.json` | null |
| `pyproject.toml` / `setup.cfg` | `pytest` | `ruff check .` if ruff is configured | `mypy .` if mypy is configured | null |
| `pom.xml` | `mvn -q test` | null | null (the compiler is in `test`) | `mvn -q verify` if a static plugin (spotbugs, pmd, checkstyle) is configured |
| `build.gradle(.kts)` | `./gradlew test` | null | null | `./gradlew check` if it adds static plugins |
| `go.mod` | `go test ./...` | `golangci-lint run` if configured | null (the compiler is in `test`) | `go vet ./...` |
| `Cargo.toml` | `cargo test` | `cargo clippy -- -D warnings` | null | null |

`static` means analysis beyond lint (security scanners, dead-code finders, architecture checks). Use `null` for any gate the project does not have; never add a tool the project does not already use.

Show the four proposals with where each came from. After the human confirms, run each non-null command once and report its exit code. A failing gate is not yours to fix here: ask whether to keep it, change it, or set it to `null`.

## 2. Evidence

Ask how a change in this project is shown working, proposing from what you see: `playwright` (web UI with Playwright installed), `curl` (HTTP API), `cli` (command output), `log` (anything else). Record the answer as one short phrase in `evidence.capture`; the `proof` skill follows it.

## 3. Second brain

Detect where the user keeps what they learn, then confirm:

- **gbrain**: tools from an MCP server named `gbrain` are available to you.
- **obsidian**: an Obsidian MCP server or skill is available, or the user points to a vault (a folder with `.obsidian/`).
- **none**: neither. `assay` will then file its learning as an issue in this repository.

Ask how to save one learning there and record it in `brain.how` as one line an agent can follow (e.g. `put_page in notes/ with the repo name in the title`, `new note in <vault>/Forge/`). Never record credentials.

## 4. Temperature overrides

Ask once: "Anything in this project that is always riskier than it looks?" (e.g. `touches billing/ -> temper`). Each answer is one string in `temperature.overrides`. Overrides only raise heat; refuse one that would lower it. Default: `[]`.

## 5. Automations the repository already has

Only if the repository already runs automations: CI workflows (`.github/workflows/`, `.gitlab-ci.yml`, `Jenkinsfile`, `.circleci/`), dependency bots (`dependabot.yml`, `renovate.json`), commit hooks (`.husky/`, `.pre-commit-config.yaml`, `lefthook.yml`), or agents and bots wired to the repo. For each one, answer with the human:

1. What triggers it?
2. What does it do, and what does it read and write?
3. What does it trigger next?
4. Where does a human re-enter?
5. What stops two runs doing the same work?

Write the answers under `## Automations` in the body of `.forge/forge.md`. Skip this step entirely when there are none. Do not survey or recommend products (ticket trackers, runners, observability); that is out of scope.

## 6. Write `.forge/forge.md`

Show the full file and write it after the human's "ok". Never write the file without the human's response. Strings in double quotes, `null` unquoted:

```markdown
---
forge_version: 0.1
commands:
  test: "<cmd>"
  lint: "<cmd>" | null
  typecheck: "<cmd>" | null
  static: "<cmd>" | null
evidence:
  capture: "<playwright | curl | cli | log | ...>"
proofs:
  branch: forge-proofs
brain:
  kind: gbrain | obsidian | none
  how: "<one line>"
temperature:
  overrides: []
---

# Forge configuration

Written by /forge-the-forge. Edit by re-running it.

## Automations

### <name> (`<path>`)
1. Trigger: ...
2. Does / reads / writes: ...
3. Triggers next: ...
4. Human re-enters: ...
5. Stops duplicate work: ...
```

Leave out `## Automations` when step 5 was skipped. Do not commit; tell the human to commit `.forge/forge.md`.

## 7. Assay hook

Install [assets/pre-push](assets/pre-push) so `git push` refuses any `assay/*` branch. Find the hooks folder with `git rev-parse --git-path hooks` (it honours `core.hooksPath`). Then:

- No `pre-push` there: copy the asset to `<hooks>/pre-push` and `chmod +x` it.
- A `pre-push` containing `forge-stack assay guard`: already installed; replace it only if it differs from the asset.
- Any other `pre-push`: never overwrite it. Show it and ask: **chain** (move it to `<hooks>/pre-push.forge-chained`, keep it executable, install the asset; the asset calls it on every push) or **skip** (install nothing, warn that `assay/*` branches can be pushed).

Verify on a scratch branch, then delete it:

```sh
git branch assay/forge-check && git push --dry-run origin assay/forge-check; echo "exit=$?"; git branch -d assay/forge-check
```

Expect `forge: refusing to push an assay/* branch` and a non-zero exit. Without a remote, say the check was skipped. Tell the human the hook lives in the local clone: every fresh clone needs `/forge-the-forge` once more (it will only reinstall the hook).

## 8. GitHub: proofs branch and labels

Only if `origin` is a GitHub URL and `gh auth status` succeeds; otherwise say which one is missing and skip. List what is missing among the items below and create it after one "ok":

- **Branch `forge-proofs`** (orphan, holds the Proof Marks). Check with `git ls-remote --exit-code --heads origin forge-proofs`. Create it without touching the working tree:

  ```sh
  blob=$(printf '# Proof Marks\n\nOne folder per piece: <YYYY-MM-DD>-<slug>/proof.md plus captures.\n' | git hash-object -w --stdin)
  tree=$(printf '100644 blob %s\tREADME.md\n' "$blob" | git mktree)
  commit=$(git commit-tree "$tree" -m "chore: start forge-proofs")
  git push origin "$commit:refs/heads/forge-proofs"
  ```

- **Labels** `temp:ember`, `temp:forge`, `temp:temper`. Check with `gh label list --search temp: --json name`. Create the missing ones:

  ```sh
  gh label create temp:ember  --color FBCA04 --description "Ember: low risk, minimal proof"
  gh label create temp:forge  --color F97316 --description "Forge: acceptance tests + proof"
  gh label create temp:temper --color B60205 --description "Temper: human approval + end-to-end proof"
  ```

## Report

End with one line per step: what was found, what changed, what was skipped and why. Example:

```
Gates: test "npm test" (exit 0), lint "npx eslint ." (exit 0), typecheck null, static null
Evidence: cli
Brain: gbrain (put_page in notes/)
Overrides: none
Automations: 1 (.github/workflows/ci.yml)
.forge/forge.md: written (commit it)
Hook: installed at .git/hooks/pre-push, push of assay/forge-check refused
GitHub: forge-proofs created, labels temp:ember/forge/temper created
```
