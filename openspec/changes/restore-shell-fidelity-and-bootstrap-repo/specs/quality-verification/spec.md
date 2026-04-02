## MODIFIED Requirements

### Requirement: Deterministic engine utilities are unit tested
The project SHALL extract deterministic engine utilities into modules that can be validated with automated unit tests outside the browser render loop, including utilities that stabilize runtime scheduling behavior.

#### Scenario: Validating deterministic utility behavior
- **WHEN** the unit test suite runs
- **THEN** it verifies deterministic engine utility behavior such as preset lookup, grid sizing, seeded particle generation, or resize scheduling
