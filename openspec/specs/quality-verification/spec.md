# quality-verification Specification

## Purpose
TBD - created by archiving change add-engine-facade-and-demo-presets. Update Purpose after archive.
## Requirements
### Requirement: Deterministic engine utilities are unit tested
The project SHALL extract deterministic engine utilities into modules that can be validated with automated unit tests outside the browser render loop, including utilities that stabilize runtime scheduling behavior.

#### Scenario: Validating deterministic utility behavior
- **WHEN** the unit test suite runs
- **THEN** it verifies deterministic engine utility behavior such as preset lookup, grid sizing, seeded particle generation, or resize scheduling

### Requirement: The live demo shell has browser smoke coverage
The project SHALL provide automated browser smoke coverage for the demo shell that verifies both the default shell and the forced fallback shell.

#### Scenario: Loading the default demo shell
- **WHEN** the browser smoke test opens the application in its default mode
- **THEN** it verifies that the simulation shell renders and that the demo controls are visible for interaction

#### Scenario: Loading the fallback shell
- **WHEN** the browser smoke test opens the application with the forced fallback query parameter
- **THEN** it verifies that the availability overlay renders and that the demo shell remains navigable

