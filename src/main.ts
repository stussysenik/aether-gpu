import "./styles.css";
import {
  getAvailabilityCopy,
  inferFallbackReason,
  resolveBootDirective,
  type BootMode,
  type FallbackReason,
} from "./engine/app-boot";
import {
  DEFAULT_DEMO_PRESET_ID,
  getDefaultDemoPreset,
  getDemoPresetById,
  listDemoPresets,
} from "./engine/demo-presets";
import { createRuntimeDiagnostics } from "./engine/runtime-diagnostics";
import type {
  DemoPreset,
  SandboxSettings,
  SandboxTelemetry,
} from "./engine/types";
import { AetherWorld } from "./engine/world";

const defaultPreset = getDefaultDemoPreset();
const demoPresets = listDemoPresets();
const sliderKeys = [
  "gravity",
  "collisionStrength",
  "cursorForce",
  "damping",
  "bounce",
  "targetRadius",
  "pointScale",
] as const;
type SliderKey = (typeof sliderKeys)[number];

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) {
  throw new Error("App root not found.");
}

const presetMarkup = demoPresets
  .map(
    (preset) => `
      <button
        class="preset-card${preset.id === DEFAULT_DEMO_PRESET_ID ? " is-active" : ""}"
        type="button"
        data-preset-id="${preset.id}"
        aria-pressed="${preset.id === DEFAULT_DEMO_PRESET_ID ? "true" : "false"}"
      >
        <span class="preset-card__badge">${preset.badge}</span>
        <strong>${preset.name}</strong>
        <span>${preset.summary}</span>
      </button>
    `,
  )
  .join("");

