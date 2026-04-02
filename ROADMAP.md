# ROADMAP.md

## Status

Current state on `2026-04-02`: Phase 1A is underway and the repo now contains a working browser sandbox plus the core planning docs.

## Phase 1A

### Goal

Prove a browser-based zero-copy simulation/render loop with WebGPU.

### Deliverables

- WebGPU capability detection
- GPU particle storage buffers
- GPU spatial grid build pass
- GPU solver pass
- direct GPU render from simulation output
- runtime controls and telemetry

### Exit Criteria

- the demo runs without CPU readback in the frame loop
- particle count can be rebuilt live
- the repo has clear technical docs and a reproducible local setup

## Phase 1B

### Goal

Turn the sandbox into a reusable engine core instead of a single app file flow.

### Deliverables

- `Aether.World`
- `Aether.ParticleField`
- simulation module registry
- diagnostics hooks
- benchmark scenes
- automated smoke tests

### Exit Criteria

- a second demo can be built on the same engine core
- engine setup is possible without editing internal runtime files

## Phase 2

### Goal

Design the first public developer API.

### Deliverables

- declarative world configuration
- lifecycle management
- stable typed configuration objects
- event and readback boundaries
- docs and examples for third-party users

### Exit Criteria

- a developer can create a world with minimal boilerplate
- engine concepts map cleanly to public API concepts

## Phase 3

### Goal

Add rigid-body support inside the shared compute architecture.

### Deliverables

- body shapes and constraints
- broad-phase reuse of the shared grid
- narrow-phase collision experiments
- mixed particle/body scenes

## Phase 4

### Goal

Introduce fluid simulation into the same engine framework.

### Deliverables

- SPH or related fluid solver passes
- shared particle/grid infrastructure
- mixed-scene examples

## Cross-Cutting Work

- performance benchmarking across hardware tiers
- graceful degradation heuristics
- memory layout documentation
- testing strategy for browser/GPU capability differences
- future TypeGPU evaluation
