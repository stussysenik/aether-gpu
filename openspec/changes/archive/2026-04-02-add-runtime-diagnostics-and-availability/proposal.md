## Why

The sandbox now has a stronger engine boundary, but it still behaves like a best-case-path demo: if WebGPU is unavailable or boot fails, the shell degrades into a generic status message, and even when it works there is no clear diagnostics surface that explains what mode the app is running in. The next slice should make the app explain itself at runtime and fail in a deliberate, reviewable way.

## What Changes

- Add a runtime diagnostics surface that summarizes active preset, boot mode, support state, adapter information, and performance classification.
- Add a graceful availability overlay for unsupported or failed WebGPU boot states.
- Add a forced fallback query mode so unsupported-state UI can be exercised in tests and design review without changing the environment.
- Extend browser smoke coverage so both the live shell and the fallback shell are verified automatically.

## Capabilities

### New Capabilities

- `runtime-diagnostics`: A deterministic diagnostics layer that derives user-facing runtime state from support status, active preset, telemetry, and boot outcome.
- `availability-overlay`: A graceful fallback overlay that preserves the shell and gives a clear explanation when the app cannot start a live WebGPU world.

### Modified Capabilities

- `quality-verification`: Browser smoke coverage expands to verify the normal live shell and the forced fallback mode.

## Impact

- Affects `src/main.ts` and the live shell layout.
- Adds deterministic engine-side utility modules for diagnostics and boot-mode handling.
- Extends Playwright coverage and adds new unit tests.
