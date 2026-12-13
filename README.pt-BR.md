# .forge-stack ⚒️

> Skills para agentes de IA que **forjam** software em vez de produzi-lo em massa. Sem linha de montagem, sem Espada Genérica +1. Só um ferreiro, um agente, uma bigorna e uma peça que se ajusta de verdade à mão que a segura.

🇺🇸 [Read in English](README.md)

> 🔥 **Status: a v0.1 ainda está no fogo.** Por enquanto, este repositório é o manifesto e o design do núcleo. As skills chegam à medida que passam pela própria Prova. Sim, a gente come a própria ração. De fork, claro.

---

## Forja vs. Fábrica (ou: por que eu não construí só mais uma fábrica)

Muita gente está construindo uma *Fábrica de Software* com agentes de IA agora. Eu também construí a minha: uma guilda inteira de agentes que fazem triagem, escrevem código, revisam e abrem PRs enquanto eu durmo. Funciona, e não vim aqui falar mal dela.

Mas fábrica e forja fazem trabalhos diferentes:

|                           | 🏭 Fábrica                                       | ⚒️ Forja                                                        |
|---------------------------|--------------------------------------------------|-----------------------------------------------------------------|
| Otimiza para              | Vazão, padronização                              | Maestria, encaixe, contexto                                     |
| Unidade de trabalho       | Um ticket passando de estação em estação         | Uma peça, do minério bruto à prova                              |
| Quem guarda o contexto    | O pipeline (handoff atrás de handoff)            | **O ferreiro**: uma party de humano + agente, do começo ao fim  |
| A qualidade vem de        | Travas entre as estações                         | Contexto ininterrupto + travas + prova                          |
| Escolha quando            | O trabalho é bem especificado, repetitivo, paralelizável | O trabalho é nebuloso, de alto risco ou território inexplorado |

A fábrica é ótima quando você precisa equipar um exército de NPCs com a mesma espada padrão. A forja é para quando você está fazendo *a* espada.

**Uma fábrica passa a peça de mão em mão. Uma forja mantém a peça no mesmo par de mãos.**

Use as duas. Eu uso. Venha para a forja quando a peça importar mais do que a contagem.

---

## O Código (princípios)

Regras curtas que o agente consegue conferir de verdade. Cada uma é um arquivo dentro da skill `graycode`, para que outras skills possam citá-la pelo nome (`graycode/<slug>`), igual àquele rules lawyer da mesa.

