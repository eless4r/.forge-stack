---
intent: "Ship the graycode skill (index + 8 principle references, citable as graycode/<slug>) and the Claude Code plugin/marketplace manifests, installable by Claude Code and by the skills CLI."
kind: feature
temperature: forge
raised_from: null
verdict: pass
root_cause: null
date: 2026-12-13
---

# Marca de Prova: graycode + empacotamento (FS-02)

Branch `feat/fs-02-graycode`, commits `c32ea09` (skill) e `ef89d43` (manifests). 11 arquivos, +252 linhas.

## Execução

### 1. Validador do plugin (trava determinística)

Ambiente: host khazad-dum, Claude Code 2.1.323, worktree `/home/jarvis/projetos/forge-stack/.worktrees/fs-02-graycode`.

```
$ claude plugin validate . --strict
Validating marketplace manifest: .../.claude-plugin/marketplace.json
✘ ... README.md: README too short or couldn't be read (README_TRIVIAL). README has 8 words ...
⚠ ... .claude-plugin/plugin.json icon: No icon (ICON_MISSING) ...
These plugin directory checks do not change the result below.
✔ Validation passed      (exit 0)

$ claude plugin validate .claude-plugin/plugin.json --strict
✔ Validation passed      (exit 0)
```

Os avisos README/ícone são do perfil "plugin directory" (catálogo), não do `--strict`. O README é escopo do FS-01.

### 2. Invocação real no Claude Code (prova de aceitação)

Ambiente: diretório descartável `$TMPDIR/fs02-proof-1797188388` com `git init`, `.claude/skills/graycode/` copiado do worktree e um `change.diff` misturando rename de `calc_total` → `compute_invoice_total`, taxa de 5% no total e `retries=3` → `retries=0`. O prompt não nomeia o princípio.

```
$ claude -p 'Review change.diff in this directory. Cite the violated principle from the Code as graycode/<slug> and say what to do.' --allowedTools Read,Skill --output-format stream-json --verbose
```

Ferramentas chamadas (do stream):
```
"name":"Skill","input":{"skill":"graycode"}
"name":"Read","input":{"file_path":".../change.diff"}
"name":"Read","input":{"file_path":".../.claude/skills/graycode/references/one-bit-per-strike.md"}
```

Resultado (`subtype: success`, 5 turnos, US$ 0,197, modelo claude-opus-5-5), início literal:

> **`graycode/one-bit-per-strike`**: `change.diff` has three separate changes in one strike:
> 1. **Rename:** `calc_total` becomes `compute_invoice_total` ...
> 2. **Billing change:** the total now adds a 5% service fee and rounds to 2 places ...
> 3. **Retry change:** `send` drops from `retries=3` to `retries=0` ...
>
> **What to do:** split it into three commits, and make each one pass its own check before the next.

O modelo escolheu a skill sozinho pelo `description`, carregou só a referência necessária e citou no formato `graycode/<slug>`.

### 3. skills CLI (instalação universal / Hermes)

```
$ docker run --rm --label hermes.kanban.task=t_f926f227 -v $PWD:/w -w /w -e HOME=/tmp/h node:22 npx -y skills@latest add ./ --list
◇  Found 1 skill
Forge Stack
│    graycode
│      The Code of the forge: eight short, checkable engineering principles ...   (exit 0)

$ docker run ... -v $PWD:/w:ro ... node:22 sh -c 'npx -y skills@latest add ./ --agent hermes-agent -g -y --copy; find /tmp/h -path "*graycode*" -type f'
│    → ~/.hermes/skills/graycode
└  Done!
/tmp/h/.hermes/skills/graycode/SKILL.md
/tmp/h/.hermes/skills/graycode/references/  (8 arquivos .md)
```

O agente chama-se `hermes-agent` no CLI (`hermes` é recusado: "Did you mean hermes-agent?").

### 4. Frontmatter

`name: graycode` = pasta; `description` entre aspas; `license: MIT`; `metadata.forged_from` com 7 entradas, todos os `commit` com 40 caracteres (6× `67f6abc…` cursor/plugins, 1× `5cc6136…` ponytail). Parseado sem erro pelo Claude Code e pelo skills CLI.

## Evidências

Nesta pasta: `change.diff` (entrada da prova 2) e `stream.jsonl` (stream completo da execução do Claude Code).

## Veredito

pass. Lacuna declarada: no Hermes provei a instalação em HOME descartável, não a invocação da skill por um agente Hermes em execução.
