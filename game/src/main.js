// Bootstrap for Upfall Isles: sizes the canvas, follows the explorer with
// the camera, runs the fixed-step loop, and stages screenshot scenes when
// the page opens with ?shot=start|play|flip|end&seed=N.

import { VIEW, TILE, WORLD, STEP } from './config.js';
import { Game, MODE_TITLE, MODE_PLAY } from './game.js';
import { draw } from './render.js';
import { Input } from './input.js';
import { Audio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shot = params.get('shot');
const game = new Game(seed);
const input = new Input(canvas);
const audio = new Audio();

const camera = { x: 0, y: 0 };

/** Keep the camera on the explorer, clamped inside the world. */
function followCamera() {
  const c = game.player.centre();
  const vw = VIEW.width / TILE;
  const vh = VIEW.height / TILE;
  camera.x = Math.max(0, Math.min(WORLD.width - vw, c.x - vw / 2));
  camera.y = Math.max(0, Math.min(WORLD.height - vh, c.y - vh / 2));
}

/** The tile under the mouse, for the hover outline. */
function hoverTile() {
  if (game.run.mode !== MODE_PLAY) return null;
  const tx = Math.floor(camera.x + input.mouse.x / TILE);
  const ty = Math.floor(camera.y + input.mouse.y / TILE);
  if (tx < 0 || tx >= WORLD.width || ty < 0 || ty >= WORLD.height) return null;
  return [tx, ty];
}

if (shot) {
  // Screenshot mode: stage the scene with the real rules, draw it once and
  // stop. The frame the browser captures is the staged frame, every time.
  stageShot(shot, game);
  followCamera();
  draw(ctx, game, camera, game.run.time, null);
  window.__shotReady = true;
} else {
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    const controls = input.read(game.run.slot);
    if (controls.restart && game.run.mode !== MODE_TITLE) {
      game.reset();
      game.start();
    } else if (game.run.mode === MODE_TITLE && controls.start) {
      game.start();
    }
    while (accumulator >= STEP) {
      accumulator -= STEP;
      game.step(STEP, controls);
    }
    // Dig and place once per frame, on the tile under the mouse.
    if (game.run.mode === MODE_PLAY) {
      if (controls.dig) game.tryDig(controls.mouse, camera);
      if (controls.place) game.tryPlace(controls.mouse, camera);
    }
    // Consume one-shot keys once per frame, not once per fixed step.
    followCamera();
    draw(ctx, game, camera, game.run.time, hoverTile());
    if (game.events.length > 0) {
      audio.playEvents(game.events);
      game.events.length = 0;
    }
  }
  requestAnimationFrame(frame);
}
