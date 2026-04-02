# VISION.md

## The Bet

Project Aether is betting that web simulation tooling is still structurally behind the hardware now sitting in laptops, desktops, and mobile devices. Browsers can increasingly access modern GPU pipelines, but the developer experience for reusable compute-native simulation remains fragmented, low-level, and demo-heavy.

The product opportunity is to turn that gap into a usable engine.

## Vision Statement

Aether becomes the browser’s default engine for high-density, compute-native physics and simulation, with a developer API that feels approachable while preserving direct access to GPU performance.

## What Success Looks Like

### For developers

- create large particle, rigid-body, and fluid systems with a small TypeScript API
- avoid CPU round-trips for hot simulation data
- compose simulation and rendering around shared GPU buffers
- profile and tune systems without diving into raw GPU plumbing every time

### For the platform

- prove that the browser is viable for serious simulation workloads
- encourage a new class of GPU-native interactive tools
- bridge creative coding, games, education, data viz, and scientific demos

## Product Principles

### Zero-copy by default

Simulation state should stay GPU-resident unless a developer explicitly asks for readback.

### GPU-first, not GPU-flavored

The GPU is not just an accelerator bolted onto a CPU architecture. It is the core execution model.

### Friendly surface, hard-core internals

The public API must feel approachable. The implementation can stay ruthlessly data-oriented underneath.

### Unified simulation space

Particles, rigid bodies, fluids, and constraints should eventually share infrastructure instead of existing as isolated demos.

## The Long-Term Shape

At maturity, Aether should provide:

- a clean TypeScript API
- reusable compute modules
- render bridges into common web renderers
- diagnostics and profiling tools
- scalable presets for different hardware tiers
- a library of reference scenes and benchmarks

## Immediate Strategic Goal

Do not chase breadth first. Win credibility by making one browser-native compute sandbox feel real, measurable, and architecturally honest. That is what this repo now starts to do.
