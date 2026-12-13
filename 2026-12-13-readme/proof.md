---
intent: "Publish canonical README.md, README.pt-BR.md, THIRD_PARTY_NOTICES.md, and tester-feedback.md aligned with the 2026-12-13 grill-me decisions."
kind: docs
temperature: ember
raised_from: null
verdict: pass
root_cause: null
date: 2026-12-13
---

## Execução

Ambiente: `/home/jarvis/projetos/forge-stack/.worktrees/fs-01-readme` (branch `docs/fs-01-readme`).

1. Diff contra os rascunhos em `/home/jarvis/docs/grill/forge-stack/readme/`: apenas as alterações especificadas no cartão t_fd4beb49 (princípios 7 e 8, frase `graycode/<slug>`, Resfriar no pt-BR, tabela v0.1 com `graycode` e `forge-the-forge`, nota pt-BR sem aliases, Marca de Prova na branch `forge-proofs` e `root_cause:` em bugfixes).
2. `grep -nE 'Context never changes hands|Every lesson becomes a skill|Resfriar|Têmpera|each one is its own tiny skill|O contexto não troca de mãos|Toda lição vira skill' README.md README.pt-BR.md`:
   - Zero ocorrências dos termos antigos (`Context never changes hands`, `Every lesson becomes a skill`, `each one is its own tiny skill`, `O contexto não troca de mãos`, `Toda lição vira skill`).
   - `Resfriar` presente no loop em `README.pt-BR.md:53`; `Têmpera` aparece apenas como nome da temperatura (linhas 67, 78, 106, 140).
3. Contagem de linhas (`wc -l`): `README.md` 156, `README.pt-BR.md` 156, `THIRD_PARTY_NOTICES.md` 10, `.github/ISSUE_TEMPLATE/tester-feedback.md` 20.
4. Copyrights de `THIRD_PARTY_NOTICES.md` conferidos diretamente nos `LICENSE` dos commits pinados:
   - `mattpocock/skills@7dd7987c`: `Copyright (c) 2026 Matt Pocock` (MIT)
   - `cursor/plugins@67f6abcb` (`pstack/LICENSE`): `Copyright (c) 2026 Lauren Tan` (MIT)
   - `obra/superpowers@522986da`: `Copyright (c) 2025 Jesse Vincent` (MIT)
   - `dietrichgebert/ponytail@5cc61361`: `Copyright (c) 2026 DietrichGebert` (MIT)

## Evidências

- Todos os 4 arquivos commitados na branch `docs/fs-01-readme`.
- Links internos `#temperatures-` e `#temperaturas-` conferidos contra os títulos `## Temperatures 🌡️` e `## Temperaturas 🌡️`.
