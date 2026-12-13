# .forge-stack ⚒️

> Skills for AI agents that **forge** software instead of mass-producing it. No assembly line, no +1 Generic Sword. Just a smith, an agent, an anvil, and a piece that actually fits the hand holding it.

🇧🇷 [Leia em Português](README.pt-BR.md)

> 🔥 **Status: v0.1 is still in the fire.** For now this repo is the manifesto and the core design. Skills drop in as they pass their own Proof. Yes, we eat our own dogfood. With a fork, obviously.

---

## Forge vs. Factory (or: why I didn't just build another factory)

Lots of people are building a *Software Factory* with AI agents right now. I built one too: a whole guild of agents that triage, code, review, and open PRs while I sleep. It works, and I'm not here to trash it.

But a factory and a forge do different jobs:

|                          | 🏭 Factory                                   | ⚒️ Forge                                            |
|--------------------------|----------------------------------------------|----------------------------------------------------|
| Optimizes for            | Throughput, standardization                  | Mastery, fit, context                              |
| Unit of work             | A ticket moving through stations             | One piece, from raw ore to proof                   |
| Who holds the context    | The pipeline (handoff after handoff)         | **The smith**: one human + agent party, start to finish |
| Quality comes from       | Gates between stations                       | Unbroken context + gates + proof                   |
| Pick it when             | Work is well-specced, repetitive, parallel   | Work is fuzzy, high-stakes, or uncharted           |

The factory is great when you need to equip an army of NPCs with the same standard-issue sword. The forge is for when you're making *the* sword.

**A factory passes the piece from hand to hand. A forge keeps it in one pair of hands.**

Use both. I do. Come to the forge when the piece matters more than the count.

---

## The Code (principles)

Short rules the agent can actually check. Each one is its own file inside the `graycode` skill, so other skills can cite it by name (`graycode/<slug>`), like a rules lawyer at the table.

