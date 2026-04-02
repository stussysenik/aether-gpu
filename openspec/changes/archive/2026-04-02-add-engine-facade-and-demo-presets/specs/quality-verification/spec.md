## ADDED Requirements

### Requirement: Deterministic engine utilities are unit tested
The project SHALL extract deterministic engine utilities into modules that can be validated with automated unit tests outside the browser render loop.

#### Scenario: Validating deterministic utility behavior
- **WHEN** the unit test suite runs
- **THEN** it verifies deterministic engine utility behavior such as preset lookup, grid sizing, or seeded particle generation

### Requirement: The live demo shell has browser smoke coverage
The project SHALL provide an automated browser smoke test for the demo shell that verifies the application loads and exposes the live demo controls.

#### Scenario: Loading the demo shell
- **WHEN** the browser smoke test opens the application
- **THEN** it verifies that the simulation shell renders and that the demo controls are visible for interaction
