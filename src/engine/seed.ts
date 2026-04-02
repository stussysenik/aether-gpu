import type { ParticleSeedInput } from "./types";

export const PARTICLE_FLOAT_STRIDE = 8;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createParticleSeed({
  count,
  width,
  height,
  seed,
}: ParticleSeedInput): Float32Array {
  const result = new Float32Array(count * PARTICLE_FLOAT_STRIDE);
  const random = mulberry32((seed >>> 0) || 1);
  const safeWidth = Math.max(width, 1);
  const safeHeight = Math.max(height, 1);
  const centerX = safeWidth * 0.5;
  const centerY = safeHeight * 0.48;
  const maxRadius = Math.min(safeWidth, safeHeight) * 0.42;

  for (let index = 0; index < count; index += 1) {
    const offset = index * PARTICLE_FLOAT_STRIDE;
    const normalized = index / Math.max(count - 1, 1);
    const spiral = normalized * Math.PI * 24 + random() * 0.18;
    const radius = Math.sqrt(normalized) * maxRadius;
    const jitter = (random() - 0.5) * 10;
    const angle = spiral + jitter * 0.03;
    const speed = 0.35 + random() * 1.15;
    const particleRadius = 1.9 + random() * 2.3;
    const px = clamp(
      centerX + Math.cos(angle) * (radius + jitter),
      particleRadius * 1.2,
      safeWidth - particleRadius * 1.2,
    );
    const py = clamp(
      centerY + Math.sin(angle) * (radius * 0.68 + jitter),
      particleRadius * 1.2,
      safeHeight - particleRadius * 1.2,
    );
    const tangent = angle + Math.PI * 0.5;
    const tintMix = 0.18 + 0.82 * normalized;

    result[offset + 0] = px;
    result[offset + 1] = py;
    result[offset + 2] = Math.cos(tangent) * speed;
    result[offset + 3] = Math.sin(tangent) * speed;
    result[offset + 4] = 0.08 + tintMix * 0.55;
    result[offset + 5] = 0.35 + (1 - tintMix) * 0.45;
    result[offset + 6] = 0.48 + tintMix * 0.32;
    result[offset + 7] = particleRadius;
  }

  return result;
}
