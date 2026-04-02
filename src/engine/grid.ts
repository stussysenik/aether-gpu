import type { GridMetrics } from "./types";

export const DEFAULT_CELL_SIZE = 22;
export const DEFAULT_MAX_PARTICLES_PER_CELL = 48;

type GridInput = {
  width: number;
  height: number;
  cellSize?: number;
};

export function computeGridMetrics({
  width,
  height,
  cellSize = DEFAULT_CELL_SIZE,
}: GridInput): GridMetrics {
  const safeCellSize = Math.max(1, Math.floor(cellSize));
  const gridWidth = Math.max(1, Math.ceil(Math.max(width, 1) / safeCellSize));
  const gridHeight = Math.max(1, Math.ceil(Math.max(height, 1) / safeCellSize));

  return {
    cellCount: gridWidth * gridHeight,
    cellSize: safeCellSize,
    gridHeight,
    gridWidth,
  };
}
