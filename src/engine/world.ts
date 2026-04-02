import { AetherSandbox } from "../aether-sandbox";
import { getDefaultDemoPreset, getDemoPresetById } from "./demo-presets";
import type { DemoPreset, SandboxCallbacks, SandboxSettings } from "./types";

type CreateWorldOptions = {
  canvas: HTMLCanvasElement;
  callbacks?: SandboxCallbacks;
  presetId?: string;
};

function clonePreset(preset: DemoPreset): DemoPreset {
  return {
    ...preset,
    settings: { ...preset.settings },
  };
}

export class AetherWorld {
  private constructor(
    private readonly sandbox: AetherSandbox,
    private activePreset: DemoPreset,
  ) {}

  static async create({
    canvas,
    callbacks,
    presetId,
  }: CreateWorldOptions): Promise<AetherWorld> {
    const preset =
      (presetId ? getDemoPresetById(presetId) : null) ?? getDefaultDemoPreset();
    const sandbox = await AetherSandbox.create(
      canvas,
      preset.settings,
      callbacks,
      preset.seed,
    );

    return new AetherWorld(sandbox, preset);
  }

  start(): void {
    this.sandbox.start();
  }

  destroy(): void {
    this.sandbox.destroy();
  }

  setPaused(paused: boolean): void {
    this.sandbox.setPaused(paused);
  }

  updateSettings(partial: Partial<SandboxSettings>): void {
    this.activePreset = {
      ...this.activePreset,
      settings: {
        ...this.activePreset.settings,
        ...partial,
      },
    };
    this.sandbox.updateSettings(partial);
  }

  rebuild(particleCount: number, seed?: number): void {
    this.activePreset = {
      ...this.activePreset,
      settings: {
        ...this.activePreset.settings,
        particleCount,
      },
    };
    this.sandbox.rebuild(particleCount, seed);
  }

  reseed(seed?: number): void {
    this.sandbox.randomizeSeed(seed);
  }

  applyPresetById(id: string): DemoPreset | null {
    const preset = getDemoPresetById(id);
    if (!preset) {
      return null;
    }

    this.applyPreset(preset);
    return this.getActivePreset();
  }

  getActivePreset(): DemoPreset {
    return clonePreset(this.activePreset);
  }

  private applyPreset(preset: DemoPreset): void {
    const nextPreset = clonePreset(preset);
    const particleCountChanged =
      nextPreset.settings.particleCount !== this.activePreset.settings.particleCount;

    this.activePreset = nextPreset;
    this.sandbox.updateSettings(nextPreset.settings);

    if (particleCountChanged) {
      this.sandbox.rebuild(nextPreset.settings.particleCount, nextPreset.seed);
      return;
    }

    this.sandbox.randomizeSeed(nextPreset.seed);
  }
}
