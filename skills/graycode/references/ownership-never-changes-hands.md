# Ownership never changes hands

**Rule.** One owner carries the piece from ore to proof. Subagents and a cold reviewer are the owner's tools, not new owners.

## When it applies

Delegating to a subagent, asking a fresh-context model to review, or handing work to another session.

## How to check

- The owner writes the brief, reads what comes back, decides what to keep, and runs the proof personally.
- Send bulk work (big searches, long logs) to subagents and keep their summaries, not their raw output, in the main thread. Cap the scope of each delegated phase.
- A subagent's "done" is a claim. The owner verifies it against the real artifact (`graycode/no-proof-no-loot`).
- The cold reviewer reports; the owner fixes, or rejects with a reason.

## What it is NOT

- Not "never delegate". Delegating is how the owner keeps the context window clean.
- Not a ban on a human taking over. When the owner does change, it is an explicit handover, not a side effect of a subagent call.