app.innerHTML = `
  <div class="shell">
    <div class="shell__backdrop shell__backdrop--left"></div>
    <div class="shell__backdrop shell__backdrop--right"></div>

    <header class="hero">
      <div class="hero__copy">
        <p class="eyebrow">Project Aether · Phase 1 Sandbox</p>
        <h1>Zero-copy WebGPU simulation for browsers that should not feel CPU-bound.</h1>
        <p class="hero__lede">
          This first cut proves the core loop: particles stay resident on the GPU, a spatial grid is built in compute,
          the solver runs in compute, and rendering consumes the same particle buffer directly.
        </p>
      </div>
      <div class="hero__meta">
        <div class="metric-card">
          <span>Pipeline</span>
          <strong>Compute → Shared Buffer → Render</strong>
        </div>
        <div class="metric-card">
          <span>Current Focus</span>
          <strong>Phase 1 · 2D particle sandbox</strong>
        </div>
      </div>
    </header>

    <section class="panel panel--demo demo-rack">
      <div class="panel__header">
        <div>
          <p class="eyebrow">Live Demos</p>
          <h3>Always-on scene presets</h3>
        </div>
        <p class="panel__note">Switch scenes without leaving the running shell.</p>
      </div>
      <div class="preset-list" data-testid="demo-preset-list">
        ${presetMarkup}
      </div>
    </section>

    <main class="workspace">
      <section class="viewport-card">
        <div class="viewport-card__header">
          <div>
            <p class="eyebrow">Interactive Sandbox</p>
            <h2>GPU particle field</h2>
          </div>
          <div class="status-pill" id="status-pill">Booting…</div>
        </div>

        <div class="viewport-stack">
          <canvas id="simulation-canvas" aria-label="Aether GPU simulation canvas"></canvas>
          <div class="availability-overlay is-hidden" id="availability-overlay" data-testid="availability-overlay" aria-live="polite">
            <div class="availability-overlay__card">
              <p class="eyebrow">Graceful Fallback</p>
              <h3 id="availability-title">Fallback Mode</h3>
              <p id="availability-description"></p>
              <p id="availability-hint" class="availability-overlay__hint"></p>
            </div>
          </div>
        </div>

        <div class="viewport-card__footer">
          <p id="status-line">Preparing WebGPU device…</p>
          <p>Move the pointer through the field to inject directional force into the solver.</p>
        </div>
      </section>

      <aside class="control-panel">
        <section class="panel">
          <div class="panel__header">
            <p class="eyebrow">Runtime Diagnostics</p>
            <h3>Boot and support</h3>
          </div>
          <dl class="telemetry-grid" data-testid="runtime-diagnostics">
            <div>
              <dt>Boot mode</dt>
              <dd id="diag-boot-mode">Booting</dd>
            </div>
            <div>
              <dt>Support</dt>
              <dd id="diag-support">Detecting…</dd>
            </div>
            <div>
              <dt>Preset</dt>
              <dd id="diag-preset">Orbital Vortex</dd>
            </div>
            <div>
              <dt>Performance</dt>
              <dd id="diag-performance">Booting</dd>
            </div>
            <div class="telemetry-grid__full">
              <dt>Detail</dt>
              <dd id="diag-detail">Waiting for runtime state…</dd>
            </div>
          </dl>
        </section>

        <section class="panel">
          <div class="panel__header">
            <p class="eyebrow">Telemetry</p>
            <h3>Live state</h3>
          </div>
          <dl class="telemetry-grid">
            <div>
              <dt>FPS</dt>
              <dd id="fps">0</dd>
            </div>
            <div>
              <dt>Frame time</dt>
              <dd id="frame-time">0 ms</dd>
            </div>
            <div>
              <dt>Particles</dt>
              <dd id="particle-count">0</dd>
            </div>
            <div>
              <dt>Grid</dt>
              <dd id="grid-size">-</dd>
            </div>
            <div class="telemetry-grid__full">
              <dt>Adapter</dt>
              <dd id="adapter-name">Waiting…</dd>
            </div>
          </dl>
        </section>

        <section class="panel">
          <div class="panel__header">
            <p class="eyebrow">Controls</p>
            <h3>Simulation tuning</h3>
          </div>

          <label class="field">
            <span class="field__topline">
              <span>Particle count</span>
              <span id="particle-count-control-value">${defaultPreset.settings.particleCount.toLocaleString()}</span>
            </span>
            <input id="particle-count-control" type="range" min="2048" max="16384" step="2048" value="${defaultPreset.settings.particleCount}" />
          </label>

          <label class="field">
            <span class="field__topline">
              <span>Gravity</span>
              <span id="gravity-value">${defaultPreset.settings.gravity.toFixed(2)}</span>
            </span>
            <input id="gravity" type="range" min="-0.4" max="1.2" step="0.01" value="${defaultPreset.settings.gravity}" />
          </label>

          <label class="field">
            <span class="field__topline">
              <span>Collision strength</span>
              <span id="collisionStrength-value">${defaultPreset.settings.collisionStrength.toFixed(2)}</span>
            </span>
            <input id="collisionStrength" type="range" min="0" max="1.6" step="0.01" value="${defaultPreset.settings.collisionStrength}" />
          </label>

          <label class="field">
            <span class="field__topline">
              <span>Cursor force</span>
              <span id="cursorForce-value">${defaultPreset.settings.cursorForce.toFixed(0)}</span>
            </span>
            <input id="cursorForce" type="range" min="0" max="160" step="1" value="${defaultPreset.settings.cursorForce}" />
          </label>

          <label class="field">
            <span class="field__topline">
              <span>Damping</span>
              <span id="damping-value">${defaultPreset.settings.damping.toFixed(3)}</span>
            </span>
            <input id="damping" type="range" min="0.97" max="0.999" step="0.001" value="${defaultPreset.settings.damping}" />
          </label>

          <label class="field">
            <span class="field__topline">
              <span>Bounce</span>
              <span id="bounce-value">${defaultPreset.settings.bounce.toFixed(2)}</span>
            </span>
            <input id="bounce" type="range" min="0.2" max="1" step="0.01" value="${defaultPreset.settings.bounce}" />
          </label>

          <label class="field">
            <span class="field__topline">
              <span>Interaction radius</span>
              <span id="targetRadius-value">${defaultPreset.settings.targetRadius.toFixed(1)}</span>
            </span>
            <input id="targetRadius" type="range" min="8" max="18" step="0.1" value="${defaultPreset.settings.targetRadius}" />
          </label>

          <label class="field">
            <span class="field__topline">
              <span>Point scale</span>
              <span id="pointScale-value">${defaultPreset.settings.pointScale.toFixed(2)}</span>
            </span>
            <input id="pointScale" type="range" min="0.75" max="1.8" step="0.01" value="${defaultPreset.settings.pointScale}" />
          </label>

          <div class="actions">
            <button class="button button--primary" id="toggle-play">Pause</button>
            <button class="button" id="reseed">Reseed</button>
            <button class="button" id="rebuild">Rebuild Buffers</button>
          </div>
        </section>

        <section class="panel panel--dense">
          <div class="panel__header">
            <p class="eyebrow">Project Docs</p>
            <h3>Foundation files</h3>
          </div>
          <ul class="doc-list">
            <li><a href="/README.md" target="_blank" rel="noreferrer">README.md</a></li>
            <li><a href="/TECHSTACK.md" target="_blank" rel="noreferrer">TECHSTACK.md</a></li>
            <li><a href="/DESIGN.md" target="_blank" rel="noreferrer">DESIGN.md</a></li>
            <li><a href="/VISION.md" target="_blank" rel="noreferrer">VISION.md</a></li>
            <li><a href="/ROADMAP.md" target="_blank" rel="noreferrer">ROADMAP.md</a></li>
            <li><a href="/PRD.md" target="_blank" rel="noreferrer">PRD.md</a></li>
          </ul>
        </section>
      </aside>
    </main>
  </div>
`;

