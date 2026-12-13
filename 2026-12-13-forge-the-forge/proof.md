---
intent: "Ship the forge-the-forge skill: per-repository setup that proposes gate commands for human confirmation, records evidence capture and second brain, writes .forge/forge.md, installs a pre-push hook refusing assay/* (chaining any existing hook), creates forge-proofs and temp:* labels on GitHub, and answers Matt's 5 questions only for automations the repo already has. Idempotent."
kind: feature
temperature: forge
raised_from: null
verdict: pass
root_cause: null
date: 2026-12-13
---

# Marca de Prova: forge-the-forge (FS-04)

Branch `feat/fs-04-forge-the-forge`, commit `24714a9` (`feat(forge-the-forge): add per-repo forge setup skill and assay pre-push guard`). 5 arquivos, +234 −2:

- `skills/forge-the-forge/SKILL.md` (novo, 159 linhas; `disable-model-invocation: true`; forjado de `mattpocock/skills` `skills/in-progress/software-factory/SKILL.md` @ `7dd7987c1ed67ba8703b93955830fc755546ec21`)
- `skills/forge-the-forge/assets/pre-push` (novo, modo 100755): o hook do Ensaio
- `scripts/pre-push-hook.test.mjs` (novo): 4 testes do hook (trava determinística, `graycode/deterministic-gates-first`)
- `package.json`: `npm test` passa a rodar também o teste do hook
- `.claude-plugin/plugin.json`: entrada `./skills/forge-the-forge`

## Execução

### 1. Travas determinísticas

Ambiente: Docker `node:22` (Node v22.23.5, git 2.39.5), cópia do worktree sem `.git`/`node_modules`, `npm ci`.

```
$ npm run check-frontmatter
All SKILL.md frontmatter checks pass.

$ npm test
ok 2 - forge-the-forge pre-push hook   (4 subtestes: refuses assay/*, refuses HEAD:refs/heads/assay/y,
                                         lets other branches through + chained hook gets the same stdin,
                                         propagates a failing chained hook)
# tests 16
# suites 2
# pass 16
# fail 0
```

Host khazad-dum, Claude Code 2.1.323:
```
$ claude plugin validate .claude-plugin/plugin.json --strict
✔ Validation passed
```
(Só o aviso ICON_MISSING, que já existia e não altera o veredito.)

Verificado à parte no host (git 2.34.1): `git rev-parse --git-path hooks` devolve `.husky` com `core.hooksPath=.husky` e `.git/hooks` sem ele; `git push --dry-run` executa o `pre-push` (saída `forge: refusing to push an assay/* branch ...`, `exit=1`).

### 2. Invocação real no Claude Code (prova de aceitação)

Repositório de exemplo descartável `$TMPDIR/fs04-proof-1797202588/sample`: projeto Node com `package.json` (`"test": "node --test"`, `"lint": "eslint ."`, eslint 9 instalado), `sum.js` + `sum.test.js`, `.github/workflows/ci.yml` (automação existente), `git init` e `origin` = repositório bare local `../origin.git` (não GitHub). Skill copiada para `.claude/skills/forge-the-forge/`. Modelo claude-opus-5-5. Como `-p` não permite diálogo, o prompt pré-aprova as propostas.

**Rodada 1: configuração inicial**

```
$ claude -p '/forge-the-forge I cannot answer questions in this session, so I pre-approve every proposal you make: accept the detected commands, pick the evidence and second brain you detect (use none if nothing is available), no temperature overrides, answer the 5 questions for any automation yourself from the files, write the file, chain any existing hook. Do not commit.' --allowedTools 'Bash,Read,Write,Edit,Glob,Grep,Skill' --output-format stream-json --verbose
```
Resultado `success`, 6 turnos, US$ 0,292. A skill leu o repo, rodou `npm test` e `npm run lint` uma vez (ambos exit 0), escreveu `.forge/forge.md`, copiou o asset para `.git/hooks/pre-push` e fez a verificação com `assay/forge-check`. Relatório final literal:

```
Gates: test "npm test" (exit 0), lint "npm run lint" (exit 0), typecheck null, static null
Evidence: cli
Brain: none (assay files each learning as an issue in this repo)
Overrides: none
Automations: 1 (.github/workflows/ci.yml)
.forge/forge.md: written (commit it)
Hook: installed at .git/hooks/pre-push, push of assay/forge-check refused (exit 1)
GitHub: skipped (origin is not a GitHub URL, and gh is not logged in)
```

`.forge/forge.md` gerado (cópia em `generated-forge.md`):

```markdown
---
forge_version: 0.1
commands:
  test: "npm test"
  lint: "npm run lint"
  typecheck: null
  static: null
evidence:
  capture: "cli"
proofs:
  branch: forge-proofs
brain:
  kind: none
  how: "open an issue in this repository titled 'Learning: <topic>' with what was learned"
temperature:
  overrides: []
---

# Forge configuration

Written by /forge-the-forge. Edit by re-running it.

## Automations

### CI (`.github/workflows/ci.yml`)
1. Trigger: every `pull_request` event (opened, synchronize, reopened) on GitHub Actions.
2. Does / reads / writes: on `ubuntu-latest`, checks out the PR, runs `npm ci && npm test`; reads `package.json`, `package-lock.json` and the sources; writes nothing back except the check status on the PR.
3. Triggers next: nothing; no further jobs, deployments or workflows depend on it.
4. Human re-enters: the PR author or a reviewer reads the check result on the PR and decides whether to fix or merge.
5. Stops duplicate work: nothing in the workflow (no `concurrency` group); each push to a PR starts a new run and earlier runs are not cancelled.
```