1. **Nem dogma, nem descuido (Código Cinza).** Seja um Jedi Cinzento. Fuja do overengineering do Lado Luminoso e das torres de abstração que nunca chegam à produção. Fuja do AI slop e do espaguete em modo turbo do Lado Sombrio. Escreva código que resolve o problema real, se lê com facilidade e aguenta um golpe em produção sem morrer.
2. **Um bit por golpe.** Em um [código de Gray](https://pt.wikipedia.org/wiki/C%C3%B3digo_de_Gray), dois valores consecutivos diferem em exatamente um bit. Aqui é igual: cada iteração faz uma única mudança que dá para verificar. Golpes pequenos, sempre conferidos. Nada de diffs de 2.000 linhas vindos do vazio.
3. **O calor acompanha o risco.** A cerimônia cresce com o risco, nunca com o hábito. Veja [Temperaturas](#temperaturas-).
4. **Sem prova, sem loot.** Teste de unidade verde prova que as partes concordam com os mocks. Não prova que a espada corta.
5. **O menor código que funciona.** Toda linha tem que pagar aluguel.
6. **Travas determinísticas vencem vibes.** Tipos, testes, linters e análise estática rolam primeiro. A opinião do LLM rola depois, nunca no lugar deles.
7. **A posse não troca de mãos.** O ferreiro que escolheu o minério é o mesmo que prova a lâmina. Subagentes e um revisor frio são ferramentas do ferreiro, não novos donos.
8. **Toda lição vira trava.** Se a forja te ensinou algo, trave pela estrutura primeiro (lint, tipos, testes) — texto só quando não dá para travar. *(desbloqueia depois da v0.1)*

---

## O Loop da Forja 🔁

```text
        ┌──────────────────────────────────────────┐
        ▼                                          │ falhou: de volta ao fogo
 [ Martelo: um golpe ] ──▶ [ Resfriar: testes · tipos · lint · análise estática ]
                                                   │ passou
                                                   ▼
                                    [ próximo golpe  ·  ou  Prova ]
```

Golpeie, resfrie, leia o metal. Entortou? De volta ao fogo. Sem drama, sem "na minha máquina funciona". Só o loop.

---

## Temperaturas 🌡️

Toda tarefa recebe uma temperatura **antes** do primeiro golpe. Pense nisso como rolar iniciativa: o agente propõe, os critérios decidem. **Se um único critério cair numa coluna mais quente, a tarefa inteira assume esse calor.** Vale a pior rolagem.

| Critério                           | 🔥 Brasa              | 🔥🔥 Forja                             | 🔥🔥🔥 Têmpera                                                   |
|------------------------------------|-----------------------|----------------------------------------|------------------------------------------------------------------|
| Dá para desfazer?                  | trivialmente          | com algum suor                         | boa sorte                                                        |
| Raio de impacto                    | um arquivo ou módulo  | uma funcionalidade                     | vários módulos ou um contrato público                            |
| Mexe em dados, segurança, dinheiro | não                   | lê                                     | escreve, migrações, autenticação                                 |
| Novidade                           | padrão conhecido      | uma variação                           | aqui há dragões 🐉                                               |
| **Cerimônia**                      | loop + prova mínima   | grilling + testes de aceitação + prova | brainstorm + spec/ADR + review adversarial + prova ponta a ponta |

### Regras do fogo

1. **O calor só sobe sozinho.** Se o agente descobre um raio de impacto maior no meio da quest, ele sobe a temperatura e te avisa. Para baixar, só um humano.
2. **A Têmpera exige o aval do ferreiro.** Em 🔥🔥🔥 o agente propõe e você decide. O agente não pode lançar esse feitiço sozinho.
3. **A prova cresce com o calor** (veja abaixo).
4. **A temperatura fica registrada**, na Marca de Prova e no PR, para você aprender com as vezes em que rolou errado.

### ⚗️ Modo Ensaio (vulgo spike)

Não é uma temperatura, é uma side quest com as regras invertidas. Quer aprender algo rápido? Pode chutar o balde: sem TDD, sem spec, sem prova em produção. O preço: **o código nunca é mergeado. Nunca.** O que você traz de volta de um Ensaio é conhecimento escrito, não código. Essa descoberta define a temperatura da peça de verdade.

Isso existe porque "é só um protótipo" é como nasceu metade do legado amaldiçoado do mundo.

---

## A Prova 🗡️

Uma lâmina não está pronta porque fica bonita na bigorna. Ela precisa cortar.

Armeiros testam o cano antes de ele sair da oficina e o carimbam com uma marca de prova. Aqui é a mesma coisa: uma peça só sai da forja com uma **Marca de Prova**, um pacote na branch órfã `forge-proofs` (`proof.md` + capturas) linkado no PR, que diz:

- **Intenção:** o que a peça deveria fazer (definida antes do primeiro golpe).
- **Temperatura:** qual foi, e se subiu.
- **Execução:** o comando ou os passos exatos rodados contra o alvo real (local, container ou staging) e o que saiu.
- **Veredito:** bate com a intenção? Nada faltando, nada sobrando.
- **Causa-raiz (`root_cause:`):** obrigatória em correções de bug — o primeiro ponto onde o sistema errou.

| Temperatura    | Prova mínima                                                       |
|----------------|--------------------------------------------------------------------|
| 🔥 Brasa        | Um comando que reproduz o comportamento + o teste que o protege    |
| 🔥🔥 Forja      | Tudo acima + um teste de aceitação rodado de verdade               |
| 🔥🔥🔥 Têmpera  | Uma execução ponta a ponta em ambiente real + a Marca de Prova completa |

"Confia, mano, os mocks passam" não é prova.

---

## v0.1: o kit inicial

| Skill              | pt-BR                | O que faz                                                                    |
|--------------------|----------------------|------------------------------------------------------------------------------|
| `graycode`         | `código cinza`       | Os 8 princípios, um arquivo de referência cada, citados como `graycode/<slug>`. |
| `/forge`           | `forja`              | Porta de entrada. Lê a quest, define a temperatura e roda o loop.            |
| `temperature`      | `temperatura`        | Rola o teste de risco contra a tabela de critérios e faz valer as regras do fogo. |
| `/forge-the-forge` | `configurar a forja` | Configura `.forge/forge.md`, travas determinísticas, segundo cérebro e o hook `assay/*`. |
| `/hammer`          | `martelar`           | O Loop da Forja: um golpe verificável por vez.                               |
| `/proof`           | `prova`              | Roda a prova do calor atual e carimba a Marca de Prova.                      |
| `/assay`           | `ensaio`             | Spike descartável: traz uma descoberta e nunca é mergeado.                   |

> Nota: sem comandos de alias; as palavras em português acionam a skill.

**Roda em:** [Hermes Agent](https://hermes-agent.nousresearch.com) e [Claude Code](https://claude.com/claude-code), no formato [Agent Skills](https://agentskills.io).

**Nos próximos patches:** brainstorming, grilling, TDD, review, o Diário do Ferreiro (lições viram edições de skills) e receitas prontas.

---

## Linhagem (ou: nos ombros de gigantes)

Nada aqui saiu do nada. Estas skills são **forjadas aqui**: reescritas para esta forja, e não só embrulhadas. O crédito vai para quem merece, e toda skill lista suas fontes no campo `forged_from:`.

| Fonte | O que pegamos | Onde seguimos caminhos diferentes |
|---|---|---|
| [Skills do Matt Pocock](https://github.com/mattpocock/skills) | Skills pequenas e combináveis; grill antes de construir; red-green-refactor | Acrescentamos um processo explícito, proporcional ao risco |
| [pstack](https://github.com/cursor/plugins/tree/main/pstack), de Lauren Tan | Um roteador sobre playbooks; um princípio por skill; "verifique se funciona de verdade" | O pstack diz *"a melhor spec é o código"*. A gente escreve spec quando o calor pede |
| [Superpowers](https://github.com/obra/superpowers), de Jesse Vincent | Brainstorming estruturado | Mais leve por padrão; o ritual completo só na Têmpera |
| [ponytail](https://github.com/dietrichgebert/ponytail) | O menor código que funciona, no estilo dev sênior preguiçoso | — |
| [Semgrep](https://semgrep.dev) e companhia | Análise estática determinística como parte do resfriamento | Agnóstico de ferramenta: traga o que servir para a sua stack |

Todas as fontes são MIT. Veja `THIRD_PARTY_NOTICES.md`.

---

## A história de origem

Eu construí uma fábrica de software para mim: uma party de agentes de IA, cada um com a sua classe. Um faz triagem, alguns escrevem código em níveis de dificuldade diferentes, e um revisa como um mestre rabugento e abre os PRs. Funciona.

Mas, com o tempo, percebi uma coisa. As peças com que eu mais me importava saíam melhores quando um único par de mãos as levava do começo ao fim, com um processo enxuto e uma prova de verdade no final. Este repositório sou eu colocando isso no papel para parar de explicar de memória.

## Licença

MIT. Pegue, faça fork, deixe do seu jeito. Só conte para as pessoas onde você achou o minério.
