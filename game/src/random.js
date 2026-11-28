// A small seeded random number generator (sfc32): the same seed gives the
// same world, which is what makes the game and its screenshots repeatable.
// Seeded from one 32-bit integer; the four state words are mixed from it so
// nearby seeds still give unrelated worlds.

export function createRandom(seed) {
  let a = seed >>> 0;
  let b = (a ^ 0x9e3779b9) >>> 0;
  let c = (Math.imul(a, 0x85ebca6b) ^ 0xc2b2ae35) >>> 0;
  let d = (Math.imul(b, 0x27d4eb2f) ^ 0x165667b1) >>> 0;
  return function random() {
    const t = (a + b) >>> 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) >>> 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) >>> 0;
    const e = (t + d) >>> 0;
    c = (c + e) >>> 0;
    return (e >>> 0) / 4294967296;
  };
}

/** A deterministic 2D hash in [0, 1) for per-tile texture speckles. */
export function hash2(x, y, salt) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(salt, 974634211)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
