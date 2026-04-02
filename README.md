# Project Aether

Project Aether is a browser-native simulation engine prototype built around one non-negotiable rule: simulation data stays on the GPU. The current repo implements a Phase 1 sandbox that uses WebGPU compute passes for spatial binning and particle solving, then renders directly from the resulting GPU buffer without CPU readback.

## What Exists Today

- A Vite + TypeScript application focused on a WebGPU-first runtime.
- A 2D particle sandbox with:
  - GPU-resident particle buffers
  - GPU grid construction for neighborhood lookup
  - GPU solver pass for motion, separation, and pointer force
  - zero-copy render interop from the simulation buffer
- An operator panel for tuning particle count, gravity, damping, bounce, interaction radius, and render scale.
- Foundational product and architecture docs for the next build phases.

## Why This Matters

Traditional browser physics stacks tend to split simulation and rendering across CPU, JS, WASM, and GPU boundaries. Aether is trying to collapse that cost by moving the hot loop fully into WebGPU compute and treating the CPU as orchestration only.

## Local Development

### Prerequisites

- Node.js `20.19+` is the documented minimum for Vite 8.
- A recent browser with WebGPU enabled.

### Commands

```bash
npm install
npm run dev
```

Vite serves the app on `http://localhost:5173` by default.

### Production Build

```bash
npm run build
npm run preview
```

## Current Architecture

### Runtime Flow

1. Seed particle data once from TypeScript.
2. Upload particle data into GPU storage buffers.
3. Clear the grid-count buffer on the GPU.
4. Build a spatial grid on the GPU using atomics.
5. Run the simulation solver on the GPU into the next particle buffer.
6. Render directly from that output particle buffer.
7. Swap buffers and repeat.

### Core Files

- `PRD.md`: original product framing.
- `src/aether-sandbox.ts`: device orchestration, buffer lifecycle, frame loop.
- `src/shaders.ts`: WGSL compute and render shaders.
- `src/main.ts`: application shell and control bindings.
- `src/styles.css`: visual system and layout.

## Project Status

This repository is at Phase 1A, not full engine maturity. The current build proves the zero-copy browser loop and the layered architecture shape, but it is not yet the generalized engine described in the PRD. Missing pieces include a formal developer API, richer rigid body support, fluid solvers, deeper profiling, and fallback/degradation logic.

## Research Snapshot

The stack decisions in this repo were based on current official docs and current registry versions as of `2026-04-02`.

- WebGPU API on MDN: <https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API>
- GPUWeb / WGSL spec: <https://gpuweb.github.io/gpuweb/> and <https://gpuweb.github.io/gpuweb/wgsl/>
- Vite guide: <https://vite.dev/guide/>
- TypeGPU docs: <https://docs.swmansion.com/TypeGPU/why-typegpu/>

Registry snapshot used for this repo:

- `vite`: `8.0.3`
- `typescript`: `6.0.2`
- `@webgpu/types`: `0.1.69`

## Next Recommended Step

Build a proper engine boundary around the current sandbox:

- `Aether.World`
- `Aether.ParticleField`
- `Aether.RenderBridge`
- `Aether.Diagnostics`

That keeps the current proof-of-concept useful while making future rigid-body and fluid work additive instead of rewrite-heavy.
