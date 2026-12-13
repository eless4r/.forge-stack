# Heat matches risk

**Rule.** Ceremony scales with risk, never with habit. Rate the task before the first strike: Ember, Forge or Temper (pt-BR: Brasa, Forja, Têmpera).

## When it applies

At the start of every task, and again whenever you learn something that changes the risk.

## How to check

Score each criterion; the hottest one sets the temperature.

| Criterion | Ember | Forge | Temper |
|---|---|---|---|
| Can you undo it? | trivially | with some sweat | hardly |
| Blast radius | one file or module | one feature | several modules or a public contract |
| Data, security, money | untouched | reads | writes, migrations, auth |
| Novelty | known pattern | a variation | uncharted |

- Heat only rises on its own. Lowering it takes a human.
- Temper needs the human's approval before work starts.
- The temperature is recorded in the Proof Mark and the PR label (`temp:ember`, `temp:forge`, `temp:temper`).

## What it is NOT

- Not a vote or an average: the worst criterion wins.
- Not a way to skip proof at Ember. Ember still proves; it proves less.
