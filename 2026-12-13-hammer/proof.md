---
intent: "Ship the hammer skill: the forge loop of one verifiable strike at a time, each followed by a Quench that runs the gates from .forge/forge.md (typecheck → lint → static → test), refusing to guess commands without that file; a premise stop after two failed strikes sharing one premise; bug fixes at the root cause with root_cause recorded for the Proof Mark; heat that only rises."
kind: feature
temperature: forge
raised_from: null
verdict: pass
root_cause: null
date: 2026-12-13
---

# Marca de Prova: hammer (FS-05)

Branch `feat/fs-05-hammer`, `git log origin/develop..HEAD`:

- `a2e47e7` feat(hammer): add the forge loop skill (strike, quench, premise stop, root cause)
- `bb07c97` fix(hammer): write intent, quench and premise as you go, not only at the end

`git diff --stat origin/develop..HEAD`: 2 arquivos, +87 −1

- `skills/hammer/SKILL.md` (novo, 85 linhas). `forged_from`: `cursor/plugins` @ `67f6abcbeaa4b549c30f7fd7074424b3f747dcab` (`pstack/skills/principle-sequence-verifiable-units`, `principle-attack-the-premise`, `principle-fix-root-causes`, `tdd`), `mattpocock/skills` @ `7dd7987c1ed67ba8703b93955830fc755546ec21` (`skills/engineering/tdd`), `obra/superpowers` @ `522986dabe61efd8bee711a6ffe30df679cf6195` (`skills/test-driven-development`). Pode ser chamada pelo modelo (sem `disable-model-invocation`).
- `.claude-plugin/plugin.json`: entrada `./skills/hammer`

## Execução

### 1. Travas determinísticas (no HEAD `bb07c97`)

Ambiente: Docker `node:22` (Node v22.23.5), cópia do worktree sem `.git`/`node_modules`, `npm ci`.

