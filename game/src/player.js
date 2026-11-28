// The player: a little sky-explorer with a brass helmet. Movement and
// collision are written once for both gravity directions: `down` is +1 when
// gravity pulls toward the ground isle and -1 when it pulls toward the sky
// isle, and every vertical test is multiplied by it.

import { PLAYER, STEP } from './config.js';
import { BLOCKS } from './config.js';

function solidAt(world, x, y) {
  const block = world.get(Math.floor(x), Math.floor(y));
  return BLOCKS[block].solid;
}

export class Player {
  constructor(world) {
    this.world = world;
    this.reset();
  }

  reset() {
    this.body = { x: this.world.spawn.x, y: this.world.spawn.y, vx: 0, vy: 0 };
    this.facing = 1;
    this.onGround = false;
    this.invulnerable = 0;
    this.flipCooldown = 0;
  }

  /** Flip gravity: what was up is now down. The body turns with it. */
  flip() {
    if (this.flipCooldown > 0) return false;
    this.flipCooldown = 0.8;
    this.body.vy = 0;
    return true;
  }

  step(dt, controls, gravityDown) {
    const down = gravityDown ? 1 : -1;
    const b = this.body;
    if (this.invulnerable > 0) this.invulnerable -= dt;
    if (this.flipCooldown > 0) this.flipCooldown -= dt;

    const want = (controls.move || 0);
    const target = want * PLAYER.speed;
    b.vx += (target - b.vx) * Math.min(1, dt * 12);
    if (want !== 0) this.facing = want > 0 ? 1 : -1;

    // Gravity pulls along `down`; jumping pushes against it.
    b.vy += PLAYER.gravity * down * dt;
    if (b.vy * down > 26) b.vy = 26 * down;
    if (controls.jump && this.onGround) {
      b.vy = -PLAYER.jump * down;
      this.onGround = false;
    }

    this.moveAxis(dt, 'x', down);
    this.moveAxis(dt, 'y', down);
  }

  moveAxis(dt, axis, down) {
    const b = this.body;
    const delta = axis === 'x' ? b.vx * dt : b.vy * dt;
    if (delta === 0) return;
    if (axis === 'x') b.x += delta;
    else b.y += delta;

    const minX = Math.floor(b.x);
    const maxX = Math.floor(b.x + PLAYER.width - 0.001);
    const minY = Math.floor(b.y);
    const maxY = Math.floor(b.y + PLAYER.height - 0.001);
    for (let ty = minY; ty <= maxY; ty += 1) {
      for (let tx = minX; tx <= maxX; tx += 1) {
        if (!solidAt(this.world, tx, ty)) continue;
        if (axis === 'x') {
          b.x = delta > 0 ? tx - PLAYER.width - 0.001 : tx + 1.001;
          b.vx = 0;
        } else if (delta * down > 0) {
          // Moving with gravity: land on the block.
          b.y = down > 0 ? ty - PLAYER.height - 0.001 : ty + 1.001;
          b.vy = 0;
          this.onGround = true;
        } else {
          // Moving against gravity: bonk the ceiling.
          b.y = down > 0 ? ty + 1.001 : ty - PLAYER.height - 0.001;
          b.vy = 0;
        }
        return;
      }
    }
    if (axis === 'y') this.onGround = false;
  }

  /** The tile columns and rows the body overlaps, for hazard checks. */
  overlappedTiles() {
    const b = this.body;
    const tiles = [];
    for (let ty = Math.floor(b.y); ty <= Math.floor(b.y + PLAYER.height - 0.001); ty += 1) {
      for (let tx = Math.floor(b.x); tx <= Math.floor(b.x + PLAYER.width - 0.001); tx += 1) {
        tiles.push([tx, ty]);
      }
    }
    return tiles;
  }

  /** Centre of the body in tile coordinates, for the camera. */
  centre() {
    return { x: this.body.x + PLAYER.width / 2, y: this.body.y + PLAYER.height / 2 };
  }
}

export { STEP };
