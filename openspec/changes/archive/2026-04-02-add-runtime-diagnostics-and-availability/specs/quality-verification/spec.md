## MODIFIED Requirements

### Requirement: The live demo shell has browser smoke coverage
The project SHALL provide automated browser smoke coverage for the demo shell that verifies both the default shell and the forced fallback shell.

#### Scenario: Loading the default demo shell
- **WHEN** the browser smoke test opens the application in its default mode
- **THEN** it verifies that the simulation shell renders and that the demo controls are visible for interaction

#### Scenario: Loading the fallback shell
- **WHEN** the browser smoke test opens the application with the forced fallback query parameter
- **THEN** it verifies that the availability overlay renders and that the demo shell remains navigable
