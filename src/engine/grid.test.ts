import { describe, expect, it } from "vitest";
import { computeGridMetrics } from "./grid";

describe("computeGridMetrics", () => {
  it("rounds up the grid to cover the current canvas", () => {
    expect(computeGridMetrics({ width: 640, height: 480, cellSize: 22 })).toEqual({
      cellCount: 660,
      cellSize: 22,
      gridHeight: 22,
      gridWidth: 30,
    });
  });

  it("never produces zero-sized grids", () => {
    expect(computeGridMetrics({ width: 0, height: 0, cellSize: 22 })).toEqual({
      cellCount: 1,
      cellSize: 22,
      gridHeight: 1,
      gridWidth: 1,
    });
  });
});
