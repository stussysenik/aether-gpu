# DESIGN.md

## Product Design Direction

Aether should feel like a systems product, not a generic dashboard. The UI needs to communicate three things immediately:

- this is GPU-native
- this is interactive
- this is a foundation for a larger engine

The current visual direction uses a dark atmospheric field, cold-blue technical accents, and warm ignition highlights. That combination avoids the default neon-purple WebGPU aesthetic and makes the interface feel more like instrumentation around a live compute surface.

## Experience Goals

### 1. The simulation is the hero

The canvas owns the page. Controls are secondary and should never dominate the viewport.

### 2. Tuning should feel immediate

Every important control should update the running solver in place unless the change requires buffer rebuilds.

### 3. Technical credibility matters

The interface should expose real runtime facts like particle count, grid resolution, and adapter information so the product feels measurable instead of decorative.

### 4. The docs should stay close to the demo

This repo is part product thesis and part technical prototype. The docs are first-class artifacts, not afterthoughts.

## UI Structure

### Hero

- Product framing
- current phase
- one-line explanation of the compute-to-render story

### Simulation Viewport

- live canvas
- run status
- short operational hint

### Telemetry Panel

- FPS
- frame time
- particle count
- spatial grid size
- adapter details

### Control Panel

- particle count
- gravity
- collision strength
- cursor force
- damping
- bounce
- interaction radius
- point scale

### Doc Panel

- direct access to repo strategy docs

## System Design Notes

### Particle Data Layout

The current particle struct is optimized for straightforward storage-buffer access:

- `position: vec2<f32>`
- `velocity: vec2<f32>`
- `tint: vec3<f32>`
- `radius: f32`

That yields a clean `32-byte` particle stride.

### Frame Pipeline

Each frame uses four GPU stages:

1. Grid clear
2. Grid build
3. Simulation
4. Render

This is the first meaningful expression of the PRD’s layered compute model.

### Buffer Strategy

- Particle buffers are ping-ponged.
- Grid buffers are rebuilt when canvas dimensions change.
- Render consumes the output simulation buffer directly.

That is the central zero-copy design choice in the prototype.

## What the Current Design Does Not Solve Yet

- multi-scene workflows
- authored emitters and constraints
- rigid body inspection tools
- fluid debugging overlays
- graceful degradation UI
- performance history and GPU timing overlays

Those should arrive only after the engine contract is more stable.
