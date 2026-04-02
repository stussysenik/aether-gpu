## Context

The current codebase proves the core WebGPU loop, but the implementation is centered on a single sandbox class and a single app shell file. That is acceptable for the first spike, but it does not yet separate stable engine-facing behavior from UI-level concerns, and it leaves most reusable logic trapped inside a browser runtime path that is hard to test.

This change introduces a thin engine boundary instead of a large rewrite. The intent is to preserve the current GPU implementation while extracting deterministic pieces and defining a world-level control surface that future APIs can build on.

Constraints:

- The existing demo must remain live and visually usable throughout the refactor.
- GPU frame logic should stay zero-copy and should not regress into CPU readback.
- The next abstraction layer must stay small enough that it does not hide critical runtime details prematurely.

## Goals / Non-Goals

**Goals:**

- Introduce a reusable world facade that owns sandbox lifecycle and runtime reconfiguration.
- Add multiple named demo presets that remain visible and switchable in the live UI.
- Extract deterministic helpers into modules that can be tested with Vitest.
- Add browser smoke coverage so the demo shell is verified as an actual running surface, not just a build artifact.

**Non-Goals:**

- Redesign the compute solver itself.
- Introduce React, Next.js, or another framework.
- Add rigid bodies, fluid simulation, or full public API packaging.
- Build a complete benchmark harness in this change.

## Decisions

### Introduce `AetherWorld` as a thin orchestration layer

Decision:

- Add a world-level class that wraps the existing sandbox and exposes lifecycle, preset application, and tuning updates.

Rationale:

- This creates a stable seam for the app shell immediately.
- It avoids a costly rewrite of the sandbox internals while still moving the code toward the PRD’s future API shape.

Alternative considered:

- Renaming the existing sandbox class and treating it as the final API. Rejected because it keeps UI concerns and runtime concerns too tightly coupled.

### Extract deterministic modules before deeper abstraction

Decision:

- Pull demo presets, grid sizing, and seeded particle generation into standalone modules.

Rationale:

- These are the easiest stable surfaces to test first.
- They reduce the amount of logic hidden inside the runtime class.

Alternative considered:

- Writing tests directly against the current monolithic sandbox. Rejected because the GPU runtime path makes those tests more brittle and less informative.

### Use Vitest for units and Playwright for smoke coverage

Decision:

- Add Vitest for fast deterministic tests and Playwright for a single browser smoke path that validates the live shell.

Rationale:

- This matches the project shape: most logic is not component-framework specific, but the demo shell still needs browser-level verification.

Alternative considered:

- Relying on build-only verification. Rejected because it does not prove the shell loads or the demos remain exposed in a browser.

### Keep the live demo shell first-class

Decision:

- Extend the existing interface with a visible demo preset strip instead of hiding scenes behind route changes or secondary pages.

Rationale:

- The user asked for demos to stay visible at all times.
- A single persistent shell is also a better fit for a simulation lab than a page-per-demo structure.

Alternative considered:

- Splitting each preset into a separate page. Rejected because it increases navigation overhead and weakens the “always-on” sandbox experience.

## Risks / Trade-offs

- [Abstraction drift] → Keep `AetherWorld` intentionally thin and centered on orchestration, not new solver behavior.
- [Test brittleness in browser smoke coverage] → Use a small smoke test focused on stable UI contracts rather than visual pixel equality for every change.
- [Preset switching could hide rebuild cost] → Make particle-count rebuilds explicit in the facade and status messaging.
- [Refactor churn around runtime internals] → Move deterministic code out first and keep the existing GPU pipelines intact.

## Migration Plan

1. Add test tooling and define failing tests for deterministic modules and the demo shell contract.
2. Extract deterministic modules and introduce the world facade.
3. Rewire the app shell to use demo presets and the world facade.
4. Run unit tests, browser smoke tests, and the production build.

Rollback:

- The change can be reverted by dropping the new engine layer and test tooling while restoring the original direct sandbox usage in `src/main.ts`.

## Open Questions

- Whether Playwright should become part of every local default install or remain an optional verification dependency for CI and release checks.
- How aggressively the next iteration should move from `AetherWorld` toward the full `Aether.World` / `Aether.ParticleField` public API shape.
