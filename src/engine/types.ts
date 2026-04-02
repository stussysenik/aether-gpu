export type SandboxSettings = {
  particleCount: number;
  gravity: number;
  bounce: number;
  damping: number;
  cursorForce: number;
  collisionStrength: number;
  targetRadius: number;
  pointScale: number;
};

export type SandboxTelemetry = {
  fps: number;
  frameTime: number;
  adapterName: string;
  gridSize: string;
  particleCount: number;
  paused: boolean;
  status: string;
};

export type SandboxCallbacks = {
  onTelemetry?: (telemetry: SandboxTelemetry) => void;
  onStatus?: (status: string) => void;
};

export type DemoPreset = {
  id: string;
  name: string;
  badge: string;
  summary: string;
  seed: number;
  settings: SandboxSettings;
};

export type GridMetrics = {
  gridWidth: number;
  gridHeight: number;
  cellCount: number;
  cellSize: number;
};

export type ParticleSeedInput = {
  count: number;
  width: number;
  height: number;
  seed: number;
};
