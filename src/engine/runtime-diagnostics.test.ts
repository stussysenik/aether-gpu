import { describe, expect, it } from "vitest";
import { createRuntimeDiagnostics } from "./runtime-diagnostics";

describe("createRuntimeDiagnostics", () => {
  it("summarizes a running world", () => {
    const snapshot = createRuntimeDiagnostics({
      activePreset: {
        id: "orbital-vortex",
        name: "Orbital Vortex",
      },
      bootMode: "live",
      telemetry: {
        adapterName: "Apple / M3 / Integrated",
        fps: 58,
        paused: false,
        status: "Running",
      },
    });

    expect(snapshot.bootModeLabel).toBe("Live WebGPU");
    expect(snapshot.performanceLabel).toBe("Near Target");
    expect(snapshot.activePresetLabel).toBe("Orbital Vortex");
    expect(snapshot.supportLabel).toBe("WebGPU active");
  });

  it("summarizes fallback mode without pretending the world is running", () => {
    const snapshot = createRuntimeDiagnostics({
      activePreset: {
        id: "rain-curtain",
        name: "Rain Curtain",
      },
      bootMode: "fallback",
      fallbackReason: "forced-fallback",
    });

    expect(snapshot.bootModeLabel).toBe("Fallback");
    expect(snapshot.performanceLabel).toBe("Unavailable");
    expect(snapshot.supportLabel).toMatch(/fallback/i);
  });
});
