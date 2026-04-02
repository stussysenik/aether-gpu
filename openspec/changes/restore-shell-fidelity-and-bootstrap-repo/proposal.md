## Why

The current app code renders correctly in fresh browser sessions, but the long-lived dev session is still producing repeated `ResizeObserver` client errors and the project is not yet a real git/GitHub-backed repository. The next slice should harden the shell’s resize path and bootstrap the repository so the work can be versioned, pushed, and verified in CI.

## What Changes

- Coalesce resize-driven GPU reconfiguration so the live shell stops emitting client-side `ResizeObserver` loop errors during development.
- Add automated tests for the new resize coalescing behavior.
- Add a GitHub Actions workflow that runs typecheck, build, and tests on pushes and pull requests.
- Initialize git locally and create the GitHub repository under the authenticated account.

## Capabilities

### New Capabilities

- `runtime-stability`: The shell handles resize notifications in a stable, coalesced way instead of reconfiguring GPU resources directly inside repeated observer callbacks.
- `ci-automation`: The repository includes a CI workflow that executes the existing verification commands on GitHub.

### Modified Capabilities

- `quality-verification`: Verification expands from local-only execution to include repository-hosted CI automation for the existing build and test commands.

## Impact

- Affects `src/aether-sandbox.ts` and introduces a small deterministic scheduling utility with tests.
- Adds GitHub Actions workflow files and changes repository bootstrap state.
- Creates the local git repository and the remote GitHub repository.
