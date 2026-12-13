---
forge_version: 0.1
commands:
  test: "npm test"
  lint: "npm run lint"
  typecheck: null
  static: null
evidence:
  capture: "cli"
proofs:
  branch: forge-proofs
brain:
  kind: none
  how: "open an issue in this repository titled 'Learning: <topic>' with what was learned"
temperature:
  overrides: []
---

# Forge configuration

Written by /forge-the-forge. Edit by re-running it.

## Automations

### CI (`.github/workflows/ci.yml`)
1. Trigger: every `pull_request` event (opened, synchronize, reopened) on GitHub Actions.
2. Does / reads / writes: on `ubuntu-latest`, checks out the PR, runs `npm ci && npm test`; reads `package.json`, `package-lock.json` and the sources; writes nothing back except the check status on the PR.
3. Triggers next: nothing; no further jobs, deployments or workflows depend on it.
4. Human re-enters: the PR author or a reviewer reads the check result on the PR and decides whether to fix or merge.
5. Stops duplicate work: nothing in the workflow (no `concurrency` group); each push to a PR starts a new run and earlier runs are not cancelled.
