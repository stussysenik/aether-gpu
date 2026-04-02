# demo-presets Specification

## Purpose
TBD - created by archiving change add-engine-facade-and-demo-presets. Update Purpose after archive.
## Requirements
### Requirement: Demo presets define reusable live scenes
The system SHALL define a catalog of named demo presets, where each preset includes an identifier, display metadata, and a complete set of simulation settings needed to run the scene.

#### Scenario: Reading the demo catalog
- **WHEN** application code requests the available demo presets
- **THEN** it receives a stable list of preset definitions that can be rendered directly by the UI

### Requirement: Demo presets remain continuously accessible
The application SHALL expose the available demo presets in the live shell so a user can switch between scenes without leaving the running app.

#### Scenario: Switching the active demo
- **WHEN** the user activates a different demo preset in the application shell
- **THEN** the shell applies that preset to the current world and updates the visible active-state controls

