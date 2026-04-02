## ADDED Requirements

### Requirement: Repository verification runs in GitHub Actions
The repository SHALL define a GitHub Actions workflow that executes the existing verification commands on pushes and pull requests to the main branch.

#### Scenario: A push updates the repository
- **WHEN** code is pushed to the repository or proposed through a pull request against `main`
- **THEN** GitHub Actions runs typecheck, build, and test verification for the project
