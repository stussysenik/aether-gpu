export const clearGridShader = /* wgsl */ `
struct CellCounts {
  values: array<atomic<u32>>,
}

@group(0) @binding(0) var<storage, read_write> cellCounts: CellCounts;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) global_id: vec3u) {
  let index = global_id.x;
  if (index >= arrayLength(&cellCounts.values)) {
    return;
  }

  atomicStore(&cellCounts.values[index], 0u);
}
`;

export const buildGridShader = /* wgsl */ `
struct Particle {
  position: vec2f,
  velocity: vec2f,
  tint: vec3f,
  radius: f32,
}

struct ParticleBuffer {
  values: array<Particle>,
}

struct CellCounts {
  values: array<atomic<u32>>,
}

struct CellParticleIndices {
  values: array<u32>,
}

struct SimParams {
  deltaTime: f32,
  gravity: f32,
  bounce: f32,
  damping: f32,

  bounds: vec2f,
  cursor: vec2f,

  cursorForce: f32,
  collisionStrength: f32,
  particleCount: u32,
  gridWidth: u32,

  gridHeight: u32,
  maxParticlesPerCell: u32,
  targetRadius: f32,
  pointScale: f32,
}

@group(0) @binding(0) var<storage, read> particlesIn: ParticleBuffer;
@group(0) @binding(1) var<storage, read_write> cellCounts: CellCounts;
@group(0) @binding(2) var<storage, read_write> cellParticles: CellParticleIndices;
@group(0) @binding(3) var<uniform> params: SimParams;

fn gridCell(position: vec2f) -> vec2u {
  let cellWidth = max(params.bounds.x / max(f32(params.gridWidth), 1.0), 1.0);
  let cellHeight = max(params.bounds.y / max(f32(params.gridHeight), 1.0), 1.0);

  return vec2u(
    min(params.gridWidth - 1u, u32(clamp(position.x / cellWidth, 0.0, f32(params.gridWidth - 1u)))),
    min(params.gridHeight - 1u, u32(clamp(position.y / cellHeight, 0.0, f32(params.gridHeight - 1u))))
  );
}

fn flattenCell(cell: vec2u) -> u32 {
  return cell.y * params.gridWidth + cell.x;
}

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) global_id: vec3u) {
  let index = global_id.x;
  if (index >= params.particleCount) {
    return;
  }

  let particle = particlesIn.values[index];
  let cell = gridCell(particle.position);
  let flatIndex = flattenCell(cell);
  let slot = atomicAdd(&cellCounts.values[flatIndex], 1u);

  if (slot < params.maxParticlesPerCell) {
    cellParticles.values[flatIndex * params.maxParticlesPerCell + slot] = index;
  }
}
`;

export const simulateShader = /* wgsl */ `
struct Particle {
  position: vec2f,
  velocity: vec2f,
  tint: vec3f,
  radius: f32,
}

struct ParticleBuffer {
  values: array<Particle>,
}

struct CellCounts {
  values: array<atomic<u32>>,
}

struct CellParticleIndices {
  values: array<u32>,
}

struct SimParams {
  deltaTime: f32,
  gravity: f32,
  bounce: f32,
  damping: f32,

  bounds: vec2f,
  cursor: vec2f,

  cursorForce: f32,
  collisionStrength: f32,
  particleCount: u32,
  gridWidth: u32,

  gridHeight: u32,
  maxParticlesPerCell: u32,
  targetRadius: f32,
  pointScale: f32,
}

@group(0) @binding(0) var<storage, read> particlesIn: ParticleBuffer;
@group(0) @binding(1) var<storage, read_write> particlesOut: ParticleBuffer;
@group(0) @binding(2) var<storage, read_write> cellCounts: CellCounts;
@group(0) @binding(3) var<storage, read> cellParticles: CellParticleIndices;
@group(0) @binding(4) var<uniform> params: SimParams;

fn gridCell(position: vec2f) -> vec2u {
  let cellWidth = max(params.bounds.x / max(f32(params.gridWidth), 1.0), 1.0);
  let cellHeight = max(params.bounds.y / max(f32(params.gridHeight), 1.0), 1.0);

  return vec2u(
    min(params.gridWidth - 1u, u32(clamp(position.x / cellWidth, 0.0, f32(params.gridWidth - 1u)))),
    min(params.gridHeight - 1u, u32(clamp(position.y / cellHeight, 0.0, f32(params.gridHeight - 1u))))
  );
}

fn flattenCell(cell: vec2u) -> u32 {
  return cell.y * params.gridWidth + cell.x;
}

fn boundaryResolve(position: ptr<function, vec2f>, velocity: ptr<function, vec2f>, radius: f32) {
  if ((*position).x < radius) {
    (*position).x = radius;
    (*velocity).x = abs((*velocity).x) * params.bounce;
  }
  if ((*position).x > params.bounds.x - radius) {
    (*position).x = params.bounds.x - radius;
    (*velocity).x = -abs((*velocity).x) * params.bounce;
  }
  if ((*position).y < radius) {
    (*position).y = radius;
    (*velocity).y = abs((*velocity).y) * params.bounce;
  }
  if ((*position).y > params.bounds.y - radius) {
    (*position).y = params.bounds.y - radius;
    (*velocity).y = -abs((*velocity).y) * params.bounce;
  }
}

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) global_id: vec3u) {
  let index = global_id.x;
  if (index >= params.particleCount) {
    return;
  }

  var particle = particlesIn.values[index];
  var force = vec2f(0.0, params.gravity);
  let searchRadius = params.targetRadius;
  let searchRadiusSquared = searchRadius * searchRadius;
  let homeCell = gridCell(particle.position);

  if (params.cursorForce > 0.0) {
    let cursorDelta = params.cursor - particle.position;
    let cursorDistanceSquared = dot(cursorDelta, cursorDelta);
    if (cursorDistanceSquared > 1.0) {
      let safeDistance = max(cursorDistanceSquared, 196.0);
      let cursorDirection = normalize(cursorDelta);
      force += cursorDirection * (params.cursorForce / safeDistance) * 1400.0;
    }
  }

  for (var offsetY: i32 = -1; offsetY <= 1; offsetY = offsetY + 1) {
    for (var offsetX: i32 = -1; offsetX <= 1; offsetX = offsetX + 1) {
      let cellX = i32(homeCell.x) + offsetX;
      let cellY = i32(homeCell.y) + offsetY;

      if (cellX < 0 || cellY < 0 || cellX >= i32(params.gridWidth) || cellY >= i32(params.gridHeight)) {
        continue;
      }

      let flatIndex = flattenCell(vec2u(u32(cellX), u32(cellY)));
      let cellCount = min(atomicLoad(&cellCounts.values[flatIndex]), params.maxParticlesPerCell);

      for (var slot: u32 = 0u; slot < cellCount; slot = slot + 1u) {
        let neighborIndex = cellParticles.values[flatIndex * params.maxParticlesPerCell + slot];
        if (neighborIndex == index) {
          continue;
        }

        let neighbor = particlesIn.values[neighborIndex];
        let delta = neighbor.position - particle.position;
        let distanceSquared = dot(delta, delta);

        if (distanceSquared <= 0.0001 || distanceSquared > searchRadiusSquared) {
          continue;
        }

        let distance = sqrt(distanceSquared);
        let direction = delta / distance;
        let overlap = searchRadius - distance;
        let separation = overlap / searchRadius;
        force -= direction * separation * params.collisionStrength * 28.0;
        particle.velocity += (neighbor.velocity - particle.velocity) * 0.0004;
      }
    }
  }

  particle.velocity += force * params.deltaTime * 60.0;
  particle.velocity *= params.damping;
  particle.position += particle.velocity * params.deltaTime * 60.0;

  boundaryResolve(&particle.position, &particle.velocity, particle.radius * params.pointScale);
  particlesOut.values[index] = particle;
}
`;

