## Context

The app now has a reusable world facade and multiple demo presets, but it still assumes a successful WebGPU boot as the normal view of the product. That leaves two gaps:

- there is no first-class diagnostics layer that explains runtime mode and performance in the UI
- unsupported or failed boots do not produce a deliberate, reviewable shell state

This change improves product resilience without changing the core compute pipeline. The work should stay deterministic where possible so the new behavior can be tested outside the GPU runtime path.

## Goals / Non-Goals

**Goals:**

- Add deterministic diagnostics utilities that translate boot state, preset state, and telemetry into user-facing runtime information.
- Add a visible overlay for fallback mode inside the existing shell.
- Support a forced fallback query parameter for testability and design review.
- Extend smoke coverage to validate both running and fallback shell states.

**Non-Goals:**

- Rework the compute solver or render pipeline.
- Add complex profiling instrumentation such as GPU timestamps.
- Introduce server-side routing or page-based demo separation.

## Decisions

### Use a deterministic diagnostics module

Decision:

- Create a pure diagnostics module that derives runtime snapshot objects and performance labels from known inputs.

Rationale:

- This keeps the logic unit-testable and prevents the UI from accreting ad hoc status formatting.

Alternative considered:

- Formatting diagnostics inline inside `main.ts`. Rejected because it would couple presentation logic to boot/runtime edge cases.

### Add fallback as a shell mode, not a separate page

Decision:

- Keep the existing shell mounted and replace the live viewport state with an overlay when WebGPU is unavailable or boot is forced into fallback.

Rationale:

- This preserves the “demos at all times” requirement and avoids turning an availability edge case into navigation complexity.

Alternative considered:

- Redirecting unsupported sessions to a separate page. Rejected because it fragments the experience and complicates smoke testing.

### Force fallback via query parameter

Decision:

- Support a query parameter that explicitly bypasses world boot and enters fallback mode.

Rationale:

- It gives Playwright and visual review a deterministic path to the unsupported-state UI.

Alternative considered:

- Mocking `navigator.gpu` inside tests. Rejected because it is more brittle and less reflective of the actual boot boundary.

## Risks / Trade-offs

- [Diagnostics drift from real runtime state] → Derive diagnostics from a small structured snapshot, not scattered strings.
- [Fallback mode could mask real boot bugs] → Keep the forced fallback path explicit and separate from genuine runtime errors in messaging.
- [UI density increases] → Keep diagnostics concise and make the viewport remain the visual anchor.

## Migration Plan

1. Add failing tests for diagnostics helpers and fallback shell behavior.
2. Implement diagnostics and boot-mode utilities.
3. Update the shell to show the diagnostics panel and availability overlay.
4. Run unit tests, browser smoke tests, and refresh the screenshot artifact.

## Open Questions

- Whether the next diagnostics slice should include lightweight frame-history sparklines or keep the panel strictly textual for now.
