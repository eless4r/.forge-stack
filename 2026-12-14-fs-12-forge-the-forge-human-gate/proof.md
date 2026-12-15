---
intent: "exigir confirmação humana registrada antes de forge-the-forge gravar .forge/forge.md, proibindo o agente de responder às próprias perguntas"
kind: bugfix
temperature: forge
raised_from: null
verdict: pass
root_cause: "a confirmação humana só existia em prosa (skills/forge-the-forge/SKILL.md linha 17 e passo 6); nada impedia um agente de tratar a si mesmo como 'o humano' ao rodar a skill, nem de seguir para commit/PR sem resposta humana real (incidente de 13/12/2026)"
date: 2026-12-14
---

# Proof Mark: fs-12-forge-the-forge-human-gate

Branch `fix/fs-12-forge-the-forge-human-gate`, commit `b2b30ad Ajustando skill forge-the-forge: travas para não ser escrito o arquivo sem iteração humana` (de `git log --oneline origin/develop..HEAD`, autor Luiz Elessar).

## Execution

Environment: Linux (VPS), Node v26.12.1 (`/home/jarvis/.hermes/tools/node-26.12.1-linux-x64/bin/node`; o Node do sistema é v12 e não roda optional chaining/ESM dos scripts).

```
$ git diff origin/develop..HEAD -- skills/forge-the-forge/SKILL.md
 1 file changed, 2 insertions(+), 2 deletions(-)
```
Diff completo em `diff.patch` nesta pasta. Mudanças:
- linha 17: acrescenta "Never answer your own questions, and stop when there is no human present." à regra de que detecção só propõe e o humano confirma cada valor.
- linha 72 (passo 6, escrita de `.forge/forge.md`): acrescenta "Never write the file without the human's response." antes de "Strings in double quotes...". O passo 6 já proibia a skill de commitar ("Do not commit; tell the human to commit") — isso não mudou.

```
$ npm install
added 1 package, and audited 2 packages in 792ms
found 0 vulnerabilities
exit 0

$ npm run check-frontmatter
> forge-stack@0.1.0 check-frontmatter
> node scripts/check-frontmatter.mjs
All SKILL.md frontmatter checks pass.
exit 0

$ npm test
> forge-stack@0.1.0 test
> node --test scripts/check-frontmatter.test.mjs scripts/pre-push-hook.test.mjs
▶ check-frontmatter (589.4ms) — 12/12 ok
▶ forge-the-forge pre-push hook (68.3ms) — 4/4 ok
tests 16
pass 16
fail 0
exit 0
```

## Evidence

A mudança é texto de instrução para agentes (skill Markdown), sem comportamento executável isolado para rodar fora de uma sessão real do forge-the-forge. A prova de Forge aqui é: (1) os dois gates determinísticos do projeto (`check-frontmatter`, `npm test`) continuam verdes depois da edição — o frontmatter (nome, descrição com gatilhos pt-BR, `disable-model-invocation: true`) não foi tocado; (2) leitura linha a linha do corpo da skill confirmando que as duas frases novas cobrem os critérios de aceite 1 e 2 do cartão pai (proibição de autorresposta + parar sem humano), e que a proibição de commit/PR de `.forge/forge.md` sem envolvimento humano (critério 3) já existia no passo 6 ("Do not commit") e agora é reforçada por "Never write the file without the human's response" — a skill não grava nem commita sem uma resposta humana real no canal da conversa.

## Gaps

Não há execução ponta a ponta do `forge-the-forge` em si (rodar a skill de verdade pedindo confirmação a um humano) — isso exigiria uma sessão interativa com humano presente, fora do escopo de uma review headless. A trava continua sendo prosa (instrução para o agente), não um gate de código: nenhum mecanismo força fisicamente um agente a esperar por humano, nem registra no próprio `.forge/forge.md` quem confirmou (a ideia de `confirmed_by:` do cartão pai era opcional e não foi adotada). Risco residual: um agente que ignore a instrução ainda consegue burlar, exatamente como no incidente original — fica para o HADES, nas próximas reviews de PRs que toquem `.forge/forge.md`, cobrar evidência de confirmação humana real no handoff.
