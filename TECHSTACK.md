# TECHSTACK.md

## Decision Summary

Project Aether should start with a deliberately small stack for Phase 1:

- Raw WebGPU for compute and rendering
- WGSL for shader authoring
- TypeScript for orchestration and API design
- Vite for local development and production bundling

That gives the project direct control over memory layout, bind groups, buffer ownership, and frame orchestration before adding higher-level abstractions.

## Current Stack

| Layer | Choice | Why it is in the repo now |
| --- | --- | --- |
| Build tool | Vite 8 | Minimal setup, fast dev server, simple static output, good fit for a browser-first compute sandbox |
| Language | TypeScript 6 | Strong typings for orchestration code and future public API surfaces |
| GPU typings | `@webgpu/types` | Gives current TS coverage for WebGPU interfaces |
| GPU API | WebGPU | Required for compute + render pipelines and GPU buffer ownership |
| Shader language | WGSL | Native shader language for WebGPU |
| UI layer | Vanilla TS + HTML + CSS | Keeps Phase 1 focused on engine proof instead of framework complexity |
| State model | In-memory controller objects | Enough for a small sandbox without introducing state libraries |

## Why Not React or Next.js First

The engine problem is not a routing problem, SSR problem, or CMS problem. Phase 1 is about proving GPU residency, compute scheduling, and buffer interoperability. A framework-first choice would add structure around the shell, but not solve the hard part of the engine.

React can still be introduced later for:

- a visual node editor
- asset tooling
- diagnostics dashboards
- documentation and demos

It is not necessary for validating the engine architecture.

## Why Raw WebGPU First

Raw WebGPU is the right first move because Aether needs firsthand control over:

- storage buffer layout
- ping-pong buffer ownership
- bind group topology
- dispatch sizing
- render/compute pass sequencing
- GPU-side neighborhood structures

If these constraints are hidden too early, the engine can become hard to reason about when performance work starts.

## Where TypeGPU Fits

TypeGPU is promising and worth revisiting. Its current positioning is as a type-safe abstraction over WebGPU that still leaves room for low-level control. That makes it a strong candidate for:

- safer buffer schema definitions
- future developer-facing APIs
- typed interop between engine modules

For this repo, it is intentionally deferred until the low-level engine shape stabilizes. The current prototype benefits more from explicit control than from another abstraction layer.

## Future Stack Additions

### Near Term

- Vitest for low-level math and layout tests
- Playwright for browser capability and smoke tests
- lightweight perf instrumentation

### Mid Term

- TypeGPU for typed resource definitions if it reduces boilerplate without hiding critical GPU mechanics
- a demo shell with React if the control surface grows
- worker-based orchestration for off-main-thread scheduling

### Long Term

- Zig or Rust/WASM only where it materially improves packing, asset preprocessing, or offline compilation workflows
- Three.js or a custom render bridge for shared-buffer scene integration

## Version Snapshot

Resolved from npm on `2026-04-02`:

- `vite@8.0.3`
- `typescript@6.0.2`
- `@webgpu/types@0.1.69`

## External References

- MDN says WebGPU is not Baseline and is secure-context only: <https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API>
- Vite docs position Vite as a fast, lean build tool for modern web projects and document `npm install -D vite` / `npx vite`: <https://vite.dev/guide/>
- GPUWeb documents WGSL memory layout and alignment constraints, which matter directly for Aether buffer packing: <https://gpuweb.github.io/gpuweb/wgsl/>
- TypeGPU explains its goal as a type-safe abstraction over WebGPU without removing low-level intent: <https://docs.swmansion.com/TypeGPU/why-typegpu/>
