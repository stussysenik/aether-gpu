# availability-overlay Specification

## Purpose
TBD - created by archiving change add-runtime-diagnostics-and-availability. Update Purpose after archive.
## Requirements
### Requirement: The shell renders a graceful availability overlay
The application SHALL render a dedicated availability overlay when a live WebGPU world cannot be created, instead of leaving the viewport in an ambiguous or blank state.

#### Scenario: Displaying fallback guidance
- **WHEN** the shell detects that WebGPU is unavailable or world creation fails during boot
- **THEN** it renders a visible overlay in the viewport with a reason summary and next-step guidance

### Requirement: Fallback mode can be forced for deterministic review
The application SHALL support an explicit forced fallback mode through a query parameter so tests and design review can exercise the unsupported-state shell without changing browser capabilities.

#### Scenario: Forcing fallback mode
- **WHEN** the user opens the application with the forced fallback query parameter
- **THEN** the shell bypasses world creation and renders the availability overlay in a deterministic fallback state

