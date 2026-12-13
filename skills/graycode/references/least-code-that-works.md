# The least code that works

**Rule.** Solve the whole problem with the smallest change. Every line pays rent; deletion beats addition.

## When it applies

Writing any new code, choosing a dependency, refactoring, and judging diff size in review.

## How to check

Take the first option that fully works:

1. Does it need to exist? Drop features, options and flexibility nobody asked for.
2. Is it already in this codebase? Reuse it the way the code around it does.
3. Does the standard library or platform do it? Use that.
4. Does an installed dependency do it? Use that; never add one for a few lines.
5. Otherwise write the minimum, and remove dead code before you build on top.

Make each decision in one place, not in several. Design for observed usage, not speculative edge cases.

## What it is NOT

- Not lazy about completeness: callers, tests and fixtures the change breaks are in scope.
- Not a reason to cut validation at trust boundaries, error handling that prevents data loss, security, or accessibility.
- Not code golf. A one-liner the reader has to decode is not short.
