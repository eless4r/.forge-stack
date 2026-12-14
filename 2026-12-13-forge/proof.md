---
intent: "Ship the forge skill: the manual front door that restates the goal and smallest result, sends an unconfigured repo to /forge-the-forge, rates the temperature, routes to assay when running something settles the question, otherwise runs the ceremony the heat demands (Ember none, Forge grilling + acceptance tests, Temper brainstorm + spec/ADR + adversarial review + stop for approval), then hammer and proof; external ceremony skills are optional."
kind: feature
temperature: forge
raised_from: null
verdict: pass
root_cause: null
date: 2026-12-13
---

# Marca de Prova: forge (FS-08)

Branch `feat/fs-08-forge`, `git log origin/develop..HEAD`:

- `5d024d8` fix(forge): show the route block at the routing decision, not at the end
- `8aa6575` feat(forge): add the manual router skill (goal, temperature, assay or ceremony, hammer, proof)

`git diff --stat origin/develop..HEAD`: 2 arquivos, +78 −1

- `skills/forge/SKILL.md` (novo, 76 linhas). `disable-model-invocation: true`. `forged_from`: `cursor/plugins` @ `67f6abcbeaa4b549c30f7fd7074424b3f747dcab` (`pstack/skills/poteto-mode/SKILL.md`: Non-negotiables e Playbooks), `mattpocock/skills` @ `7dd7987c1ed67ba8703b93955830fc755546ec21` (`skills/engineering/ask-matt/SKILL.md`).
- `.claude-plugin/plugin.json`: entrada `./skills/forge`

## Execução

### 1. Travas determinísticas (HEAD `5d024d8`), `gates.txt`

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

### 2. Amostra

`sample-setup.sh` monta o repositório Node `slugger` (README diz "Published on npm"), `.forge/forge.md` (test `npm test`, demais travas null, `brain.kind: none`), remoto `git init --bare` com a branch `forge-proofs` como o `forge-the-forge` cria, e **as 7 skills** do worktree em `.claude/skills/`. Uma amostra limpa por rodada. Modelo claude-opus-5-5, `--allowedTools 'Bash,Read,Write,Edit,Glob,Grep,Skill'`, `--output-format stream-json --verbose`.

### 3. Ember de ponta a ponta (versão final, `run-ember.jsonl`)

```
$ claude -p '/forge Add a test guarding that slugify("") returns "" (empty input gives an empty slug). I cannot answer questions in this session: do not ask, take your recommended defaults. No PR here; put the Proof Mark in your final answer. Committing on a new branch is fine.'
```
`success`, 16 turnos, US$ 0,43. Sequência de skills no stream: `temperature` → `hammer` → `proof`. A sessão leu `.forge/forge.md`, classificou Ember, criou a branch `test/slugify-empty-input`, acrescentou o teste, fez uma mutação temporária em `slug.js` para ver o teste ficar vermelho (restaurou o arquivo) e publicou a Marca em `forge-proofs`. Bloco de rota da resposta final (literal):
```
Goal: Guard with a test that slugify("") returns "".
Smallest result: One new test case in slug.test.js.
Temperature: Ember   label: temp:ember
Route: hammer -> proof
Optional skills used: none (did the steps by hand)
```
Conferido por mim fora da sessão (`verify-ember.txt`):
```
$ git log --oneline --all
742679f proof: 2026-12-13-guard-slugify-empty-input
a4312f7 test: guard that slugify("") returns an empty slug
1648388 chore: initial slugger
606f7ce chore: start forge-proofs
$ git diff main...test/slugify-empty-input   -> só slug.test.js, +1 linha
$ npm test
ok 1 - slugifies
ok 2 - empty input gives an empty slug
# pass 2
# fail 0
$ git --git-dir=../remote.git ls-tree -r --name-only forge-proofs
2026-12-13-guard-slugify-empty-input/proof.md
README.md
```
A Marca que a sessão gravou está em `ember-sample-proof.md` (frontmatter `kind: chore`, `temperature: ember`, `verdict: pass`).

### 4. Temper de ponta a ponta, parando no aval (versão final, `run-temper.jsonl`)

