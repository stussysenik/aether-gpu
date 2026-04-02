import {
  buildGridShader,
  clearGridShader,
  renderShader,
  simulateShader,
} from "./shaders";
import {
  computeGridMetrics,
  DEFAULT_CELL_SIZE,
  DEFAULT_MAX_PARTICLES_PER_CELL,
} from "./engine/grid";
import { PARTICLE_FLOAT_STRIDE, createParticleSeed } from "./engine/seed";
import { createResizeCoalescer } from "./engine/resize-coalescer";
import type {
  SandboxCallbacks,
  SandboxSettings,
} from "./engine/types";

const PARTICLE_STRIDE = PARTICLE_FLOAT_STRIDE * Float32Array.BYTES_PER_ELEMENT;
const UNIFORM_BUFFER_SIZE = 64;
const WORKGROUP_SIZE = 64;
const OFFSCREEN_CURSOR = -1e5;

export class AetherSandbox {
  private readonly canvas: HTMLCanvasElement;
  private readonly callbacks: SandboxCallbacks;
  private readonly context: GPUCanvasContext;
  private readonly device: GPUDevice;
  private readonly adapterName: string;
  private readonly format: GPUTextureFormat;
  private readonly uniformBuffer: GPUBuffer;
  private readonly uniformBytes = new ArrayBuffer(UNIFORM_BUFFER_SIZE);
  private readonly uniformFloats = new Float32Array(this.uniformBytes);
  private readonly uniformView = new DataView(this.uniformBytes);
  private readonly clearPipeline: GPUComputePipeline;
  private readonly buildGridPipeline: GPUComputePipeline;
  private readonly simulatePipeline: GPUComputePipeline;
  private readonly renderPipeline: GPURenderPipeline;
  private readonly resizeObserver: ResizeObserver;
  private readonly resizeCoalescer = createResizeCoalescer(() => {
    this.flushResize();
  });
  private readonly pointer = { x: OFFSCREEN_CURSOR, y: OFFSCREEN_CURSOR };

  private settings: SandboxSettings;
  private particleBuffers: [GPUBuffer, GPUBuffer] | null = null;
  private cellCountsBuffer: GPUBuffer | null = null;
  private cellParticlesBuffer: GPUBuffer | null = null;
  private clearGridBindGroup: GPUBindGroup | null = null;
  private buildGridBindGroups: [GPUBindGroup, GPUBindGroup] | null = null;
  private simulateBindGroups: [GPUBindGroup, GPUBindGroup] | null = null;
  private renderBindGroups: [GPUBindGroup, GPUBindGroup] | null = null;
  private currentParticleSet = 0;
  private animationFrame = 0;
  private running = false;
  private paused = false;
  private lastFrameTime = performance.now();
  private fps = 0;
  private lastTelemetryAt = 0;
  private gridWidth = 1;
  private gridHeight = 1;
  private cellCount = 1;
  private currentSeed = 1;

