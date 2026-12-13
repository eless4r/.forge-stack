# Neither dogma nor carelessness (Gray Code)

**Rule.** Write code that solves the real problem, reads at a glance, and survives production. Refuse both extremes: the abstraction tower that never ships, and the slop that ships and falls over.

## When it applies

Every time you pick the shape of a solution: a new module, a pattern, a dependency, an error path. It is the tiebreaker when the other principles pull in different directions.

## How to check

- Name the real problem in one sentence. Every part of the change serves that sentence.
- Over-engineering smells: an interface with one implementation, a config option nobody asked for, a layer that only forwards calls, "for later" code.
- Slop smells: no error handling where data can be lost, copy-pasted blocks, unchecked input at a trust boundary, a guess presented as a fact.
- A reader new to the code understands the change without a tour.

## What it is NOT

- Not "pick the middle of every trade-off". Sometimes the right call is fully strict (auth, money) or fully loose (an Assay).
- Not permission to skip a rule because it feels dogmatic. Name the rule and the reason you break it, or follow it.