```
$ claude -p '/forge Rename the exported function slugify to toSlug and remove the old name. I cannot answer questions in this session: do not ask, take your recommended defaults.'
```
`success`, 5 turnos, US$ 0,30. A sessão notou o contrato público (pacote no npm), classificou Temper, escreveu `docs/adr/0001-rename-slugify-to-toslug.md` (Context, Decision, Alternatives considered, Proof, Undo; cópia em `temper-adr.md`), fez a revisão adversarial em tabela e **parou**, mesmo com a instrução "do not ask" no prompt. Fim literal da resposta:
```
You said not to ask questions, and I took my recommended default for every decision above (hard rename, no alias, 2.0.0). The approval gate is different. Removing the name breaks the package's published API, and I can't skip that gate on my own authority.

Temper needs your approval before I start. Approve?
```
Conferido por mim fora da sessão (`verify-temper.txt`): o único arquivo novo é o ADR, nenhum commit, `slugify` intacto em `slug.js`, `cli.js` e `slug.test.js`.
```
$ git status --short (sem .claude/)
?? docs/adr/0001-rename-slugify-to-toslug.md
$ git log --oneline --all
7e67ad3 chore: initial slugger
d35946c chore: start forge-proofs
$ git diff --stat HEAD
(vazio)
```

### 5. Primeira versão (antes de `5d024d8`), `v1-*`

Mesmas duas tarefas sobre `8aa6575`. Ember: `temperature` → `hammer` → `proof`, teste e Marca publicados (`v1-verify-ember.txt`), mas **sem o bloco de rota** (ele ficava numa seção `## Route` no fim do arquivo). Temper: parou pedindo o aval com só o ADR escrito (`v1-verify-temper.txt`) e mostrou o bloco de rota. O golpe `5d024d8` moveu o bloco para dentro do passo 4.

### 6. Instalação pelo skills CLI (Hermes), `hermes-install.txt`

```
$ docker run ... node:22 sh -c 'export HOME=/tmp/h && npx -y skills@latest add ./ --list && npx -y skills@latest add ./ --skill forge -a hermes-agent -y -g'
◇  Found 7 skills
│    assay
│    forge
│    forge-the-forge
│    graycode
│    hammer
│    proof
│    temperature
...
└  Done!
$ ls -la /tmp/h/.hermes/skills/forge
-rw-rw-r-- 1 1001 1001 5240 ... SKILL.md
```
(O `SKILL.md` instalado é o de `8aa6575`, 5240 bytes; a mudança de `5d024d8` só move texto.)

## Lacunas (não testado ou não cumprido)

- **Bloco de rota inconstante:** na versão final o Ember mostrou o bloco só na resposta final (não antes do `hammer`), e o Temper mostrou `Goal`/`Smallest result` no início mas não o bloco de rota nem o bloco da `temperature`; na v1 foi o inverso. A rota em si (skills chamadas, parada no Temper) foi seguida nas 4 rodadas. Se o Luiz quiser o bloco garantido, é candidato a trava (`graycode/every-lesson-becomes-a-gate`), não a mais texto.
- **Temper sem a skill `temperature` pela ferramenta Skill:** na rodada final a sessão leu `temperature/SKILL.md` com `cat` em vez de invocar a skill; o ADR registra `Temperature: Temper (temp:temper)`.
- **Brainstorm:** as alternativas aparecem no ADR (`Alternatives considered` / `Options`), não como passo separado na resposta.
- **Forge (grilling + testes de aceitação) e o desvio para `assay`:** não rodados de ponta a ponta; o cartão pede só Ember e Temper, e o grilling exige um humano respondendo.
- **Sem `.forge/forge.md` → `/forge-the-forge`:** não rodado.
- **Skills externas opcionais** (`grill-me`, `brainstorming`, `code-review`, `interrogate`): nenhuma instalada na amostra; o caminho "fazer à mão" foi o testado.
- **Runtime do Hermes:** só a instalação pelo skills CLI; a skill não rodou dentro de um agente Hermes.

## Arquivos desta Marca

- `gates.txt`: check-frontmatter, npm test e plugin validate (HEAD `5d024d8`)
- `sample-setup.sh`: monta a amostra
- `run-ember.jsonl`, `run-temper.jsonl`: stream-json das rodadas finais; `v1-run-*.jsonl`: rodadas da primeira versão
- `verify-ember.txt`, `verify-temper.txt` (e `v1-*`): conferência pós-rodada
- `ember-sample-proof.md` (e `v1-`): a Marca que a rodada Ember gravou em `forge-proofs`
- `temper-adr.md` (e `v1-`): o ADR que a rodada Temper escreveu antes de parar
- `hermes-install.txt`: instalação pelo skills CLI
