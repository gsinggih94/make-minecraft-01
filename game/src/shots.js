// The screenshot scenes behind ?shot=start|play|flip|end. Each one starts a
// fresh world from the seed and plays the real rules forward — the walker
// walks, digs and builds, gravity really flips — so the same seed always
// gives the same frame. No scene is posed by hand: every block broken or
// placed in a shot went through digAt/placeAt.

import { SHARD, STEP } from './config.js';
import { MODE_PLAY, MODE_TITLE } from './game.js';

/** Hold the controls for `seconds` of play. */
function play(game, seconds, controls) {
  for (let t = 0; t < seconds; t += STEP) {
    game.step(STEP, { move: 0, jump: false, slot: -1, dig: false, place: false, mouse: { x: 0, y: 0 }, ...controls });
  }
}

/** Walk toward tile column `x` for at most `steps` bursts, hopping as needed. */
function walkTo(game, x, steps) {
  for (let i = 0; i < steps; i += 1) {
    const cx = game.player.body.x + 0.35;
    if (Math.abs(cx - x) < 1) break;
    play(game, 0.05, { move: cx < x ? 1 : -1, jump: true });
  }
  play(game, 0.5, {});
}

/** Dig the two columns under the player, one tile at a time, sinking as it goes. */
function digDown(game, depth) {
  for (let i = 0; i < depth; i += 1) {
    const b = game.player.body;
    const y = Math.floor(b.y + 1.75);
    game.digAt(Math.floor(b.x), y);
    game.digAt(Math.floor(b.x + 0.74), y);
    play(game, 0.3, {});
  }
}

function nearestShard(game, sky) {
  const b = game.player.body;
  const list = game.world.shards.filter(([, y]) => (sky ? y < 20 : y >= 20));
  list.sort((p, q) => Math.abs(p[0] - b.x) - Math.abs(q[0] - b.x));
  return list[0];
}

/**
 * Set `game` to the named scene (start, play, flip or end; any other name is
 * start). The game is left paused on the staged frame.
 */
export function stageShot(name, game) {
  game.reset();
  if (name !== 'play' && name !== 'flip' && name !== 'end') {
    game.run.mode = MODE_TITLE;
    return;
  }
  game.run.mode = MODE_PLAY;
  play(game, 0.5, {});

  if (name === 'play') {
    // Walk to the nearest buried shard, dig down to it and take it.
    const [gx, gy] = nearestShard(game, false);
    walkTo(game, gx, 400);
    digDown(game, Math.max(0, gy - Math.floor(game.player.body.y + 1.7) + 1));
    if (game.world.get(gx, gy) === SHARD) game.digAt(gx, gy);
    // Stack two blocks in the dug shaft above the explorer: dirt, then wood.
    game.run.slot = 0;
    const px = Math.floor(game.player.body.x + 0.35);
    const py = Math.floor(game.player.body.y);
    game.placeAt(px, py - 2);
    game.run.slot = 1;
    game.placeAt(px, py - 3);
    play(game, 1.0, {});
    game.run.time += 71;
    game.say(`Sky-shard ${game.run.shards} of 6 — flip gravity with G!`);
    return;
  }

  if (name === 'flip') {
    // Flip gravity, fall UP onto the sky isle, then mine the moss above
    // the explorer's head and lay a brick platform beneath their feet.
    game.flipGravity();
    play(game, 3.5, {});
    const b = game.player.body;
    const cx = Math.floor(b.x + 0.35);
    const cx2 = Math.floor(b.x + 0.74);
    const headY = Math.floor(b.y - 0.5);
    // Mine the moss above the explorer's head, both columns it spans.
    game.digAt(cx, headY);
    game.digAt(cx2, headY);
    game.digAt(cx, headY - 1);
    play(game, 0.6, {});
    game.run.slot = 3;
    // A brick platform under the explorer's feet (one row clear of the body).
    const footY = Math.floor(b.y + 1.7) + 1;
    game.placeAt(cx - 1, footY);
    game.placeAt(cx + 1, footY);
    play(game, 0.8, {});
    game.run.time += 133;
    game.say('Gravity UP — building on the sky isle!');
    return;
  }

  // end: take every shard, so the win screen shows the finished game.
  for (const [gx, gy] of game.world.shards.slice()) {
    if (game.world.get(gx, gy) === SHARD) game.digAt(gx, gy);
  }
  game.run.time += 312;
}