const canvas = document.querySelector<HTMLCanvasElement>("#simulation-canvas");
const statusPill = document.querySelector<HTMLDivElement>("#status-pill");
const statusLine = document.querySelector<HTMLParagraphElement>("#status-line");
const availabilityOverlay = document.querySelector<HTMLDivElement>("#availability-overlay");
const availabilityTitle = document.querySelector<HTMLElement>("#availability-title");
const availabilityDescription = document.querySelector<HTMLElement>("#availability-description");
const availabilityHint = document.querySelector<HTMLElement>("#availability-hint");
const diagBootMode = document.querySelector<HTMLElement>("#diag-boot-mode");
const diagSupport = document.querySelector<HTMLElement>("#diag-support");
const diagPreset = document.querySelector<HTMLElement>("#diag-preset");
const diagPerformance = document.querySelector<HTMLElement>("#diag-performance");
const diagDetail = document.querySelector<HTMLElement>("#diag-detail");
const fpsOutput = document.querySelector<HTMLElement>("#fps");
const frameTimeOutput = document.querySelector<HTMLElement>("#frame-time");
const particleCountOutput = document.querySelector<HTMLElement>("#particle-count");
const gridSizeOutput = document.querySelector<HTMLElement>("#grid-size");
const adapterOutput = document.querySelector<HTMLElement>("#adapter-name");
const particleCountControl = document.querySelector<HTMLInputElement>("#particle-count-control");
const particleCountControlValue = document.querySelector<HTMLElement>("#particle-count-control-value");
const togglePlayButton = document.querySelector<HTMLButtonElement>("#toggle-play");
const reseedButton = document.querySelector<HTMLButtonElement>("#reseed");
const rebuildButton = document.querySelector<HTMLButtonElement>("#rebuild");
const presetButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>("[data-preset-id]"),
);

