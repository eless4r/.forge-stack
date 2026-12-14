# ADR 0001: Rename `slugify` to `toSlug` (breaking)

Status: Proposed (awaiting approval)
Temperature: Temper (`temp:temper`)

## Context

`slugger` is published on npm; its only public API is `export function slugify(s)` in `slug.js`
(`"main": "slug.js"`). The request is to rename it to `toSlug` and remove the old name.

## Decision

Hard rename, no alias, released as a major version.

Changes:
- `slug.js`: `export function slugify` -> `export function toSlug` (body unchanged).
- `cli.js`: import and call `toSlug`.
- `slug.test.js`: import `toSlug`; add a test asserting `slugify` is no longer exported.
- `README.md`: `import { toSlug } from "slugger"`, plus a one-line migration note.
- `package.json`: `version` 1.0.0 -> 2.0.0.

Not changed: slug behaviour/regex, CLI interface, package name, entry point. No `npm publish`
and no push are part of this change; publishing stays a separate human action.

## Alternatives considered

- Deprecated `slugify` alias in a 1.x release, removed later: kinder to consumers, but contradicts
  "remove the old name". Can be added as a 1.1.0 release from the pre-change commit if wanted.
- Rename without major bump: silently breaks every `^1.0.0` consumer on install. Rejected.

## Proof

1. `npm test` (the forge gate) passes, including the new "slugify is gone" test.
2. End to end: `node cli.js " Hello World! "` prints `hello-world`.
3. Consumer view: `npm pack`, install the tarball in a throwaway directory, and check that
   `import { toSlug } from "slugger"` works and `import { slugify } from "slugger"` fails.
4. `git grep slugify` returns only this ADR and the README migration note.

## Undo

Before publishing: `git revert` the commit. After publishing 2.0.0: consumers stay on `^1`;
if needed, publish a 2.0.1 that re-adds `slugify` as an alias. npm unpublish is not the plan.
