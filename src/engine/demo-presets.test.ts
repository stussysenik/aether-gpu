import { describe, expect, it } from "vitest";
import {
  DEFAULT_DEMO_PRESET_ID,
  DEMO_PRESETS,
  getDefaultDemoPreset,
  getDemoPresetById,
} from "./demo-presets";

describe("demo presets", () => {
  it("exposes a stable default preset", () => {
    const preset = getDefaultDemoPreset();

    expect(DEFAULT_DEMO_PRESET_ID).toBe("orbital-vortex");
    expect(preset.id).toBe(DEFAULT_DEMO_PRESET_ID);
  });

  it("returns all named demo presets", () => {
    expect(DEMO_PRESETS.map((preset) => preset.id)).toEqual([
      "orbital-vortex",
      "rain-curtain",
      "pulse-lattice",
    ]);
  });

  it("returns a cloned preset so callers cannot mutate the catalog", () => {
    const preset = getDemoPresetById("orbital-vortex");
    if (!preset) {
      throw new Error("Expected orbital-vortex preset to exist.");
    }

    preset.settings.gravity = 999;

    expect(getDemoPresetById("orbital-vortex")?.settings.gravity).not.toBe(999);
  });
});
