// World generation for Upfall Isles: one seeded world with two isles.
// The ground isle sits low with rolling moss hills; the sky isle hangs from
// the top of the world upside down, its moss facing down toward the ground.
// Between them drift clouds and three glowing flip-rings. Three sky-shards
// hide buried in the ground isle, three more rest on the sky isle's far side.

import {
  AIR, GRASS, DIRT, STONE, WOOD, LEAF, SAND, SHARD, EMBER, BEDROCK,
  CLOUD, FLIPRING, WORLD, SHARDS, EMBER_POOLS, FLIP_RINGS,
} from './config.js';
import { createRandom } from './random.js';

/** Smooth value noise over the seeded random stream. */
function makeNoise(random) {
  const knots = [];
  for (let i = 0; i < 48; i += 1) knots.push(random());
  const at = (x) => {
    const i = Math.floor(x);
    const f = x - i;
    const a = knots[((i % 48) + 48) % 48];
    const b = knots[(((i + 1) % 48) + 48) % 48];
    const s = f * f * (3 - 2 * f);
    return a + (b - a) * s;
  };
  return (x) => at(x * 0.55) * 0.6 + at(x * 0.18) * 0.4;
}

export class World {
  constructor(seed) {
    this.seed = seed;
    this.width = WORLD.width;
    this.height = WORLD.height;
    this.grid = new Uint8Array(this.width * this.height);
    this.shards = [];
    this.rings = [];
    this.spawn = { x: 10.5, y: WORLD.groundRow - 4 };
    this.generate(seed);
  }

  get(x, y) {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return BEDROCK;
    return this.grid[y * this.width + x];
  }

  set(x, y, value) {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return;
    this.grid[y * this.width + x] = value;
  }

  inBounds(x, y) {
    return x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  generate(seed) {
    const random = createRandom(seed);
    const noise = makeNoise(random);
    const { width, height, groundRow, skyRow } = WORLD;

    // Ground isle: rolling moss hills over dirt and stone, tapering to a
    // rocky point at both ends so the isle reads as floating.
    for (let x = 0; x < width; x += 1) {
      const hill = Math.floor(noise(x) * 5);
      const edge = Math.min(x, width - 1 - x);
      const taper = edge < 6 ? Math.floor((6 - edge) * 1.4) : 0;
      const surface = groundRow - hill + taper;
      for (let y = surface; y < height; y += 1) {
        let block = STONE;
        if (y === surface) block = GRASS;
        else if (y < surface + 4) block = DIRT;
        this.set(x, y, block);
      }
      // A sandy beach patch here and there on the surface.
      if (random() < 0.16) {
        const w = 2 + Math.floor(random() * 3);
        for (let i = 0; i < w; i += 1) this.set(x + i, surface, SAND);
      }
    }
    // The isle's underside: bedrock cap so digging down ends, it never falls.
    for (let x = 0; x < width; x += 1) this.set(x, height - 1, BEDROCK);

    // Sky isle: an upside-down twin hanging from the top. Its moss faces
    // down (the row the flipped player stands on), stone above it.
    for (let x = 6; x < width - 6; x += 1) {
      const hill = Math.floor(noise(x + 31) * 4);
      const edge = Math.min(x - 6, width - 7 - x);
      const taper = edge < 5 ? Math.floor((5 - edge) * 1.2) : 0;
      const under = skyRow + hill - taper;
      for (let y = 0; y <= under; y += 1) {
        let block = STONE;
        if (y === under) block = GRASS;
        else if (y > under - 4) block = DIRT;
        this.set(x, y, block);
      }
    }
    for (let x = 6; x < width - 6; x += 1) this.set(x, 0, BEDROCK);

    // Skywood trees on the ground isle, and one upside-down tree hanging
    // from the sky isle for the flipped player to find.
    const plantTree = (x, baseY, up) => {
      const trunk = 3 + Math.floor(random() * 2);
      for (let i = 1; i <= trunk; i += 1) this.set(x, baseY + (up ? -i : i), WOOD);
      const topY = baseY + (up ? -(trunk + 1) : trunk + 1);
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dy = -1; dy <= 1; dy += 1) {
          if (Math.abs(dx) === 2 && Math.abs(dy) === 1) continue;
          const cx = x + dx;
          const cy = topY + (up ? dy : -dy);
          if (this.get(cx, cy) === AIR) this.set(cx, cy, LEAF);
        }
      }
    };
    for (let i = 0; i < 7; i += 1) {
      const x = 6 + Math.floor(random() * (width - 12));
      let y = 0;
      while (y < height && this.get(x, y) === AIR) y += 1;
      if (y > 0 && y < height - 6) plantTree(x, y - 1, true);
    }
    plantTree(14 + Math.floor(random() * 10), WORLD.skyRow + 4, false);

    // Drifting cloud platforms between the isles: soft blocks to hop on.
    for (let i = 0; i < 9; i += 1) {
      const cx = 4 + Math.floor(random() * (width - 12));
      const cy = skyRow + 6 + Math.floor(random() * 10);
      const w = 3 + Math.floor(random() * 4);
      for (let dx = 0; dx < w; dx += 1) this.set(cx + dx, cy, CLOUD);
    }

    // Ember pools deep in the ground isle: the way to lose a life.
    for (let i = 0; i < EMBER_POOLS; i += 1) {
      const cx = 8 + Math.floor(random() * (width - 16));
      const cy = height - 6 - Math.floor(random() * 3);
      const w = 2 + Math.floor(random() * 3);
      for (let dx = 0; dx < w; dx += 1) {
        if (this.get(cx + dx, cy) !== BEDROCK) this.set(cx + dx, cy, EMBER);
      }
    }

    // Spawn: on the ground isle's surface at x = 10, standing exactly on it
    // (body top one body-height above the surface, never embedded in it).
    // Scan from below the clouds, so a cloud never answers first.
    for (let y = 28; y < height; y += 1) {
      if (this.get(10, y) !== AIR) {
        this.spawn = { x: 10.5, y: y - 1.7 - 0.05 };
        break;
      }
    }

    // Flip-rings floating between the isles: touch one and gravity flips.
    for (let i = 0; i < FLIP_RINGS; i += 1) {
      const x = 12 + i * Math.floor((width - 24) / FLIP_RINGS) + Math.floor(random() * 6);
      const y = skyRow + 9 + Math.floor(random() * 8);
      this.set(x, y, FLIPRING);
      this.rings.push([x, y]);
    }

    // Sky-shards: three buried in the ground isle, three on the sky isle.
    const bury = (x, y) => {
      this.set(x, y, SHARD);
      this.shards.push([x, y]);
    };
    for (let i = 0; i < SHARDS / 2; i += 1) {
      const x = 8 + Math.floor(random() * (width - 16));
      // Find the ground isle's surface: scan down from below the sky isle
      // and the drifting clouds, so neither ever answers first. A sandy
      // beach counts as the surface too, so the scan takes any solid block.
      let y = 28;
      while (y < height && this.get(x, y) === AIR) y += 1;
      bury(x, Math.min(height - 3, y + 4 + Math.floor(random() * 6)));
    }
    for (let i = 0; i < SHARDS / 2; i += 1) {
      const x = 10 + Math.floor(random() * (width - 20));
      // Find the sky isle's moss underside in this column and hide the
      // shard in the dirt just above it, facing the flipped player.
      let gy = -1;
      for (let y = 0; y < height; y += 1) {
        if (this.get(x, y) === GRASS) { gy = y; break; }
      }
      if (gy > 1) bury(x, gy - 1);
      else bury(x, 2);
    }
  }
}
