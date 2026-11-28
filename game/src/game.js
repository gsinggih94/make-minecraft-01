// The game itself: modes, digging and placing, falling sand, the gravity
// flip, shards, lives and the win/lose conditions. All rules live here;
// rendering only draws what this state says.

import {
  AIR, GRASS, DIRT, STONE, WOOD, LEAF, SAND, SHARD, EMBER, BEDROCK,
  CLOUD, BRICK, FLIPRING, BLOCKS, HOTBAR, PLAYER, STEP, SAND_EVERY,
  SHARDS, WORLD, TILE,
} from './config.js';
import { World } from './world.js';
import { Player } from './player.js';

export const MODE_TITLE = 'title';
export const MODE_PLAY = 'play';
export const MODE_WIN = 'win';
export const MODE_OVER = 'over';

export class Game {
  constructor(seed = 7) {
    this.seed = seed;
    this.world = new World(seed);
    this.player = new Player(this.world);
    this.reset();
  }

  reset() {
    this.world = new World(this.seed);
    this.player.world = this.world;
    this.player.reset();
    this.run = {
      mode: MODE_TITLE,
      time: 0,
      shards: 0,
      mined: 0,
      placed: 0,
      flips: 0,
      lives: PLAYER.lives,
      slot: 0,
      message: '',
      messageTime: 0,
      gravityDown: true,
      sandClock: 0,
      best: null,
    };
    this.events = [];
  }

  start() {
    if (this.run.mode === MODE_TITLE) {
      this.run.mode = MODE_PLAY;
      this.say('Mine blocks, gather 6 sky-shards — press G to flip gravity!');
    }
  }

  say(text) {
    this.run.message = text;
    this.run.messageTime = 3.5;
  }

  /** One fixed step of the rules. `controls` carries move/jump/slot/dig/place. */
  step(dt, controls = {}) {
    const run = this.run;
    if (run.mode !== MODE_PLAY) {
      if (run.messageTime > 0) run.messageTime -= dt;
      return;
    }
    run.time += dt;
    if (run.messageTime > 0) run.messageTime -= dt;
    if (typeof controls.slot === 'number' && controls.slot >= 0 && controls.slot < HOTBAR.length) {
      run.slot = controls.slot;
    }

    // The flip: G, or a touch of a flip-ring.
    if (controls.flip) this.flipGravity();
    this.player.step(dt, controls, run.gravityDown);
    this.checkTiles();
    this.fallSand(dt);

    // Digging and placing happen once per frame in main.js, with the real
    // camera: doing them here would target the wrong tile.

    if (run.lives <= 0) {
      run.mode = MODE_OVER;
      this.events.push({ type: 'over', time: run.time });
    }
  }

  flipGravity() {
    if (!this.player.flip()) return;
    this.run.gravityDown = !this.run.gravityDown;
    this.run.flips += 1;
    this.say(this.run.gravityDown ? 'Gravity DOWN — back to the ground isle' : 'Gravity UP — falling to the sky isle!');
    this.events.push({ type: 'flip', up: !this.run.gravityDown, time: this.run.time });
  }

  /** Hazards and pickups where the player's body overlaps tiles. */
  checkTiles() {
    const run = this.run;
    const b = this.player.body;
    if (this.player.invulnerable > 0) return;
    for (const [x, y] of this.player.overlappedTiles()) {
      const block = this.world.get(x, y);
      if (block === EMBER) {
        this.loseLife('The ember burned you!');
        return;
      }
      if (block === FLIPRING) {
        this.world.set(x, y, AIR);
        this.flipGravity();
        return;
      }
    }
    // Fell off the world: below the ground isle, or above the sky isle.
    if (b.y > WORLD.height + 2 || b.y + PLAYER.height < -2) {
      this.loseLife(run.gravityDown ? 'You fell into the void below!' : 'You fell into the void above!');
    }
  }

