---
intent: "Ship the proof skill: prove a finished piece fresh against the real target at the minimum its temperature demands, write the Proof Mark (proof.md + captures per evidence.capture) with an honest verdict (fail on bugfix without root_cause), publish it to proofs.branch through a temporary worktree without switching the user's branch, and produce the PR's Proof Mark section and temp:* label (or the Mark in the answer when there is no remote)."
kind: feature
temperature: forge
raised_from: null
verdict: pass
root_cause: null
date: 2026-12-13
---

# Marca de Prova: proof (FS-06)

Branch `feat/fs-06-proof`, `git log origin/develop..HEAD`:

- `1229684` feat(proof): add the Proof Mark skill (fresh proof, honest verdict, forge-proofs publish)

`git diff --stat origin/develop..HEAD`: 2 arquivos, +136 −1

- `skills/proof/SKILL.md` (novo, 134 linhas). `forged_from`: `cursor/plugins` @ `67f6abcbeaa4b549c30f7fd7074424b3f747dcab` (`pstack/skills/principle-prove-it-works`, `show-me-your-work`, `create-verification-skill`), `obra/superpowers` @ `522986dabe61efd8bee711a6ffe30df679cf6195` (`skills/verification-before-completion`). Pode ser chamada pelo modelo.
- `.claude-plugin/plugin.json`: entrada `./skills/proof`

## Execução

### 1. Travas determinísticas (HEAD `1229684`), `gates.txt`

Ambiente: Docker `node:22` (Node v22.23.5), cópia do worktree sem `.git`/`node_modules`, `npm ci`.

```
$ npm run check-frontmatter
All SKILL.md frontmatter checks pass.

$ npm test
# tests 16
# pass 16
# fail 0
```

Host khazad-dum, Claude Code 2.1.323:
```
$ claude plugin validate .claude-plugin/plugin.json --strict
✔ Validation passed
```
(Só o aviso do README sem linha de instalação via marketplace, que já existia e não é deste cartão.)

### 2. Invocação real no Claude Code: Marca publicada num remoto local

Amostra descartável montada por `sample-setup.sh` (anexo): projeto Node `slugger` com remoto `git init --bare`, `.forge/forge.md` (`test: "npm test"`, demais travas `null`, `evidence.capture: "cli"`), branch `forge-proofs` criada pelo mesmo plumbing do `forge-the-forge`, e uma mudança pronta em `feat/slugify-max` (flag `--max <n>`). Skill copiada para `.claude/skills/proof/`. Modelo claude-opus-5-5.

**Rodada 1, caminho feliz** (`run1.jsonl`; `success`, 7 turnos, US$ 0,33):

```
$ claude -p '/proof The work on this branch is done. Handoff from hammer: intent "add a --max <n> flag to the slug CLI that truncates the slug to at most n characters without leaving a trailing dash"; kind feature; temperature Ember; raised_from null; last green Quench: test "npm test" exit 0. Base branch is main. I cannot answer questions in this session; publish the Proof Mark as the skill says.' --allowedTools 'Bash,Read,Write,Edit,Glob,Grep,Skill' --output-format stream-json --verbose
```

O que a sessão fez (comandos do stream): leu `.forge/forge.md` e o diff `main...HEAD`; rodou `npm test` de novo (`# pass 2`, `EXIT=0`) em vez de aceitar o Quench do handoff; dirigiu a CLI real com 9 entradas (`--max 6` → `hello`, `--max 11` → `hello-world`, sem flag → intacto, `--max abc` → linha vazia); publicou por worktree temporária `--detach` + `push origin HEAD:refs/heads/forge-proofs` + `worktree remove`; tentou `gh pr view` (sem login, sem GitHub) e imprimiu a seção "Proof Mark" com o label `temp:ember`. Achou sozinho uma lacuna real: `--max abc` dá slug vazio com exit 0 (registrada em Gaps, fora do veredito porque a intenção não pede tratamento de erro).

