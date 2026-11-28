// Upfall Isles — every tuning number in one place.
// Tiles are the unit of length; seconds the unit of time.
// The twist: gravity flips. The world has a ground isle below and an
// upside-down sky isle above; flip gravity and you fall UP onto it.

/** The fixed simulation step, in seconds. */
export const STEP = 1 / 60;
/** The drawing surface, in pixels; the canvas scales to the window. */
export const VIEW = { width: 1280, height: 720 };
/** One tile on screen, in pixels. */
export const TILE = 32;
/** The world, in tiles. Wide enough to explore, small enough to read. */
export const WORLD = { width: 96, height: 56, groundRow: 34, skyRow: 12 };
/** How many sky-shards a world hides: 3 buried below, 3 up on the sky isle. */
export const SHARDS = 6;
/** How many ember pools smoulder deep in the ground isle. */
export const EMBER_POOLS = 3;
/** How many gravity flip-rings float between the isles. */
export const FLIP_RINGS = 3;
/** Loose sand drops one tile every this many seconds. */
export const SAND_EVERY = 0.12;

export const AIR = 0;
export const GRASS = 1;
export const DIRT = 2;
export const STONE = 3;
export const WOOD = 4;
export const LEAF = 5;
export const SAND = 6;
export const SHARD = 7;
export const EMBER = 8;
export const BEDROCK = 9;
export const CLOUD = 10;
export const BRICK = 11;
export const FLIPRING = 12;

/**
 * Each block kind: its name, flat colour, whether it is solid, whether it
 * falls when nothing holds it, and whether the player can mine it.
 */
export const BLOCKS = [
  { name: 'Air', color: null, solid: false, loose: false, mineable: false },
  { name: 'Moss Grass', color: '#58a34a', solid: true, loose: false, mineable: true },
  { name: 'Dirt', color: '#8a5a36', solid: true, loose: false, mineable: true },
  { name: 'Stone', color: '#7b7f87', solid: true, loose: false, mineable: true },
  { name: 'Skywood', color: '#a4743c', solid: true, loose: false, mineable: true },
  { name: 'Leaf', color: '#3e8f3a', solid: true, loose: false, mineable: true },
  { name: 'Sand', color: '#d8c27a', solid: true, loose: true, mineable: true },
  { name: 'Sky-Shard', color: '#43d1e0', solid: true, loose: false, mineable: true },
  { name: 'Ember', color: '#e2541c', solid: false, loose: false, mineable: false },
  { name: 'Bedrock', color: '#2c2d33', solid: true, loose: false, mineable: false },
  { name: 'Cloud', color: '#eef4fb', solid: true, loose: false, mineable: true },
  { name: 'Brick', color: '#b0563a', solid: true, loose: false, mineable: true },
  { name: 'Flip-Ring', color: '#c86bfa', solid: false, loose: false, mineable: false },
];

/** The blocks the player can place, in hotbar order (keys 1 to 5). */
export const HOTBAR = [DIRT, WOOD, STONE, BRICK, SAND];

export const PLAYER = {
  width: 0.75,
  height: 1.7,
  speed: 6.5,
  jump: 12,
  gravity: 34,
  reach: 5,
  lives: 3,
};

/** localStorage key for the best clear time. */
export const BEST_KEY = 'upfall-isles-best';