Nota: a sessão tinha o conector Notion; a skill o recusou como segundo cérebro (só gbrain/obsidian/none) e gravou `none`, como a spec pede.

**O hook recusando `git push origin assay/x`** (push real, não dry-run, logo após a rodada 1):

```
$ git branch assay/x && git push origin assay/x; echo "exit=$?"
forge: refusing to push an assay/* branch. Assay code never merges; write down what it taught you instead.
error: failed to push some refs to '../origin.git'
exit=1
$ git ls-remote --heads origin
(vazio)
```

**Rodada 2: idempotência + hook existente encadeado**

Antes: `sha256sum .forge/forge.md` = `2c4134df029ab45058d37ec3523b0cfd2f89d15a13f6d7ec5432170cfb5d4dca`; `.git/hooks/pre-push` substituído por um hook alheio (`echo "legacy pre-push ran" >&2; exit 0`).

```
$ claude -p '/forge-the-forge Re-run. I cannot answer questions in this session: keep every current value in .forge/forge.md as it is, and if you find a pre-push hook that is not yours, my answer is chain. Do not commit.' --allowedTools 'Bash,Read,Write,Edit,Glob,Grep,Skill' --output-format stream-json --verbose
```
Resultado `success`, 4 turnos, US$ 0,237. Trecho do relatório:
```
.forge/forge.md: unchanged, nothing to commit
Hook: your old pre-push moved to .git/hooks/pre-push.forge-chained, guard installed at .git/hooks/pre-push; push of assay/forge-check refused (exit 1)
GitHub: skipped, origin is the local path ../origin.git, not a GitHub URL
```
Depois:
```
$ sha256sum .forge/forge.md
2c4134df029ab45058d37ec3523b0cfd2f89d15a13f6d7ec5432170cfb5d4dca  .forge/forge.md     (idêntico)
$ cat .git/hooks/pre-push.forge-chained
#!/bin/sh
echo "legacy pre-push ran" >&2
exit 0
$ git branch feat/ok; git push origin feat/ok; echo "exit=$?"
legacy pre-push ran
 * [new branch]      feat/ok -> feat/ok
exit=0
$ git push origin assay/x; echo "exit=$?"
forge: refusing to push an assay/* branch. ...
exit=1
```

### 3. Branch órfã `forge-proofs` (comandos do passo 8, contra o bare local)

```
$ git ls-remote --exit-code --heads origin forge-proofs; echo "before=$?"
before=2
$ blob=...; tree=...; commit=$(git commit-tree "$tree" -m "chore: start forge-proofs"); git push origin "$commit:refs/heads/forge-proofs"
 * [new branch]      e614823022a107400717d766de80a06ebec59a83 -> forge-proofs
$ git --git-dir=../origin.git log --format='%h %s parents=[%p]' forge-proofs
e614823 chore: start forge-proofs parents=[]
$ git --git-dir=../origin.git ls-tree forge-proofs
100644 blob 24ecad2e...	README.md
$ git status --short
?? .forge/          (árvore de trabalho intocada)
```

### 4. Instalação pelo skills CLI (Hermes)

```
$ docker run --rm -v <wt>:/w:ro -w /w -e HOME=/tmp/h node:22 npx -y skills@latest add ./ --list
  forge-the-forge / graycode / temperature   (as três listadas com description)
$ ... npx -y skills@latest add /src --skill forge-the-forge -a hermes-agent -y -g
  ✓ forge-the-forge (copied) → ~/.hermes/skills/forge-the-forge
  -rwxrwxr-x .../forge-the-forge/assets/pre-push     (bit de execução preservado)
  -rw-rw-r-- .../forge-the-forge/SKILL.md
```
(`-a hermes` é rejeitado; o nome do agente no CLI é `hermes-agent`.)

## Lacunas (não testado)

- **Labels `temp:*` e `forge-proofs` no GitHub real:** `gh` não está autenticado neste host e não criei repositório de teste; os comandos `gh label create` não rodaram. A branch órfã foi provada só contra remoto bare local.
- **Invocação no runtime do Hermes:** só a instalação pelo skills CLI; não rodei a skill dentro de um agente Hermes.
- **Diálogo real com humano:** as duas rodadas usaram `-p` com respostas pré-aprovadas; o fluxo de perguntas em lotes não foi exercitado interativamente.
- **Detecção de gbrain/obsidian:** a sessão não tinha nenhum dos dois, então só o ramo `none` foi exercitado.

## Arquivos desta Marca

- `run1.jsonl`, `run2.jsonl`: stream-json completo das duas invocações
- `generated-forge.md`: o `.forge/forge.md` gerado pela rodada 1