export const renderShader = /* wgsl */ `
struct Particle {
  position: vec2f,
  velocity: vec2f,
  tint: vec3f,
  radius: f32,
}

struct ParticleBuffer {
  values: array<Particle>,
}

struct SimParams {
  deltaTime: f32,
  gravity: f32,
  bounce: f32,
  damping: f32,

  bounds: vec2f,
  cursor: vec2f,

  cursorForce: f32,
  collisionStrength: f32,
  particleCount: u32,
  gridWidth: u32,

  gridHeight: u32,
  maxParticlesPerCell: u32,
  targetRadius: f32,
  pointScale: f32,
}

struct VertexOutput {
  @builtin(position) position: vec4f,
  @location(0) local: vec2f,
  @location(1) color: vec3f,
  @location(2) speed: f32,
}

@group(0) @binding(0) var<storage, read> particles: ParticleBuffer;
@group(0) @binding(1) var<uniform> params: SimParams;

fn quadVertex(vertex_index: u32) -> vec2f {
  switch vertex_index {
    case 0u: { return vec2f(-1.0, -1.0); }
    case 1u: { return vec2f(1.0, -1.0); }
    case 2u: { return vec2f(-1.0, 1.0); }
    case 3u: { return vec2f(-1.0, 1.0); }
    case 4u: { return vec2f(1.0, -1.0); }
    default: { return vec2f(1.0, 1.0); }
  }
}

fn clipSpace(position: vec2f) -> vec2f {
  return vec2f(
    (position.x / params.bounds.x) * 2.0 - 1.0,
    1.0 - (position.y / params.bounds.y) * 2.0
  );
}

@vertex
fn vertexMain(
  @builtin(vertex_index) vertex_index: u32,
  @builtin(instance_index) instance_index: u32,
) -> VertexOutput {
  let particle = particles.values[instance_index];
  let quad = quadVertex(vertex_index);
  let drawRadius = particle.radius * params.pointScale;
  let pixelPosition = particle.position + quad * drawRadius;

  var output: VertexOutput;
  output.position = vec4f(clipSpace(pixelPosition), 0.0, 1.0);
  output.local = quad;

  let speed = clamp(length(particle.velocity) / 18.0, 0.0, 1.0);
  let highlight = vec3f(1.0, 0.94, 0.78);
  output.color = particle.tint + (highlight - particle.tint) * (speed * 0.45);
  output.speed = speed;
  return output;
}

@fragment
fn fragmentMain(input: VertexOutput) -> @location(0) vec4f {
  let distance = length(input.local);
  if (distance > 1.0) {
    discard;
  }

  let core = 1.0 - smoothstep(0.12, 0.96, distance);
  let glow = 1.0 - smoothstep(0.0, 1.0, distance);
  let alpha = max(core * 0.88, glow * 0.18);
  let color = input.color + vec3f(input.speed * 0.14, input.speed * 0.08, input.speed * 0.05);
  return vec4f(color, alpha);
}
`;