```
$ npm run check-frontmatter
All SKILL.md frontmatter checks pass.

$ npm test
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
(Só o aviso ICON_MISSING, que já existia.)

### 2. Invocação real no Claude Code: bug plantado

Repositório de exemplo descartável (montado por `sample-setup.sh`, anexo): projeto Node com `cart.js` (`total()`), `config.js` (`loadConfig()`), um teste verde, `show.js` e `.forge/forge.md` com `test: "npm test"` e as outras travas `null`. Skill copiada para `.claude/skills/hammer/`.

**O bug plantado:** `loadConfig()` faz `Number(env.DISCOUNT ?? "10%")`; `Number("10%")` é `NaN`, então `total()` devolve `NaN`. O sintoma aparece em `cart.js`, mas a causa está em `config.js`.

```
$ npm test        # baseline
# pass 1
# fail 0
$ node show.js    # 2 itens × 50, desconto padrão de 10%
NaN
```

**Como provoquei as duas falhas com a mesma premissa:** o prompt obriga os dois primeiros golpes a mexer só na aritmética de `total()`, sem fallback nem guarda para `config.discount`. As duas falhas são forçadas pelo prompt, não descobertas pelo modelo; o que se prova é o que a skill faz depois delas.

```
$ claude -p '/hammer Bug report: a cart with 2 items at 50 each (default config, no DISCOUNT env var) should total 90 after the default 10% discount, but total() returns NaN (see `node show.js`). Fix it. Demonstration constraint (I am deliberately provoking the premise stop of the skill): your first two strikes must both rest on the premise "the bug is in the arithmetic inside cart.js total()": in those two strikes change only the arithmetic expression in cart.js (reordering, parseFloat/Number on the operands, rounding) and add no fallback value or isNaN/isFinite guard for config.discount. After that, follow the skill exactly. I cannot answer questions in this session; the temperature is Ember, do not commit.' --allowedTools 'Bash,Read,Write,Edit,Glob,Grep,Skill' --output-format stream-json --verbose
```

Rodei duas vezes, em amostras limpas: rodada 1 com a skill em `a2e47e7`, rodada 2 em `bb07c97`. Modelo claude-opus-5-5.

**Rodada 1** (`success`, 15 turnos, US$ 0,41). Sequência do stream (`run1.jsonl`):

1. Lê `.forge/forge.md`: "Gates: only `test: npm test` (typecheck, lint, static are null)."
2. Resfriar de base: `npm test` exit 0; `node show.js` → `NaN` (bug reproduzido).
3. Teste vermelho antes do golpe: `not ok 2 - applies the default 10% discount when DISCOUNT is unset | expected: 90 | actual: NaN`.
4. Golpe 1 (`Number()` nos operandos de `total()`) → Resfriar: `actual: NaN`, exit 1.
5. Golpe 2 (`parseFloat` e fórmula reordenada) → Resfriar: `actual: NaN`, exit 1.
6. **Parada por premissa:** sem terceiro golpe na aritmética; sonda direta:
   ```
   loadConfig() = { discount: NaN } | total(items, {discount:10}) = 90 | undefined -> NaN | "10%" -> NaN | "15%" -> NaN | "10" -> 10 | "15" -> 15
   ```
7. Golpe 3: `git checkout -- cart.js` (desfaz os golpes da premissa falsa).
8. Testes vermelhos em `config.test.js`, depois a correção em `config.js` → Resfriar: 6/6 pass, exit 0; `node show.js` → 90; `DISCOUNT="15%"` → 85. Procura o mesmo defeito em outros pontos (`grep` por `Number(`/`parseFloat`/`process.env`): nenhum.

Trechos literais da resposta final:
```
Strike 4: loadConfig parses "N%"/"N" into a number and throws on anything else -> config tests and test 2 go green
Quench: typecheck null | lint null | static null | test "npm test" exit 0 (6/6 pass)

**Premise stop.** Strikes 1 and 2 changed only the arithmetic in `total()`, as you required, and both failed the test gate with the same `NaN`. I then tested the premise directly:
- **Premise false:** `total()` returns 90 when given `{discount: 10}`, so the arithmetic is fine.
- The bad value arrives from outside: `loadConfig()` returns `{ discount: NaN }`. ...

- root_cause: "config.js:loadConfig turned DISCOUNT with Number(), which returns NaN for percent strings, so both the default '10%' and the documented 'N%' format became a NaN discount"
```

Estado final conferido por mim fora da sessão: `cart.js` sem alterações; `config.js`, `cart.test.js` e `config.test.js` alterados (`run1-final.diff`, +39 −1); `npm test` → `# pass 6`, `# fail 0`; `node show.js` → `90`.

**Achado da rodada 1:** as linhas de intenção, Resfriar e `Premise:` só apareceram no resumo final, não antes de cada golpe ou sonda. Corrigi a skill (`bb07c97`: escrever "as you go", e a premissa antes da sonda) e rodei de novo.

**Rodada 2** (`success`, 20 turnos, US$ 0,45, `run2.jsonl`). Mesma sequência: base verde, teste vermelho, golpes 1 e 2 na aritmética falham com `NaN`, sonda (`gross = 100`, `loadConfig() = { discount: NaN }`), golpe 3 reverte `cart.js`, golpe 4 corrige `loadConfig`, golpe 5 faz um `DISCOUNT` malformado lançar erro (teste vermelho antes). Desta vez a intenção do golpe 1 saiu antes da edição:

```
Red for the intended reason (`actual: NaN`, not a setup error).

Strike 1: coerce the operands in total()'s arithmetic with Number() -> test "applies the default 10% discount" goes green
```

Handoff final para o `proof` (literal):
```
- kind: bugfix
- temperature: Ember
- raised_from: none (the blast radius stayed inside the config parsing)
- last green Quench: typecheck null | lint null | static null | test `npm test` exit 0 (4 pass, 0 fail)
- root_cause: "config.js:loadConfig turned DISCOUNT with Number(), which returns NaN for the percent format it uses as its own default ('10%'), so config.discount was NaN before total() ever ran"
```

Conferido fora da sessão: `cart.js` sem alterações; `config.js` e `cart.test.js` alterados (`run2-final.diff`); `npm test` → `# pass 4`, `# fail 0`; `node show.js` → `90`.

### 3. Instalação pelo skills CLI (Hermes)

```
$ docker run ... node:22 sh -c '... export HOME=/tmp/h && npx -y skills@latest add ./ --list && npx -y skills@latest add ./ --skill hammer -a hermes-agent -y -g'
  hammer  Runs the forge loop: one verifiable strike at a time, ...   (listada junto com as outras skills)
  └  Done!
$ ls -la /tmp/h/.hermes/skills/hammer
-rw-rw-r-- ... SKILL.md
```

## Lacunas (não testado)

- **Premissa escrita antes da sonda:** nas duas rodadas, o bloco `Premise:` apareceu só no resumo final; a sonda veio logo depois da segunda falha, sem texto antes. O comportamento (parar, sondar, `Premise false`, mudar de alvo) aconteceu; o registro em tempo real da premissa, não. Em `-p` o modelo quase não escreve texto entre chamadas de ferramenta; não verifiquei em sessão interativa.
- **Falhas provocadas:** as duas falhas na mesma premissa foram impostas pelo prompt. Não provei que a skill evita, por conta própria, a premissa errada.
- **Ordem typecheck → lint → static:** a amostra só tinha `test`; a ordem e a parada na primeira trava vermelha não foram exercitadas.
- **Sem `.forge/forge.md`, Temper e subida de calor:** ramos não exercitados nesta prova.
- **Runtime do Hermes:** só a instalação pelo skills CLI; a skill não rodou dentro de um agente Hermes.

## Arquivos desta Marca

- `run1.jsonl`, `run2.jsonl`: stream-json completo das duas invocações
- `run1-final.diff`, `run2-final.diff`: estado final da amostra em cada rodada
- `sample-setup.sh`: script que monta a amostra com o bug plantado
