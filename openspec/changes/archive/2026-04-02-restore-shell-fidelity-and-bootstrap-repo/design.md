## Context

The automated comparison against the live `5174` Vite server shows that the shell is styled correctly in a fresh browser session, so the user screenshot points to a session-level dev-server issue rather than a structural CSS import bug. The one reproducible runtime problem is the repeated `ResizeObserver loop completed with undelivered notifications` error coming from the long-lived dev session.

Separately, the project still has no git history or GitHub remote even though `gh` is installed and authenticated. Bootstrapping the repository and adding CI is now a practical requirement, not an afterthought.

## Goals / Non-Goals

**Goals:**

- Eliminate the direct resize-observer reconfiguration path that is causing noisy client errors in dev.
- Add test coverage around the coalescing utility used for resize handling.
- Add a simple CI workflow that runs the existing verification commands.
- Initialize git and create the GitHub repository.

**Non-Goals:**

- Rework the simulation pipeline itself.
- Chase speculative CSS fixes that are not reproducible in fresh sessions.
- Add deploy infrastructure beyond repository CI.

## Decisions

### Coalesce resize work behind a small deterministic utility

Decision:

- Add a scheduler/coalescer utility with tests, then use it to defer resize flushes out of the raw observer callback.

Rationale:

- This addresses the reproducible runtime issue without changing the rest of the world boot logic.

### Use one minimal CI workflow

Decision:

- Add a single GitHub Actions workflow that runs `npm run typecheck`, `npm run build`, and `npm test`.

Rationale:

- The project already has these commands; CI should reflect current verification rather than inventing a second path.

### Create the repository under the active `gh` account

Decision:

- Use the authenticated `stussysenik` account and create `stussysenik/aether-gpu`, defaulting to private visibility.

Rationale:

- This is the safest default for a new repo when visibility was not specified.

## Risks / Trade-offs

- [Resize coalescing could miss needed updates] → Keep the coalescer single-purpose and only gate repeated notifications, not the resize flush itself.
- [CI could fail on environment drift] → Use the same commands already exercised locally.
- [Private repo assumption may differ from user intent] → Surface the chosen visibility clearly after creation.

## Migration Plan

1. Add failing tests for the resize coalescer utility.
2. Implement the coalescer and wire it into sandbox resize handling.
3. Add the GitHub Actions workflow.
4. Initialize git, commit the current state, create the remote GitHub repo, and push `main`.
