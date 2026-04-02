# engine-facade Specification

## Purpose
TBD - created by archiving change add-engine-facade-and-demo-presets. Update Purpose after archive.
## Requirements
### Requirement: World facade manages the simulation lifecycle
The system SHALL provide a reusable world facade that creates the simulation runtime for a canvas, starts rendering, pauses simulation, resumes simulation, rebuilds buffers when required, and destroys GPU resources when the world is disposed.

#### Scenario: Creating and controlling a world
- **WHEN** application code creates a world facade with a target canvas and initial settings
- **THEN** the world facade initializes the simulation runtime and exposes lifecycle controls without requiring the caller to access low-level buffer orchestration directly

#### Scenario: Applying a preset with structural changes
- **WHEN** application code applies a preset whose particle count differs from the currently active settings
- **THEN** the world facade rebuilds the simulation resources and keeps the runtime interactive from the same application shell

### Requirement: World facade forwards operational signals
The system SHALL allow callers to subscribe to status and telemetry updates through the world facade so the UI can remain decoupled from low-level runtime implementation details.

#### Scenario: Receiving runtime telemetry
- **WHEN** the simulation runtime emits telemetry or status updates
- **THEN** the world facade forwards those updates through its public callback interface