1. **Neither dogma nor carelessness (Gray Code).** Be a Gray Jedi. Skip the Light Side's over-engineering and abstraction towers that never ship. Skip the Dark Side's AI slop and turbo-mode spaghetti. Write code that solves the real problem, reads easily, and takes a hit in production without dying.
2. **One bit per strike.** In a [Gray code](https://en.wikipedia.org/wiki/Gray_code), two consecutive values differ by exactly one bit. Same here: every iteration makes one change you can verify. Small hits, always checked. No 2,000-line diffs from the void.
3. **Heat matches risk.** Ceremony scales with risk, never with habit. See [Temperatures](#temperatures-).
4. **No proof, no loot.** Green unit tests prove the parts agree with the mocks. They don't prove the sword cuts.
5. **The least code that works.** Every line has to pay rent.
6. **Deterministic gates beat vibes.** Types, tests, linters, and static analysis roll first. The LLM's opinion rolls after, never instead.
7. **Ownership never changes hands.** The smith who picked the ore is the one who proves the blade. Subagents and a cold reviewer are tools in the smith's hands, not new owners.
8. **Every lesson becomes a gate.** If the forge taught you something, lock it in with structure first (lint, types, tests) — prose only when you can't enforce it. *(unlocks after v0.1)*

---

## The Forge Loop 🔁

```text
        ┌──────────────────────────────────────────┐
        ▼                                          │ failed: back to the fire
 [ Hammer: one strike ] ──▶ [ Quench: tests · types · lint · static analysis ]
                                                   │ passed
                                                   ▼
                                    [ next strike  ·  or  Proof ]
```

Hit, quench, read the metal. Bent? Back into the fire. No drama, no "it works on my machine". Just the loop.

---

## Temperatures 🌡️

Every task gets a temperature **before** the first strike. Think of it as rolling initiative: the agent proposes, the criteria decide. **If any single criterion lands in a hotter column, the whole task takes that heat.** Worst roll wins.

| Criterion                     | 🔥 Ember             | 🔥🔥 Forge          | 🔥🔥🔥 Temper                       |
|-------------------------------|----------------------|---------------------|-------------------------------------|
| Can you undo it?              | trivially            | with some sweat     | good luck                           |
| Blast radius                  | one file or module   | one feature         | several modules or a public contract |
| Touches data, security, money | nope                 | reads               | writes, migrations, auth            |
| Novelty                       | known pattern        | a variation         | here be dragons 🐉                  |
| **Ceremony**                  | loop + minimal proof | grilling + acceptance tests + proof | brainstorm + spec/ADR + adversarial review + end-to-end proof |

### Rules of the fire

1. **Heat only goes up on its own.** If the agent finds a bigger blast radius mid-quest, it raises the temperature and tells you. Turning it down takes a human.
2. **Temper needs the smith's nod.** At 🔥🔥🔥 the agent proposes and you decide. The agent doesn't get to cast that spell alone.
3. **The proof scales with the heat** (see below).
4. **The temperature goes on the record**, in the Proof Mark and the PR, so you can learn from the times you rolled wrong.

### ⚗️ Assay mode (a.k.a. the spike)

Not a temperature, but a side quest with inverted rules. You want to learn something fast? Go wild: no TDD, no spec, no production proof. The price: **the code never merges. Ever.** What you bring back from an Assay is knowledge, written down, not code. That finding sets the temperature for the real piece.

This exists because "it's just a prototype" is how half the cursed legacy in the world was born.

---

## The Proof 🗡️

A blade isn't done because it looks pretty on the anvil. It has to cut.

Gunsmiths proof-test a barrel before it leaves the shop and stamp it with a proof mark. Same deal: a piece only leaves the forge with a **Proof Mark**, a package on the orphan `forge-proofs` branch (`proof.md` + captures) linked in the PR, that says:

- **Intent:** what the piece was supposed to do (set before the first strike).
- **Temperature:** which one, and whether it went up.
- **Execution:** the exact command or steps run against the real target (local, container, or staging) and what came out.
- **Verdict:** does it match the intent? No missing pieces, no leftovers.
- **Root cause (`root_cause:`):** required on bugfixes — the first point where the system went wrong.

| Temperature | Minimum proof                                                   |
|-------------|-----------------------------------------------------------------|
| 🔥 Ember     | A command that reproduces the behavior + the test that guards it |
| 🔥🔥 Forge   | All of the above + an acceptance test run for real              |
| 🔥🔥🔥 Temper | An end-to-end run in a real environment + the full Proof Mark   |

"Trust me bro, the mocks pass" is not a proof.

---

## v0.1: the starter kit

| Skill              | pt-BR                | What it does                                                         |
|--------------------|----------------------|----------------------------------------------------------------------|
| `graycode`         | `código cinza`       | The 8 principles, one reference file each, cited as `graycode/<slug>`. |
| `/forge`           | `forja`              | Entry point. Reads the quest, sets the temperature, runs the loop.   |
| `temperature`      | `temperatura`        | Rolls the risk check against the criteria table and enforces the rules of the fire. |
| `/forge-the-forge` | `configurar a forja` | Configures `.forge/forge.md`, deterministic gates, second brain, and the `assay/*` hook. |
| `/hammer`          | `martelar`           | The Forge Loop: one verifiable strike at a time.                     |
| `/proof`           | `prova`              | Runs the proof for the current heat and stamps the Proof Mark.       |
| `/assay`           | `ensaio`             | Throwaway spike: brings back a finding, never merges.                |

> Note: no alias commands; the Portuguese words trigger the skill.

**Runs on:** [Hermes Agent](https://hermes-agent.nousresearch.com) and [Claude Code](https://claude.com/claude-code), using the [Agent Skills](https://agentskills.io) format.

**Coming in later patches:** brainstorming, grilling, TDD, review, the Smith's Journal (lessons become skill edits), and ready-made recipes.

---

## Lineage (a.k.a. standing on the shoulders of giants)

Nothing here came from nowhere. These skills are **forged here**: rewritten for this forge, not just wrapped. Credit goes where it's due, and every skill lists its sources in a `forged_from:` field.

| Source | What we took | Where we part ways |
|---|---|---|
| [Matt Pocock's skills](https://github.com/mattpocock/skills) | Small, composable skills; grill before you build; red-green-refactor | We add an explicit, risk-scaled process on top |
| [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan | A router over playbooks; one principle per skill; "verify it really works" | pstack says *"the best spec is code"*. We spec when the heat calls for it |
| [Superpowers](https://github.com/obra/superpowers) by Jesse Vincent | Structured brainstorming | Lighter by default; full ritual only at Temper |
| [ponytail](https://github.com/dietrichgebert/ponytail) | The least code that works, lazy-senior-dev style | — |
| [Semgrep](https://semgrep.dev) and friends | Deterministic static analysis as part of the quench | Tool-agnostic: bring whatever fits your stack |

All upstream sources are MIT. See `THIRD_PARTY_NOTICES.md`.

---

## Origin story

I built myself a software factory: a party of AI agents, each with its own class. One triages, a few write code at different difficulty levels, one reviews like a grumpy dungeon master and opens the PRs. It works.

But over time I noticed something. The pieces I cared about most came out best when one pair of hands carried them from start to finish, with a tight process and a real proof at the end. This repo is me writing that down so I stop explaining it from memory.

## License

MIT. Take it, fork it, make it yours. Just tell people where you found the ore.
