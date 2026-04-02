# runtime-diagnostics Specification

## Purpose
TBD - created by archiving change add-runtime-diagnostics-and-availability. Update Purpose after archive.
## Requirements
### Requirement: Runtime diagnostics summarize the current application state
The application SHALL derive a runtime diagnostics snapshot that includes boot mode, support state, active preset identity, adapter label when available, and a user-facing performance classification.

#### Scenario: Deriving diagnostics for a running world
- **WHEN** the shell has an active world, telemetry, and an active preset
- **THEN** the diagnostics snapshot reports the running boot mode, the active preset, the adapter label, and a performance classification derived from live frame rate

### Requirement: Runtime diagnostics remain meaningful in fallback mode
The application SHALL produce a diagnostics snapshot even when the world cannot start, so the shell can explain its current mode without relying on the GPU runtime being active.

#### Scenario: Deriving diagnostics for fallback mode
- **WHEN** the shell boots into fallback mode because support is missing, fallback is forced, or world creation fails
- **THEN** the diagnostics snapshot reports fallback mode, a user-facing availability message, and no false “running” status