if (
  !canvas ||
  !statusPill ||
  !statusLine ||
  !availabilityOverlay ||
  !availabilityTitle ||
  !availabilityDescription ||
  !availabilityHint ||
  !diagBootMode ||
  !diagSupport ||
  !diagPreset ||
  !diagPerformance ||
  !diagDetail ||
  !fpsOutput ||
  !frameTimeOutput ||
  !particleCountOutput ||
  !gridSizeOutput ||
  !adapterOutput ||
  !particleCountControl ||
  !particleCountControlValue ||
  !togglePlayButton ||
  !reseedButton ||
  !rebuildButton
) {
  throw new Error("Required UI elements are missing.");
}

const sliderFormats: Record<SliderKey, (value: number) => string> = {
  bounce: (value) => value.toFixed(2),
  collisionStrength: (value) => value.toFixed(2),
  cursorForce: (value) => value.toFixed(0),
  damping: (value) => value.toFixed(3),
  gravity: (value) => value.toFixed(2),
  pointScale: (value) => value.toFixed(2),
  targetRadius: (value) => value.toFixed(1),
};

let world: AetherWorld | null = null;
let paused = false;
let activePreset: DemoPreset = getDefaultDemoPreset();
let currentTelemetry: SandboxTelemetry | null = null;
let bootMode: BootMode = "live";
let fallbackReason: FallbackReason | undefined;
let fallbackDetail: string | undefined;

const controlsToDisable = [
  particleCountControl,
  togglePlayButton,
  reseedButton,
  rebuildButton,
  ...sliderKeys
    .map((key) => document.querySelector<HTMLInputElement>(`#${key}`))
    .filter((input): input is HTMLInputElement => Boolean(input)),
];

const setStatus = (message: string) => {
  statusLine.textContent = message;
};

const setControlsDisabled = (disabled: boolean) => {
  controlsToDisable.forEach((control) => {
    control.disabled = disabled;
  });
};

const updateDiagnostics = () => {
  const snapshot = createRuntimeDiagnostics({
    activePreset: {
      id: activePreset.id,
      name: activePreset.name,
    },
    bootMode,
    fallbackDetail,
    fallbackReason,
    telemetry: currentTelemetry
      ? {
          adapterName: currentTelemetry.adapterName,
          fps: currentTelemetry.fps,
          paused: currentTelemetry.paused,
          status: currentTelemetry.status,
        }
      : undefined,
  });

  diagBootMode.textContent = snapshot.bootModeLabel;
  diagSupport.textContent = snapshot.supportLabel;
  diagPreset.textContent = snapshot.activePresetLabel;
  diagPerformance.textContent = snapshot.performanceLabel;
  diagDetail.textContent = snapshot.detailLabel;
};

const setTelemetry = (telemetry: SandboxTelemetry) => {
  currentTelemetry = telemetry;
  fpsOutput.textContent = telemetry.fps.toFixed(0);
  frameTimeOutput.textContent = `${telemetry.frameTime.toFixed(1)} ms`;
  particleCountOutput.textContent = telemetry.particleCount.toLocaleString();
  gridSizeOutput.textContent = telemetry.gridSize;
  adapterOutput.textContent = telemetry.adapterName;
  statusPill.textContent = telemetry.status;
  updateDiagnostics();
};

const setActivePreset = (id: string) => {
  presetButtons.forEach((button) => {
    const isActive = button.dataset.presetId === id;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
  });
};

const updateSliderBadge = (id: SliderKey, value: number) => {
  const output = document.querySelector<HTMLElement>(`#${id}-value`);
  if (!output) {
    return;
  }

  output.textContent = sliderFormats[id](value);
};

const syncControlsFromSettings = (settings: SandboxSettings) => {
  particleCountControl.value = String(settings.particleCount);
  particleCountControlValue.textContent = settings.particleCount.toLocaleString();

  sliderKeys.forEach((key) => {
    const input = document.querySelector<HTMLInputElement>(`#${key}`);
    if (!input) {
      return;
    }

    input.value = String(settings[key]);
    updateSliderBadge(key, settings[key]);
  });
};

const hideAvailabilityOverlay = () => {
  availabilityOverlay.classList.add("is-hidden");
};