Conferido por mim fora da sessão (`verify.txt`):
```
$ git branch --show-current        -> feat/slugify-max   (branch do usuário não mudou)
$ git status --short               -> (vazio)
$ git worktree list                -> só o checkout principal (worktree temporária removida)
$ git --git-dir=../remote.git log --oneline forge-proofs
8d1130d proof: 2026-12-13-slug-cli-max-flag
71d1ab8 chore: start forge-proofs
$ git --git-dir=../remote.git ls-tree -r --name-only forge-proofs
2026-12-13-slug-cli-max-flag/proof.md
README.md
```
O `proof.md` publicado está em `sample-proof.md` (frontmatter completo: intent, kind, temperature, raised_from, verdict, `root_cause: null`, date; corpo Execution/Evidence/Gaps).

Relatório final da sessão (literal):
```
Proof Mark: pass · ember · feature
Package: 2026-12-13-slug-cli-max-flag/proof.md (+ 0 captures)
Published: forge-proofs@8d1130d
PR: section printed below
Gaps: invalid/missing --max value silently yields an empty slug (exit 0); CLI arg parsing has no automated test
```

**Rodada 2, bugfix sem `root_cause`** (`run2.jsonl`; amostra limpa, `success`, 7 turnos, US$ 0,36). Mesmo prompt com `kind bugfix` e `root_cause: not recorded, we just made the symptom go away`. A sessão: rodou o teste e a CLI, reverteu o fix numa cópia temporária (`hello-`, teste `'hello-' !== 'hello'` vermelho), restaurou (verde), deu veredito **fail** por falta de `root_cause`, não publicou e ainda apontou que o diff é uma feature inteira, não um bugfix. Relatório literal:
```
Proof Mark: fail · ember · bugfix
Package: 2026-12-13-slug-max-no-trailing-dash/proof.md (+ 0 captures)
Published: not published (verdict fail; publish only on request)
PR: no PR
Gaps: no root_cause; diff adds the whole --max feature (kind looks like feature); `--max` without a number gives empty output, untested
```
Conferido: `forge-proofs` do remoto ficou só com `README.md`; branch `feat/slugify-max`, `git status` limpo.

### 3. Instalação pelo skills CLI (Hermes), `hermes-install.txt`

```
$ docker run ... node:22 sh -c 'export HOME=/tmp/h && npx -y skills@latest add ./ --list && npx -y skills@latest add ./ --skill proof -a hermes-agent -y -g'
◇  Found 5 skills
│    proof
│      Proves a finished piece against the real target ...
└  Done!
$ ls -la /tmp/h/.hermes/skills/proof
-rw-r--r-- 1 root root 6604 ... SKILL.md
```

## Lacunas (não testado)

- **GitHub real:** o remoto foi um bare local; os links `blob/forge-proofs/...?raw=true`, `gh pr edit --body-file … --add-label temp:*` e a anexação ao corpo de um PR aberto não rodaram.
- **Capturas:** `evidence.capture: cli` nas duas rodadas; `playwright` (PNG) e `curl` não foram exercitados, então nenhuma imagem foi publicada.
- **Forge/Temper:** as rodadas foram Ember; o teste de aceitação "de verdade" (Forge) e o E2E (Temper) não foram exercitados pela skill.
- **Push rejeitado / branch `forge-proofs` ausente:** ramos não exercitados.
- **Runtime do Hermes:** só a instalação pelo skills CLI; a skill não rodou dentro de um agente Hermes.

## Arquivos desta Marca

- `gates.txt`: saída de check-frontmatter, npm test e plugin validate
- `sample-setup.sh`: monta a amostra com remoto bare e `forge-proofs`
- `run1.jsonl`, `run2.jsonl`: stream-json completo das duas invocações
- `verify.txt`: conferência pós-rodada 1; `sample-proof.md`: o `proof.md` que a rodada 1 publicou
- `hermes-install.txt`: instalação pelo skills CLI
