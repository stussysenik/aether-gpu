import { describe, expect, it } from "vitest";
import { createParticleSeed } from "./seed";

describe("createParticleSeed", () => {
  it("is deterministic for the same input seed", () => {
    const first = createParticleSeed({
      count: 16,
      height: 700,
      seed: 7,
      width: 1200,
    });
    const second = createParticleSeed({
      count: 16,
      height: 700,
      seed: 7,
      width: 1200,
    });

    expect(Array.from(first)).toEqual(Array.from(second));
  });

  it("changes when the seed changes", () => {
    const first = createParticleSeed({
      count: 16,
      height: 700,
      seed: 7,
      width: 1200,
    });
    const second = createParticleSeed({
      count: 16,
      height: 700,
      seed: 8,
      width: 1200,
    });

    expect(Array.from(first)).not.toEqual(Array.from(second));
  });

  it("returns the packed particle stride", () => {
    const particles = createParticleSeed({
      count: 8,
      height: 600,
      seed: 11,
      width: 900,
    });

    expect(particles).toHaveLength(8 * 8);
  });
});
