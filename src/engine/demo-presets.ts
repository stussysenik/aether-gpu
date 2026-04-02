import type { DemoPreset, SandboxSettings } from "./types";

export const DEFAULT_DEMO_PRESET_ID = "orbital-vortex";

function cloneSettings(settings: SandboxSettings): SandboxSettings {
  return { ...settings };
}

function clonePreset(preset: DemoPreset): DemoPreset {
  return {
    ...preset,
    settings: cloneSettings(preset.settings),
  };
}

export const DEMO_PRESETS: readonly DemoPreset[] = [
  {
    badge: "Orbit",
    id: "orbital-vortex",
    name: "Orbital Vortex",
    seed: 7,
    settings: {
      bounce: 0.88,
      collisionStrength: 0.84,
      cursorForce: 74,
      damping: 0.994,
      gravity: 0.28,
      particleCount: 8192,
      pointScale: 1.15,
      targetRadius: 13.5,
    },
    summary: "Balanced density and pull. This is the baseline compute field.",
  },
  {
    badge: "Fall",
    id: "rain-curtain",
    name: "Rain Curtain",
    seed: 19,
    settings: {
      bounce: 0.52,
      collisionStrength: 0.48,
      cursorForce: 40,
      damping: 0.992,
      gravity: 0.74,
      particleCount: 12288,
      pointScale: 0.96,
      targetRadius: 11.2,
    },
    summary: "A denser downward stream that emphasizes motion under gravity.",
  },
  {
    badge: "Pulse",
    id: "pulse-lattice",
    name: "Pulse Lattice",
    seed: 33,
    settings: {
      bounce: 0.94,
      collisionStrength: 1.28,
      cursorForce: 110,
      damping: 0.996,
      gravity: 0.04,
      particleCount: 6144,
      pointScale: 1.34,
      targetRadius: 15.8,
    },
    summary: "Lower gravity and wider interaction radius for elastic clusters.",
  },
] as const;

export function listDemoPresets(): DemoPreset[] {
  return DEMO_PRESETS.map(clonePreset);
}

export function getDemoPresetById(id: string): DemoPreset | null {
  const preset = DEMO_PRESETS.find((candidate) => candidate.id === id);
  return preset ? clonePreset(preset) : null;
}

export function getDefaultDemoPreset(): DemoPreset {
  const preset = getDemoPresetById(DEFAULT_DEMO_PRESET_ID);
  if (!preset) {
    throw new Error("Default demo preset is missing.");
  }

  return preset;
}
