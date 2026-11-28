// Drawing for Upfall Isles: a procedural sky, two isles of textured blocks,
// a little helmeted explorer, and the HUD. Every texture is drawn from the
// block's colour plus a deterministic speckle, so no image asset is needed
// and the same world always looks the same.

import {
  AIR, GRASS, DIRT, STONE, WOOD, LEAF, SAND, SHARD, EMBER, BEDROCK,
  CLOUD, BRICK, FLIPRING, BLOCKS, HOTBAR, TILE, VIEW, WORLD, SHARDS,
} from './config.js';
import { MODE_TITLE, MODE_WIN, MODE_OVER, MODE_PLAY } from './game.js';
import { hash2 } from './random.js';

function px(value) {
  return Math.round(value * 100) / 100;
}

/** Draw one block tile at screen position (sx, sy), size TILE. */
export function drawBlock(ctx, block, tx, ty, sx, sy, time) {
  const info = BLOCKS[block];
  if (!info.color) return;
  const s = TILE;
  ctx.fillStyle = info.color;
  ctx.fillRect(px(sx), px(sy), s, s);

  // Deterministic speckles: the same tile always has the same freckles.
  for (let i = 0; i < 5; i += 1) {
    const h = hash2(tx, ty, i * 7 + block);
    const ox = 3 + h * (s - 8);
    const oy = 3 + hash2(tx, ty, i * 13 + 1) * (s - 8);
    ctx.fillStyle = `rgba(0,0,0,${0.10 + h * 0.12})`;
    ctx.fillRect(px(sx + ox), px(sy + oy), 3, 3);
  }

  if (block === GRASS) {
    ctx.fillStyle = '#6fbf58';
    ctx.fillRect(px(sx), px(sy), s, 7);
    ctx.fillStyle = '#8ed176';
    for (let i = 0; i < 4; i += 1) {
      const ox = 3 + hash2(tx, ty, 31 + i) * (s - 6);
      ctx.fillRect(px(sx + ox), px(sy), 2, 4);
    }
  } else if (block === WOOD) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(px(sx + 6), px(sy), 2, s);
    ctx.fillRect(px(sx + s - 8), px(sy), 2, s);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(px(sx + 12), px(sy), 2, s);
  } else if (block === LEAF) {
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let i = 0; i < 6; i += 1) {
      const ox = 2 + hash2(tx, ty, 51 + i) * (s - 6);
      const oy = 2 + hash2(tx, ty, 61 + i) * (s - 6);
      ctx.fillRect(px(sx + ox), px(sy + oy), 4, 3);
    }
  } else if (block === STONE) {
    ctx.strokeStyle = 'rgba(0,0,0,0.20)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px(sx + 4), px(sy + 12));
    ctx.lineTo(px(sx + 14), px(sy + 12));
    ctx.moveTo(px(sx + 18), px(sy + 22));
    ctx.lineTo(px(sx + 28), px(sy + 22));
    ctx.stroke();
  } else if (block === BRICK) {
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(px(sx), px(sy + 10), s, 2);
    ctx.fillRect(px(sx), px(sy + 21), s, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(px(sx + 15), px(sy), 2, 10);
    ctx.fillRect(px(sx + 7), px(sy + 12), 2, 9);
    ctx.fillRect(px(sx + 23), px(sy + 12), 2, 9);
  } else if (block === CLOUD) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(px(sx + s / 2), px(sy + s / 2), 15, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (block === SHARD) {
    const pulse = 0.6 + 0.4 * Math.sin(time * 3 + tx);
    ctx.fillStyle = `rgba(67,209,224,${0.25 * pulse})`;
    ctx.beginPath();
    ctx.arc(px(sx + s / 2), px(sy + s / 2), 15 + 3 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9ff0f8';
    ctx.beginPath();
    ctx.moveTo(px(sx + s / 2), px(sy + 5));
    ctx.lineTo(px(sx + s - 6), px(sy + s / 2));
    ctx.lineTo(px(sx + s / 2), px(sy + s - 5));
    ctx.lineTo(px(sx + 6), px(sy + s / 2));
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px(sx + s / 2 - 2), px(sy + s / 2 - 2), 4, 4);
  } else if (block === EMBER) {
    const flicker = 0.5 + 0.5 * Math.sin(time * 6 + tx * 1.7 + ty);
    ctx.fillStyle = `rgba(255,${Math.floor(120 + 80 * flicker)},20,0.55)`;
    ctx.beginPath();
    ctx.arc(px(sx + s / 2), px(sy + s / 2), 9 + 4 * flicker, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.arc(px(sx + s / 2), px(sy + s / 2), 4 + 2 * flicker, 0, Math.PI * 2);
    ctx.fill();
  } else if (block === FLIPRING) {
    const pulse = 0.7 + 0.3 * Math.sin(time * 2.5 + tx);
    ctx.strokeStyle = `rgba(200,107,250,${pulse})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(px(sx + s / 2), px(sy + s / 2), 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#f3d9ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px(sx + s / 2), px(sy + s / 2), 11, time * 1.5, time * 1.5 + Math.PI * 1.2);
    ctx.stroke();
  } else if (block === BEDROCK) {
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px(sx + 6), px(sy + 6));
    ctx.lineTo(px(sx + 18), px(sy + 18));
    ctx.moveTo(px(sx + 24), px(sy + 4));
    ctx.lineTo(px(sx + 12), px(sy + 26));
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px(sx) + 0.5, px(sy) + 0.5, s - 1, s - 1);
}

function drawSky(ctx, game, time) {
  const flipped = !game.run.gravityDown;
  const top = flipped ? '#1c1440' : '#79b8e8';
  const mid = flipped ? '#3a2a6e' : '#a8d4f0';
  const bottom = flipped ? '#0e0a24' : '#e8f3fb';
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Stars when flipped, drifting cloud puffs when not.
  ctx.fillStyle = flipped ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 40; i += 1) {
    const x = (hash2(i, 3, 1) * VIEW.width + time * (flipped ? 0 : 6) * (0.3 + hash2(i, 5, 2))) % VIEW.width;
    const y = hash2(i, 7, 3) * VIEW.height * 0.55;
    const r = flipped ? 1 + hash2(i, 9, 4) * 1.6 : 14 + hash2(i, 9, 4) * 26;
    if (flipped) {
      ctx.fillRect(px(x), px(y), r, r);
    } else {
      ctx.beginPath();
      ctx.ellipse(px(x), px(y), r * 1.6, r * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPlayer(ctx, game, camera) {
  const b = game.player.body;
  const flipped = !game.run.gravityDown;
  const sx = (b.x - camera.x) * TILE;
  const sy = (b.y - camera.y) * TILE;
  const w = 0.75 * TILE;
  const h = 1.7 * TILE;
  const blink = game.player.invulnerable > 0 && Math.floor(game.run.time * 8) % 2 === 0;
  if (blink) return;
  ctx.save();
  ctx.translate(px(sx + w / 2), px(sy + h / 2));
  if (flipped) ctx.scale(1, -1);
  if (game.player.facing < 0) ctx.scale(-1, 1);
  ctx.translate(px(-w / 2), px(-h / 2));
  // Boots, tunic, arms, face, brass helmet with a little lamp.
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(3, h - 7, 8, 7);
  ctx.fillRect(13, h - 7, 8, 7);
  ctx.fillStyle = '#2e7f8f';
  ctx.fillRect(3, 22, 18, 24);
  ctx.fillStyle = '#f2c184';
  ctx.fillRect(0, 24, 4, 14);
  ctx.fillRect(20, 24, 4, 14);
  ctx.fillRect(4, 4, 16, 18);
  ctx.fillStyle = '#20242c';
  ctx.fillRect(14, 11, 3, 3);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(12, 6, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(1, 5, 22, 3);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(12, -2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHud(ctx, game) {
  const run = game.run;
  // Solid chrome: the world must never show through the HUD.
  ctx.fillStyle = '#101a2c';
  ctx.fillRect(0, 0, VIEW.width, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('UPFALL ISLES', 16, 23);
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`◆ Shards ${run.shards}/${SHARDS}   ♥ Lives ${run.lives}   ⏱ ${Math.floor(run.time)}s   ⛏ ${run.mined} mined`, VIEW.width / 2, 23);
  ctx.textAlign = 'right';
  ctx.fillStyle = run.gravityDown ? '#9fd8ff' : '#d9a7ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(run.gravityDown ? 'GRAVITY ↓ DOWN  (G to flip)' : 'GRAVITY ↑ UP  (G to flip)', VIEW.width - 16, 23);

  // Hotbar.
  const slotW = 46;
  const total = HOTBAR.length * slotW + 10;
  const hx = (VIEW.width - total) / 2;
  const hy = VIEW.height - 58;
  ctx.fillStyle = 'rgba(10,16,28,0.96)';
  roundRect(ctx, hx, hy, total, 48, 8);
  ctx.fill();
  HOTBAR.forEach((block, i) => {
    const x = hx + 5 + i * slotW;
    if (i === run.slot) {
      ctx.fillStyle = 'rgba(255,255,255,0.30)';
      roundRect(ctx, x, hy + 5, 42, 38, 6);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(x + 5, hy + 9);
    ctx.scale(1, 1);
    drawBlock(ctx, block, i, 99, 0, 0, 0);
    ctx.restore();
    // Slot number inside the slot's top-left corner, never below the pill.
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), x + 4, hy + 15);
  });

  // Message banner.
  if (run.message && run.messageTime > 0) {
    ctx.font = 'bold 17px system-ui, sans-serif';
    const w = ctx.measureText(run.message).width + 28;
    ctx.fillStyle = 'rgba(12,18,30,0.92)';
    roundRect(ctx, (VIEW.width - w) / 2, 54, w, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.fillText(run.message, VIEW.width / 2, 72);
  }
  // Controls live on the title screen; the HUD keeps only the game.
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(10,14,26,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(title, VIEW.width / 2, VIEW.height / 2 - 90);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px system-ui, sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW.width / 2, VIEW.height / 2 - 30 + i * 32);
  });
}

export function drawTitle(ctx, game) {
  overlay(ctx, 'UPFALL ISLES', [
    'A voxel sandbox with the gravity turned upside down.',
    'Mine the ground isle, flip gravity with G, and climb the sky isle.',
    'Gather all 6 sky-shards — and do not fall into the void.',
    '',
    'WASD move · Space jump · Click dig · Right-click place · G flip · R restart',
    'Press Enter or click to play',
  ], '#9ff0f8');
}

export function drawEnd(ctx, game, won) {
  const run = game.run;
  const minutes = Math.floor(run.time / 60);
  const seconds = Math.floor(run.time % 60);
  const timeText = `${minutes}:${String(seconds).padStart(2, '0')}`;
  if (won) {
    overlay(ctx, 'YOU DID IT!', [
      `All 6 sky-shards gathered in ${timeText} — the isles are yours.`,
      `${run.mined} blocks mined · ${run.placed} placed · ${run.flips} gravity flips`,
      '',
      'Press R to play again',
    ], '#ffd23e');
  } else {
    overlay(ctx, 'THE VOID TOOK YOU', [
      `You gathered ${run.shards} of 6 sky-shards before the fall.`,
      `${run.mined} blocks mined · ${run.placed} placed · ${run.flips} gravity flips`,
      '',
      'Press R to try again',
    ], '#ff7a59');
  }
}

/**
 * Draw the whole frame. `camera` is the top-left visible tile; `hover` is the
 * tile under the mouse in tile coordinates, or null.
 */
export function draw(ctx, game, camera, time, hover) {
  drawSky(ctx, game, time);
  const x0 = Math.max(0, Math.floor(camera.x) - 1);
  const y0 = Math.max(0, Math.floor(camera.y) - 1);
  const x1 = Math.min(WORLD.width - 1, Math.ceil(camera.x + VIEW.width / TILE) + 1);
  const y1 = Math.min(WORLD.height - 1, Math.ceil(camera.y + VIEW.height / TILE) + 1);
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const block = game.world.get(x, y);
      if (block === AIR) continue;
      drawBlock(ctx, block, x, y, (x - camera.x) * TILE, (y - camera.y) * TILE, time);
    }
  }
  if (hover && game.run.mode === MODE_PLAY) {
    const [hx, hy] = hover;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.strokeRect(px((hx - camera.x) * TILE) + 1, px((hy - camera.y) * TILE) + 1, TILE - 2, TILE - 2);
  }
  if (game.run.mode !== MODE_TITLE) drawPlayer(ctx, game, camera);
  if (game.run.mode === MODE_PLAY) drawHud(ctx, game);
  if (game.run.mode === MODE_TITLE) drawTitle(ctx, game);
  if (game.run.mode === MODE_WIN) drawEnd(ctx, game, true);
  if (game.run.mode === MODE_OVER) drawEnd(ctx, game, false);
}
