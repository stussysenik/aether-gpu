## 1. Test Harness

- [x] 1.1 Add Vitest and Playwright tooling with scripts and baseline configuration for unit and browser smoke tests.
- [x] 1.2 Write failing automated tests for deterministic engine utilities and for the live demo shell contract.

## 2. Engine Structure

- [x] 2.1 Extract deterministic engine modules for preset definitions, preset lookup, grid sizing, and seeded particle creation.
- [x] 2.2 Introduce a thin world facade that wraps sandbox lifecycle, forwards telemetry, and applies presets or rebuilds when needed.

## 3. Live Demo Shell

- [x] 3.1 Refactor the application shell to render an always-visible demo preset strip and route controls through the world facade.
- [x] 3.2 Keep status, telemetry, and existing tuning controls working after the refactor.

## 4. Verification

- [x] 4.1 Run unit tests, browser smoke tests, and the production build.
- [x] 4.2 Capture a current demo screenshot artifact so the live shell can be reviewed visually.
