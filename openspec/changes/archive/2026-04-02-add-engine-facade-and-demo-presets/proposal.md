## Why

The Phase 1 sandbox proves the GPU loop, but the code is still organized like a one-off demo rather than the beginning of an engine. The next step needs to make the sandbox reusable, keep multiple demos instantly accessible, and put automated verification around the pieces that should stay stable as the architecture grows.

## What Changes

- Introduce a small engine-facing facade around the existing sandbox runtime.
- Add live-switchable demo presets so the application can present multiple simulation states from one persistent shell.
- Extract deterministic engine utilities from the current monolith so they can be unit tested.
- Add automated tests for engine configuration behavior and a browser smoke test for the demo shell.

## Capabilities

### New Capabilities

- `engine-facade`: A reusable TypeScript surface for creating, controlling, and reconfiguring a simulation world without coupling the UI directly to low-level sandbox internals.
- `demo-presets`: A set of live-switchable demo scenes that can be applied without leaving the app, so the sandbox remains continuously explorable.
- `quality-verification`: Automated tests for deterministic engine utilities and browser smoke coverage for the live demo shell.

### Modified Capabilities

- None.

## Impact

- Affects `src/` runtime structure and introduces an `engine/` module boundary.
- Adds new development dependencies for test execution and browser-level verification.
- Extends the UI to expose multiple demos without breaking the current Phase 1 sandbox experience.
