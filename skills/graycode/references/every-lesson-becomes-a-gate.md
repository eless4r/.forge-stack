# Every lesson becomes a gate

**Rule.** When the forge teaches you something, encode it as structure (a lint rule, a type, a test, a script, a metadata flag) before you encode it as text. Text is the fallback when it cannot be gated.

Status: the principle holds from v0.1; the tooling that automates it comes after v0.1.

## When it applies

You write the same instruction a second time, a reviewer repeats a correction, or a bug class shows up again.

## How to check

- Ask first: can a deterministic check catch this next time? If yes, add the check and nothing else; the instruction was only the symptom.
- If the lesson needs judgment, write it where it will be read at the moment it matters, with one example of the failure.
- Remove older text that the new gate makes redundant.

## What it is NOT

- Not "write a new skill for every lesson". Most lessons are a line of config or a test.
- Not a lessons-learned document nobody reads. A gate that fails the build beats a paragraph.