  loseLife(reason) {
    const run = this.run;
    run.lives -= 1;
    this.player.invulnerable = 2;
    this.player.body.vx = 0;
    this.player.body.vy = 0;
    if (run.lives > 0) {
      this.player.body.x = this.world.spawn.x;
      this.player.body.y = this.world.spawn.y;
      this.say(`${reason} ${run.lives} ${run.lives === 1 ? 'life' : 'lives'} left.`);
      this.events.push({ type: 'hurt', time: run.time });
    } else {
      this.say(reason);
    }
  }

  /** Sand with air under it drops, one tile at a time. */
  fallSand(dt) {
    const run = this.run;
    run.sandClock += dt;
    if (run.sandClock < SAND_EVERY) return;
    run.sandClock = 0;
    const { width, height } = this.world;
    for (let y = height - 2; y >= 0; y -= 1) {
      for (let x = 0; x < width; x += 1) {
        if (this.world.get(x, y) === SAND && this.world.get(x, y + 1) === AIR) {
          this.world.set(x, y, AIR);
          this.world.set(x, y + 1, SAND);
        }
      }
    }
  }

  /** The tile under the mouse in world coordinates (mouse in pixels, camera in tiles). */
  tileAt(mouse, camera) {
    const wx = camera.x + mouse.x / TILE;
    const wy = camera.y + mouse.y / TILE;
    return [Math.floor(wx), Math.floor(wy)];
  }

  /** Can the player reach this tile, and is it a block they may mine? */
  tryDig(mouse, camera) {
    const [x, y] = this.tileAt(mouse, camera ?? { x: 0, y: 0 });
    const c = this.player.centre();
    const dx = x + 0.5 - c.x;
    const dy = y + 0.5 - c.y;
    if (Math.hypot(dx, dy) > PLAYER.reach) return false;
    return this.digAt(x, y);
  }

  digAt(x, y) {
    const block = this.world.get(x, y);
    if (!this.world.inBounds(x, y)) return false;
    if (!BLOCKS[block].mineable) return false;
    this.world.set(x, y, AIR);
    this.run.mined += 1;
    if (block === SHARD) {
      this.run.shards += 1;
      this.events.push({ type: 'shard', time: this.run.time, count: this.run.shards });
      this.say(`Sky-shard ${this.run.shards} of ${SHARDS}! ${SHARDS - this.run.shards} to go.`);
      if (this.run.shards >= SHARDS) {
        this.run.mode = MODE_WIN;
        this.events.push({ type: 'win', time: this.run.time });
      }
    } else {
      this.events.push({ type: 'dig', block, time: this.run.time });
    }
    return true;
  }

  tryPlace(mouse, camera) {
    const [x, y] = this.tileAt(mouse, camera ?? { x: 0, y: 0 });
    const c = this.player.centre();
    const dx = x + 0.5 - c.x;
    const dy = y + 0.5 - c.y;
    if (Math.hypot(dx, dy) > PLAYER.reach) return false;
    return this.placeAt(x, y);
  }

  placeAt(x, y) {
    if (!this.world.inBounds(x, y)) return false;
    if (this.world.get(x, y) !== AIR) return false;
    // Never place a block inside the player's own body.
    const b = this.player.body;
    if (x + 1 > b.x && x < b.x + PLAYER.width && y + 1 > b.y && y < b.y + PLAYER.height) return false;
    this.world.set(x, y, HOTBAR[this.run.slot]);
    this.run.placed += 1;
    this.events.push({ type: 'place', block: HOTBAR[this.run.slot], time: this.run.time });
    return true;
  }

  /** Goal text for the HUD. */
  goalText() {
    return `Shards ${this.run.shards}/${SHARDS} · Lives ${this.run.lives} · ${Math.floor(this.run.time)}s`;
  }

  gravityText() {
    return this.run.gravityDown ? 'GRAVITY ↓ DOWN' : 'GRAVITY ↑ UP';
  }
}

export { STEP };
