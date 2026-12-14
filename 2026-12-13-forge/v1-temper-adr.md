# ADR 0001: Rename `slugify` to `toSlug` (breaking, 2.0.0)

Status: proposed (awaiting approval)
Temperature: Temper (public npm contract)

## Context

`slugger` is published on npm with `main: slug.js` and documents
`import { slugify } from "slugger"`. The owner wants the export renamed to
`toSlug` with the old name removed.

## Options

1. Hard rename and major bump to 2.0.0. **Chosen.**
2. Deprecated alias in 1.x, removed in 2.0.0. Gentler, but keeps the old name, which the owner asked to remove.
3. Hard rename with no bump. Rejected: breaks every `^1` consumer on install.

## Decision

- `slug.js`: `export function toSlug(s)` with the same body. No `slugify` export is left.
- `cli.js`, `slug.test.js`: use `toSlug`.
- `README.md`: document `toSlug` and add a "Migrating from 1.x" line (`slugify` → `toSlug`).
- `package.json`: `version` 1.0.0 → 2.0.0.

## Not changed

- Slug behavior (same regexes, same output).
- Publishing: this change does **not** run `npm publish`. Publishing is irreversible
  and stays a separate, explicit human action.

## Proof

1. Failing test first: `toSlug(" Hello World! ") === "hello-world"`.
2. Test that `import * as m from "./slug.js"` has no `slugify` key.
3. `npm test` passes.
4. End to end: `node cli.js " Hello World! "` prints `hello-world`.
5. End to end as a consumer: `npm pack`, install the tarball into a temporary project,
   check that `import { toSlug } from "slugger"` works and `slugify` is `undefined`.
6. `grep -rn slugify` finds only the README migration note and this ADR.

## Undo

Before publishing: `git revert` the commit. After publishing 2.0.0: 1.x stays
on npm for `^1` users. To restore the name, publish 2.0.1/2.1.0 re-adding `slugify`
as an alias (do not unpublish).