  private constructor(
    canvas: HTMLCanvasElement,
    context: GPUCanvasContext,
    device: GPUDevice,
    adapterName: string,
    format: GPUTextureFormat,
    settings: SandboxSettings,
    callbacks: SandboxCallbacks,
  ) {
    this.canvas = canvas;
    this.context = context;
    this.device = device;
    this.adapterName = adapterName;
    this.format = format;
    this.settings = settings;
    this.callbacks = callbacks;
    this.uniformBuffer = this.device.createBuffer({
      label: "Aether uniforms",
      size: UNIFORM_BUFFER_SIZE,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    this.clearPipeline = this.device.createComputePipeline({
      label: "Aether clear grid pipeline",
      layout: "auto",
      compute: {
        module: this.device.createShaderModule({ code: clearGridShader }),
        entryPoint: "main",
      },
    });
    this.buildGridPipeline = this.device.createComputePipeline({
      label: "Aether build grid pipeline",
      layout: "auto",
      compute: {
        module: this.device.createShaderModule({ code: buildGridShader }),
        entryPoint: "main",
      },
    });
    this.simulatePipeline = this.device.createComputePipeline({
      label: "Aether simulate pipeline",
      layout: "auto",
      compute: {
        module: this.device.createShaderModule({ code: simulateShader }),
        entryPoint: "main",
      },
    });
    this.renderPipeline = this.device.createRenderPipeline({
      label: "Aether render pipeline",
      layout: "auto",
      vertex: {
        module: this.device.createShaderModule({ code: renderShader }),
        entryPoint: "vertexMain",
      },
      fragment: {
        module: this.device.createShaderModule({ code: renderShader }),
        entryPoint: "fragmentMain",
        targets: [
          {
            format: this.format,
            blend: {
              color: {
                srcFactor: "src-alpha",
                dstFactor: "one-minus-src-alpha",
                operation: "add",
              },
              alpha: {
                srcFactor: "one",
                dstFactor: "one-minus-src-alpha",
                operation: "add",
              },
            },
          },
        ],
      },
      primitive: {
        topology: "triangle-list",
      },
    });

    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerLeave = this.handlePointerLeave.bind(this);
    this.handleFrame = this.handleFrame.bind(this);
    this.requestResize = this.requestResize.bind(this);
    this.canvas.addEventListener("pointermove", this.handlePointerMove);
    this.canvas.addEventListener("pointerleave", this.handlePointerLeave);
    this.resizeObserver = new ResizeObserver(this.requestResize);
    this.resizeObserver.observe(this.canvas);
  }

  static async create(
    canvas: HTMLCanvasElement,
    settings: SandboxSettings,
    callbacks: SandboxCallbacks = {},
    initialSeed = 1,
  ): Promise<AetherSandbox> {
    if (!("gpu" in navigator)) {
      throw new Error("WebGPU is not available in this browser.");
    }

    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      throw new Error("A compatible GPU adapter was not found.");
    }

    const device = await adapter.requestDevice();
    const context = canvas.getContext("webgpu");
    if (!context) {
      throw new Error("The browser did not provide a WebGPU canvas context.");
    }

    const adapterInfo = "info" in adapter ? adapter.info : undefined;
    const adapterName =
      [
        adapterInfo?.vendor,
        adapterInfo?.architecture,
        adapterInfo?.device,
      ]
        .filter(Boolean)
        .join(" / ") || "WebGPU adapter";

    const sandbox = new AetherSandbox(
      canvas,
      context,
      device,
      adapterName,
      navigator.gpu.getPreferredCanvasFormat(),
      settings,
      callbacks,
    );

    sandbox.configureContext();
    sandbox.recreateGridResources();
    sandbox.recreateParticleResources(settings.particleCount, initialSeed);
    sandbox.writeUniforms(1 / 60);
    sandbox.reportTelemetry(true);

    void device.lost.then((info) => {
      sandbox.callbacks.onStatus?.(`Device lost: ${info.message}`);
    });

    return sandbox;
  }

  start(): void {
    if (this.running) {
      return;
    }

    this.running = true;
    this.lastFrameTime = performance.now();
    this.animationFrame = requestAnimationFrame(this.handleFrame);
  }

  destroy(): void {
    this.running = false;
    cancelAnimationFrame(this.animationFrame);
    this.resizeObserver.disconnect();
    this.resizeCoalescer.dispose();
    this.canvas.removeEventListener("pointermove", this.handlePointerMove);
    this.canvas.removeEventListener("pointerleave", this.handlePointerLeave);
    this.particleBuffers?.forEach((buffer) => buffer.destroy());
    this.cellCountsBuffer?.destroy();
    this.cellParticlesBuffer?.destroy();
    this.uniformBuffer.destroy();
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    this.reportTelemetry(true);
  }

  updateSettings(partial: Partial<SandboxSettings>): void {
    this.settings = {
      ...this.settings,
      ...partial,
    };
  }

  rebuild(particleCount: number, seed: number = this.currentSeed): void {
    this.settings = {
      ...this.settings,
      particleCount,
    };
    this.recreateParticleResources(particleCount, seed);
    this.callbacks.onStatus?.(`Rebuilt sandbox with ${particleCount.toLocaleString()} particles.`);
    this.reportTelemetry(true);
  }

  randomizeSeed(seed = Math.floor(Math.random() * 0xffffffff)): void {
    this.recreateParticleResources(this.settings.particleCount, seed);
    this.callbacks.onStatus?.("Reseeded the particle field.");
    this.reportTelemetry(true);
  }

  private requestResize(): void {
    this.resizeCoalescer.request();
  }

  private flushResize(): void {
    const resized = this.resizeCanvasToDisplaySize();
    if (!resized) {
      return;
    }

    this.configureContext();
    this.recreateGridResources();
    this.rebindResources();
    this.reportTelemetry(true);
  }

  private configureContext(): void {
    this.resizeCanvasToDisplaySize();
    this.context.configure({
      device: this.device,
      format: this.format,
      alphaMode: "premultiplied",
      usage: GPUTextureUsage.RENDER_ATTACHMENT,
    });
  }

  private resizeCanvasToDisplaySize(): boolean {
    const devicePixelRatio = window.devicePixelRatio || 1;
    const nextWidth = Math.max(1, Math.floor(this.canvas.clientWidth * devicePixelRatio));
    const nextHeight = Math.max(1, Math.floor(this.canvas.clientHeight * devicePixelRatio));

    if (this.canvas.width === nextWidth && this.canvas.height === nextHeight) {
      return false;
    }

    this.canvas.width = nextWidth;
    this.canvas.height = nextHeight;
    return true;
  }

  private recreateGridResources(): void {
    const grid = computeGridMetrics({
      cellSize: DEFAULT_CELL_SIZE,
      height: this.canvas.height,
      width: this.canvas.width,
    });
    this.gridWidth = grid.gridWidth;
    this.gridHeight = grid.gridHeight;
    this.cellCount = grid.cellCount;

    this.cellCountsBuffer?.destroy();
    this.cellParticlesBuffer?.destroy();

    this.cellCountsBuffer = this.device.createBuffer({
      label: "Aether cell counts",
      size: this.cellCount * Uint32Array.BYTES_PER_ELEMENT,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    this.cellParticlesBuffer = this.device.createBuffer({
      label: "Aether cell particle indices",
      size:
        this.cellCount *
        DEFAULT_MAX_PARTICLES_PER_CELL *
        Uint32Array.BYTES_PER_ELEMENT,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    this.clearGridBindGroup = this.device.createBindGroup({
      label: "Aether clear grid bind group",
      layout: this.clearPipeline.getBindGroupLayout(0),
      entries: [
        {
          binding: 0,
          resource: {
            buffer: this.cellCountsBuffer,
          },
        },
      ],
    });
  }

  private recreateParticleResources(
    particleCount: number,
    seed: number = this.currentSeed,
  ): void {
    this.particleBuffers?.forEach((buffer) => buffer.destroy());
    this.currentSeed = seed;

    const particleBufferUsage =
      GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST;
    this.particleBuffers = [
      this.device.createBuffer({
        label: "Aether particles A",
        size: particleCount * PARTICLE_STRIDE,
        usage: particleBufferUsage,
      }),
      this.device.createBuffer({
        label: "Aether particles B",
        size: particleCount * PARTICLE_STRIDE,
        usage: particleBufferUsage,
      }),
    ];

    const seededParticles = createParticleSeed({
      count: particleCount,
      height: this.canvas.height,
      seed: this.currentSeed,
      width: this.canvas.width,
    });
    this.device.queue.writeBuffer(this.particleBuffers[0], 0, seededParticles);
    this.device.queue.writeBuffer(this.particleBuffers[1], 0, seededParticles);
    this.currentParticleSet = 0;
    this.rebindResources();
  }

  private rebindResources(): void {
    if (!this.particleBuffers || !this.cellCountsBuffer || !this.cellParticlesBuffer) {
      return;
    }

    this.buildGridBindGroups = [
      this.device.createBindGroup({
        label: "Aether build grid A",
        layout: this.buildGridPipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: this.particleBuffers[0] } },
          { binding: 1, resource: { buffer: this.cellCountsBuffer } },
          { binding: 2, resource: { buffer: this.cellParticlesBuffer } },
          { binding: 3, resource: { buffer: this.uniformBuffer } },
        ],
      }),
      this.device.createBindGroup({
        label: "Aether build grid B",
        layout: this.buildGridPipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: this.particleBuffers[1] } },
          { binding: 1, resource: { buffer: this.cellCountsBuffer } },
          { binding: 2, resource: { buffer: this.cellParticlesBuffer } },
          { binding: 3, resource: { buffer: this.uniformBuffer } },
        ],
      }),
    ];
    this.simulateBindGroups = [
      this.device.createBindGroup({
        label: "Aether simulate A->B",
        layout: this.simulatePipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: this.particleBuffers[0] } },
          { binding: 1, resource: { buffer: this.particleBuffers[1] } },
          { binding: 2, resource: { buffer: this.cellCountsBuffer } },
          { binding: 3, resource: { buffer: this.cellParticlesBuffer } },
          { binding: 4, resource: { buffer: this.uniformBuffer } },
        ],
      }),
      this.device.createBindGroup({
        label: "Aether simulate B->A",
        layout: this.simulatePipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: this.particleBuffers[1] } },
          { binding: 1, resource: { buffer: this.particleBuffers[0] } },
          { binding: 2, resource: { buffer: this.cellCountsBuffer } },
          { binding: 3, resource: { buffer: this.cellParticlesBuffer } },
          { binding: 4, resource: { buffer: this.uniformBuffer } },
        ],
      }),
    ];
    this.renderBindGroups = [
      this.device.createBindGroup({
        label: "Aether render A",
        layout: this.renderPipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: this.particleBuffers[0] } },
          { binding: 1, resource: { buffer: this.uniformBuffer } },
        ],
      }),
      this.device.createBindGroup({
        label: "Aether render B",
        layout: this.renderPipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: this.particleBuffers[1] } },
          { binding: 1, resource: { buffer: this.uniformBuffer } },
        ],
      }),
    ];
  }

  private writeUniforms(deltaTime: number): void {
    this.uniformFloats[0] = deltaTime;
    this.uniformFloats[1] = this.settings.gravity;
    this.uniformFloats[2] = this.settings.bounce;
    this.uniformFloats[3] = this.settings.damping;
    this.uniformFloats[4] = this.canvas.width;
    this.uniformFloats[5] = this.canvas.height;
    this.uniformFloats[6] = this.pointer.x;
    this.uniformFloats[7] = this.pointer.y;
    this.uniformFloats[8] = this.settings.cursorForce;
    this.uniformFloats[9] = this.settings.collisionStrength;
    this.uniformView.setUint32(40, this.settings.particleCount, true);
    this.uniformView.setUint32(44, this.gridWidth, true);
    this.uniformView.setUint32(48, this.gridHeight, true);
    this.uniformView.setUint32(52, DEFAULT_MAX_PARTICLES_PER_CELL, true);
    this.uniformView.setFloat32(56, this.settings.targetRadius, true);
    this.uniformView.setFloat32(60, this.settings.pointScale, true);
    this.device.queue.writeBuffer(this.uniformBuffer, 0, this.uniformBytes);
  }

  private handleFrame(now: number): void {
    if (!this.running || !this.particleBuffers || !this.clearGridBindGroup || !this.buildGridBindGroups || !this.simulateBindGroups || !this.renderBindGroups) {
      return;
    }

    const deltaSeconds = Math.min((now - this.lastFrameTime) / 1000, 1 / 24);
    this.lastFrameTime = now;
    this.fps = 1 / Math.max(deltaSeconds, 1e-6);
    this.writeUniforms(deltaSeconds);

    const encoder = this.device.createCommandEncoder({
      label: "Aether frame encoder",
    });
    const inputIndex = this.currentParticleSet;
    const outputIndex = inputIndex === 0 ? 1 : 0;
    let renderIndex = inputIndex;

    if (!this.paused) {
      const clearPass = encoder.beginComputePass({
        label: "Aether clear grid pass",
      });
      clearPass.setPipeline(this.clearPipeline);
      clearPass.setBindGroup(0, this.clearGridBindGroup);
      clearPass.dispatchWorkgroups(Math.ceil(this.cellCount / WORKGROUP_SIZE));
      clearPass.end();

      const buildPass = encoder.beginComputePass({
        label: "Aether build grid pass",
      });
      buildPass.setPipeline(this.buildGridPipeline);
      buildPass.setBindGroup(0, this.buildGridBindGroups[inputIndex]);
      buildPass.dispatchWorkgroups(
        Math.ceil(this.settings.particleCount / WORKGROUP_SIZE),
      );
      buildPass.end();

      const simulatePass = encoder.beginComputePass({
        label: "Aether simulate pass",
      });
      simulatePass.setPipeline(this.simulatePipeline);
      simulatePass.setBindGroup(0, this.simulateBindGroups[inputIndex]);
      simulatePass.dispatchWorkgroups(
        Math.ceil(this.settings.particleCount / WORKGROUP_SIZE),
      );
      simulatePass.end();

      renderIndex = outputIndex;
      this.currentParticleSet = outputIndex;
    }

    const renderPass = encoder.beginRenderPass({
      label: "Aether render pass",
      colorAttachments: [
        {
          view: this.context.getCurrentTexture().createView(),
          clearValue: { r: 0.035, g: 0.054, b: 0.094, a: 1 },
          loadOp: "clear",
          storeOp: "store",
        },
      ],
    });
    renderPass.setPipeline(this.renderPipeline);
    renderPass.setBindGroup(0, this.renderBindGroups[renderIndex]);
    renderPass.draw(6, this.settings.particleCount);
    renderPass.end();

    this.device.queue.submit([encoder.finish()]);
    this.reportTelemetry(false);
    this.animationFrame = requestAnimationFrame(this.handleFrame);
  }

  private reportTelemetry(force: boolean): void {
    const now = performance.now();
    if (!force && now - this.lastTelemetryAt < 120) {
      return;
    }

    this.lastTelemetryAt = now;
    this.callbacks.onTelemetry?.({
      fps: this.fps,
      frameTime: this.fps > 0 ? 1000 / this.fps : 0,
      adapterName: this.adapterName,
      gridSize: `${this.gridWidth} × ${this.gridHeight}`,
      particleCount: this.settings.particleCount,
      paused: this.paused,
      status: this.paused ? "Paused" : "Running",
    });
  }

  private handlePointerMove(event: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / Math.max(rect.width, 1);
    const scaleY = this.canvas.height / Math.max(rect.height, 1);
    this.pointer.x = (event.clientX - rect.left) * scaleX;
    this.pointer.y = (event.clientY - rect.top) * scaleY;
  }

  private handlePointerLeave(): void {
    this.pointer.x = OFFSCREEN_CURSOR;
    this.pointer.y = OFFSCREEN_CURSOR;
  }

}
