import { describe, expect, it } from "vitest";
import {
  getAvailabilityCopy,
  inferFallbackReason,
  resolveBootDirective,
} from "./app-boot";

describe("resolveBootDirective", () => {
  it("detects forced fallback from the query string", () => {
    expect(resolveBootDirective("?forceFallback=1")).toEqual({
      forceFallback: true,
    });
    expect(resolveBootDirective("?forceFallback=true")).toEqual({
      forceFallback: true,
    });
  });

  it("ignores unrelated query parameters", () => {
    expect(resolveBootDirective("?demo=orbital-vortex")).toEqual({
      forceFallback: false,
    });
  });
});

describe("inferFallbackReason", () => {
  it("prefers the forced fallback reason", () => {
    expect(
      inferFallbackReason({
        forcedFallback: true,
        hasNavigatorGpu: true,
      }),
    ).toBe("forced-fallback");
  });

  it("detects missing WebGPU support", () => {
    expect(
      inferFallbackReason({
        forcedFallback: false,
        hasNavigatorGpu: false,
      }),
    ).toBe("webgpu-unavailable");
  });
});

describe("getAvailabilityCopy", () => {
  it("returns review-friendly copy for forced fallback", () => {
    expect(getAvailabilityCopy("forced-fallback").title).toMatch(/fallback mode/i);
  });
});
