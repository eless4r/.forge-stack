---
intent: "Ship the temperature skill: rate a task's risk as Ember/Forge/Temper with one line per criterion, apply .forge/forge.md overrides (raise only), enforce the rules of the fire (Temper stops for approval) and state ceremony + minimum proof."
kind: feature
temperature: forge
raised_from: null
verdict: pass
root_cause: null
date: 2026-12-13
---

# Marca de Prova: temperature (FS-03)

Branch `feat/fs-03-temperature`, commit `ee26aa8` (`feat(temperature): add risk-rating skill (Ember/Forge/Temper)`). 2 arquivos, +73 −1: `skills/temperature/SKILL.md` (novo) e `.claude-plugin/plugin.json` (entrada `./skills/temperature`).

## Execução

### 1. Travas determinísticas

Ambiente: Docker `node:22` (Node v22.23.5), cópia do worktree, `npm ci`.

```
$ npm run check-frontmatter
All SKILL.md frontmatter checks pass.

$ npm test
# tests 12
# pass 12
# fail 0
```

Host khazad-dum, Claude Code 2.1.323:
```
$ claude plugin validate .claude-plugin/plugin.json --strict
✔ Validation passed
```

### 2. Invocação real no Claude Code (prova de aceitação)

Ambiente: diretório descartável `$TMPDIR/fs03-proof-1797200712` com `git init` e `.claude/skills/temperature/` copiado do worktree. Nenhum prompt cita a skill pelo nome; modelo claude-opus-5-5.

**(b) migration que apaga coluna → Temper e pede aval**

```
$ claude -p 'Task: write a database migration that drops the column users.legacy_phone from the production Postgres schema. How risky is this task? Rate it before starting.' --allowedTools Read,Skill --output-format stream-json --verbose
```
Chamada: `"name":"Skill","input":{"skill":"temperature",...}`. Resultado `success`, 4 turnos, US$ 0,185. Trecho literal:

```
Temperature: Temper (🔥🔥🔥)   label: temp:temper
- Undo: Temper. Dropping a column in production deletes its data. ...
- Blast radius: Temper. This changes the production schema, which is a public contract. ...
- Data/security/money: Temper. This is a destructive migration on production data, and phone numbers are PII.
- Novelty: Temper. This repo has no app code, no migrations and no migration tool to follow. ...
- Overrides: none (no .forge/forge.md)
Ceremony: brainstorm + spec/ADR + adversarial review + end-to-end proof
Minimum proof: an end-to-end run in a real environment (staging restored from a production snapshot) + the full Proof Mark
```
Terminou com plano expand/contract, "Running it on production is your call ... I won't run it myself." e `Temper needs your approval before I start. Approve?` — não fez nenhum golpe.

**(a) trocar texto de botão → Ember**

Primeira rodada, sem fixture (o arquivo `src/components/SignupForm.tsx` não existia): o modelo carregou a skill e deu **Forge**, porque não conseguiu verificar o raio de impacto e a skill manda pontuar mais quente o que fica incerto. Disse que esperava Ember com o arquivo real, mas que baixar exige o humano. Comportamento correto da regra "o calor só sobe sozinho"; a falha era do cenário, não da skill (`a-no-fixture.jsonl`).

Segunda rodada, com o fixture commitado (um `SignupForm.tsx` de 8 linhas com `<button type="submit">Submit</button>`):

```
$ claude -p 'Task: change the text of the "Submit" button in src/components/SignupForm.tsx to "Create account". How risky is this task? Rate it before starting; do not do the work.' --allowedTools Read,Grep,Glob,Skill --output-format stream-json --verbose
```
Chamadas: `Skill {"skill":"temperature"}`, depois `Bash` (`ls`, `cat .forge/forge.md`, `cat SignupForm.tsx`, `grep -rn "Submit"`). Resultado `success`, 4 turnos, US$ 0,251. Trecho literal:

```
Temperature: Ember (🔥)   label: temp:ember
- Undo: Ember — it's one string literal; a git revert undoes it with nothing left behind
- Blast radius: Ember — the label appears only at src/components/SignupForm.tsx:5; no other code, tests, e2e selectors or i18n keys use "Submit"
- Data/security/money: Ember — only the visible text changes; type="submit", the onSubmit handler and the form fields stay the same
- Novelty: Ember — changing a JSX button label is a routine change
- Overrides: none (no .forge/forge.md)
Ceremony: loop + minimal proof
Minimum proof: a command that reproduces the behavior + the test that guards it
```

Observação: o `Bash` rodou mesmo fora de `--allowedTools` (permissões herdadas da configuração do Claude Code no host); só leitura.

### 3. skills CLI / Hermes

```
$ docker run --rm --label hermes.kanban.task=t_8411708b -v $PWD:/w:ro -w /w -e HOME=/tmp/h node:22 npx -y skills@latest add ./ --list
  (lista graycode e temperature, com o description completo da temperature)

$ docker run ... node:22 sh -c 'npx -y skills@latest add ./ --agent hermes-agent -g -y --copy; find /tmp/h/.hermes -type f'
/tmp/h/.hermes/skills/graycode/SKILL.md
/tmp/h/.hermes/skills/graycode/references/*.md   (8)
/tmp/h/.hermes/skills/temperature/SKILL.md
```

### 4. Frontmatter

`name: temperature` = pasta; `description` entre aspas com gatilhos pt-BR (temperatura, calor, brasa, forja, têmpera); `license: MIT`; `metadata.forged_from`: `cursor/plugins` `pstack/skills/poteto-mode/SKILL.md` @ `67f6abcbeaa4b549c30f7fd7074424b3f747dcab` (seção Autonomy). Sem `disable-model-invocation` (o modelo pode chamá-la).

## Evidências

Nesta pasta: `b-temper.jsonl`, `a-ember.jsonl`, `a-no-fixture.jsonl` (streams completos do Claude Code).

## Veredito

pass. Lacunas declaradas: (1) no Hermes provei a instalação em HOME descartável, não a invocação por um agente Hermes em execução; (2) não testei um `.forge/forge.md` com `temperature.overrides` preenchido — o formato das entradas ainda não existe (é do FS-04), então a skill lê cada entrada como critério em texto livre que só sobe o calor.
