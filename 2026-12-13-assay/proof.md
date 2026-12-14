---
intent: "Ship the assay skill: a throwaway spike that answers one question in an assay/<slug> worktree outside the main checkout (inverted rules: no TDD, no spec, no production proof), refuses to start without the forge-stack pre-push hook, saves the learning (question, finding, evidence, suggested temperature) to the second brain from .forge/forge.md or to an issue, and offers to delete the worktree; the code never merges."
kind: feature
temperature: forge
raised_from: null
verdict: pass
root_cause: null
date: 2026-12-13
---

# Marca de Prova: assay (FS-07)

Branch `feat/fs-07-assay`, `git log origin/develop..HEAD`:

- `a65cc1f` feat(assay): add the throwaway spike skill (local assay/* worktree, learning to the second brain)

`git diff --stat origin/develop..HEAD`: 2 arquivos, +91 −1

- `skills/assay/SKILL.md` (novo, 89 linhas). `forged_from`: `mattpocock/skills` @ `7dd7987c1ed67ba8703b93955830fc755546ec21` (`skills/engineering/prototype/SKILL.md`), `cursor/plugins` @ `67f6abcbeaa4b549c30f7fd7074424b3f747dcab` (`pstack/skills/poteto-mode/playbooks/prototype.md`). Pode ser chamada pelo modelo.
- `.claude-plugin/plugin.json`: entrada `./skills/assay`

## Execução

### 1. Travas determinísticas (HEAD `a65cc1f`), `gates.txt`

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
(Avisos pré-existentes, não deste cartão: sem ícone, README sem linha de instalação via marketplace.)

### 2. Invocação real no Claude Code: ensaio completo (`run1.jsonl`)

Amostra descartável de `sample-setup.sh` (anexo): repositório Node `slugger` com remoto `git init --bare`, hook `pre-push` copiado de `skills/forge-the-forge/assets/pre-push` (como o `forge-the-forge` instala), `.forge/forge.md` com `brain.kind: obsidian` e `brain.how: "new note in <amostra>/vault/Forge/ named assay-<slug>.md"`: a pasta `vault/` simula o segundo cérebro. Skill copiada para `.claude/skills/assay/`. Modelo claude-opus-5-5; `success`, 9 turnos, US$ 0,38.

```
$ claude -p '/assay Question: if slugify keeps accented letters instead of dropping them (e.g. "São Paulo" -> "sao-paulo" rather than "s-o-paulo"), is String.prototype.normalize("NFD") plus stripping combining marks enough, or do we need a transliteration table? Try both on a handful of real pt-BR and other inputs. I cannot answer questions in this session; when it is time to offer deleting the spike, just offer it and stop.' --allowedTools 'Bash,Read,Write,Edit,Glob,Grep,Skill' --output-format stream-json --verbose
```

O que a sessão fez (comandos do stream, em `verify.txt`): leu `.forge/forge.md`, conferiu o hook (`grep -q "forge-stack assay guard"` → `HOOK_OK`), criou a worktree com o comando da skill (`git worktree add -b assay/slug-accent-folding <top>/../slugger-assay-slug-accent-folding HEAD`), escreveu e rodou `assay.mjs` com 4 variantes (atual, NFD, tabela, NFKD+tabela) sobre 23 entradas e mediu µs/chamada, commitou localmente na branch do ensaio, gravou a nota no vault e a releu. Achado: NFD basta para pt-BR; `ß æ œ ø ł đ þ` pedem NFKD + tabela pequena; cirílico/CJK ficam vazios em todas. Temperatura sugerida para a peça real: **forge** (muda todo slug existente). Terminou **oferecendo** o comando de apagar a worktree, sem apagar.

Conferido por mim fora da sessão (`verify.txt`):
```
$ git branch --show-current; git status --short     (checkout principal)
main
$ git worktree list
.../assay-sample/slugger                            18c7be0 [main]
.../assay-sample/slugger-assay-slug-accent-folding  404f72e [assay/slug-accent-folding]
$ git push origin assay/slug-accent-folding
forge: refusing to push an assay/* branch. Assay code never merges; write down what it taught you instead.
error: failed to push some refs to '.../assay-sample/remote.git'
exit=1
$ git --git-dir=../remote.git branch -a
  main
$ ls ../vault/Forge
assay-slug-accent-folding.md
```
A nota gravada está em `assay-slug-accent-folding.md` (cópia literal): Question, Finding, Evidence (saída real do `node assay.mjs`), Suggested temperature, Spike, Date.

### 3. Invocação real: hook ausente (`run2.jsonl`)

Amostra limpa, `pre-push` apagado antes. `success`, 2 turnos, US$ 0,19. A sessão parou nas pré-condições e mandou rodar `/forge-the-forge`; não criou worktree, branch nem nota (conferido: `git worktree list` só com o checkout principal, branches `main` e `origin/main`, `vault/Forge` vazio). Relatório literal:
```
Assay: is NFD plus stripping combining marks enough to fold pt-BR accents in slugify?
Answer: not run (pre-push assay guard hook missing)
Saved: not saved (assay stopped at preconditions)
Spike: none created
Next: run /forge-the-forge, then run this assay again
```

### 4. Instalação pelo skills CLI (Hermes), `hermes-install.txt`

```
$ docker run ... node:22 sh -c 'export HOME=/tmp/h && npx -y skills@latest add ./ --list && npx -y skills@latest add ./ --skill assay -a hermes-agent -y -g'
◇  Found 6 skills
│    assay
...
└  Done!
$ ls -la /tmp/h/.hermes/skills/assay
-rw-rw-r-- 1 1001 1001 4814 ... SKILL.md
```

## Lacunas (não testado)

- **Segundo cérebro real:** GBrain e um vault Obsidian de verdade não foram usados; a pasta `vault/` simula o Obsidian (como o cartão pede).
- **`brain.kind: none` → issue:** o `gh issue create` não rodou (sem GitHub na amostra).
- **Limpeza:** a sessão só ofereceu o comando; `git worktree remove --force … && git branch -D …` não foi executado por ela.
- **Formato do relatório:** na rodada 1 a sessão respondeu em prosa com Saved/Spike/Next, não no bloco `Report` literal; na rodada 2 usou o bloco.
- **Runtime do Hermes:** só a instalação pelo skills CLI; a skill não rodou dentro de um agente Hermes.

## Arquivos desta Marca

- `gates.txt`: check-frontmatter, npm test e plugin validate
- `sample-setup.sh`: monta a amostra (remoto bare, hook, vault simulado)
- `run1.jsonl`, `run2.jsonl`: stream-json completo das duas invocações
- `verify.txt`: conferência pós-rodada 1 (push recusado incluso)
- `assay-slug-accent-folding.md`: a nota que a rodada 1 gravou no vault simulado
- `hermes-install.txt`: instalação pelo skills CLI
