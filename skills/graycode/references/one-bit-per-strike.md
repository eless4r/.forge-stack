# One bit per strike

**Rule.** Each step makes one change you can verify, and you verify it before the next. Like consecutive values of a Gray code, two states of the work differ by one bit.

## When it applies

Splitting a task into steps, sweeps and migrations, sizing a commit or a PR, and reviewing a diff.

## How to check

- Each strike goes from a known-good state, through one change, to a check that passes. Run the check even when a tool made the edit.
- One commit, one intent. If the message needs "and", it is two strikes.
- Order the strikes so the history proves itself: failing test before fix, removal before reshape, baseline before treatment.
- In review: if the diff mixes intents (a rename plus a behavior change, a refactor plus a feature), cite this principle and ask for the split.

## What it is NOT

- Not "one line per commit". A strike is one verifiable change, whatever its size.
- Not an excuse to commit broken states. Each strike ends green.