const showAvailabilityOverlay = (
  reason: FallbackReason,
  detail?: string,
) => {
  const copy = getAvailabilityCopy(reason, detail);
  availabilityTitle.textContent = copy.title;
  availabilityDescription.textContent = copy.description;
  availabilityHint.textContent = copy.hint;
  availabilityOverlay.classList.remove("is-hidden");
};

const enterFallback = (reason: FallbackReason, detail?: string) => {
  bootMode = "fallback";
  fallbackReason = reason;
  fallbackDetail = detail;
  currentTelemetry = null;
  statusPill.textContent = "Fallback";
  fpsOutput.textContent = "0";
  frameTimeOutput.textContent = "0 ms";
  particleCountOutput.textContent = activePreset.settings.particleCount.toLocaleString();
  gridSizeOutput.textContent = "-";
  adapterOutput.textContent = "Unavailable";
  setControlsDisabled(true);
  showAvailabilityOverlay(reason, detail);
  updateDiagnostics();
  setStatus(getAvailabilityCopy(reason, detail).description);
};

const enterLiveMode = () => {
  bootMode = "live";
  fallbackReason = undefined;
  fallbackDetail = undefined;
  setControlsDisabled(false);
  hideAvailabilityOverlay();
  updateDiagnostics();
};

syncControlsFromSettings(activePreset.settings);
updateDiagnostics();

const bootDirective = resolveBootDirective(window.location.search);
const hasNavigatorGpu = "gpu" in navigator;

sliderKeys.forEach((id) => {
  const input = document.querySelector<HTMLInputElement>(`#${id}`);
  if (!input) {
    return;
  }

  input.addEventListener("input", () => {
    const nextValue = Number(input.value);
    updateSliderBadge(id, nextValue);
    if (!world) {
      return;
    }

    world.updateSettings({
      [id]: nextValue,
    } as Partial<SandboxSettings>);
  });
});

particleCountControl.addEventListener("input", () => {
  particleCountControlValue.textContent = Number(
    particleCountControl.value,
  ).toLocaleString();
});

togglePlayButton.addEventListener("click", () => {
  if (!world) {
    return;
  }

  paused = !paused;
  world.setPaused(paused);
  togglePlayButton.textContent = paused ? "Resume" : "Pause";
  setStatus(
    paused
      ? "Simulation paused. Rendering continues from the current GPU buffer."
      : "Simulation resumed.",
  );
});

reseedButton.addEventListener("click", () => {
  world?.reseed();
});

rebuildButton.addEventListener("click", () => {
  if (!world) {
    return;
  }

  const nextCount = Number(particleCountControl.value);
  world.rebuild(nextCount);
});

presetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const presetId = button.dataset.presetId;
    if (!presetId) {
      return;
    }

    const preset = getDemoPresetById(presetId);
    if (!preset) {
      return;
    }

    activePreset = preset;
    syncControlsFromSettings(preset.settings);
    setActivePreset(preset.id);

    if (world) {
      world.applyPresetById(presetId);
      setStatus(`${preset.name} loaded. ${preset.summary}`);
      return;
    }

    updateDiagnostics();
    setStatus(`${preset.name} selected. Live world is unavailable in the current shell mode.`);
  });
});

if (bootDirective.forceFallback) {
  enterFallback("forced-fallback");
} else if (!hasNavigatorGpu) {
  enterFallback("webgpu-unavailable");
} else {
  try {
    world = await AetherWorld.create({
      callbacks: {
        onTelemetry: setTelemetry,
        onStatus: setStatus,
      },
      canvas,
      presetId: activePreset.id,
    });

    enterLiveMode();
    world.start();
    statusPill.textContent = "Running";
    setStatus("WebGPU online. Compute, spatial binning, and render passes are active.");
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unknown error occurred.";
    const reason = inferFallbackReason({
      forcedFallback: false,
      hasNavigatorGpu,
    });
    enterFallback(reason, message);
  }
}

window.addEventListener("beforeunload", () => {
  world?.destroy();
});
