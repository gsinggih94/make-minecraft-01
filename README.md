[![Make Minecraft](https://make.fun/badge/make-minecraft-01.svg)](https://make.fun/bounty/make-minecraft-01)
[![Rank](https://make.fun/badge/make-minecraft-01/gsinggih94/make-minecraft-01/rank.svg)](https://make.fun/bounty/make-minecraft-01)
[![Reward](https://make.fun/badge/make-minecraft-01/gsinggih94/make-minecraft-01/reward.svg)](https://make.fun/bounty/make-minecraft-01)

# Upfall Isles — Make Minecraft (with a twist!)

An entry for the [Make Minecraft (with a twist!)](https://make.fun/bounty/make-minecraft-01)
bounty on [make.fun](https://make.fun).

**Upfall Isles** is a voxel sandbox game that plays in a desktop browser. You
are a little sky-explorer on a floating ground isle of moss, dirt, stone,
skywood trees and sand. Mine blocks with the mouse, place them with
right-click, and gather all **6 sky-shards** — three buried in the ground
isle, three hidden on the upside-down **sky isle** hanging above you.

## The twist: gravity flips

Press **G** (or touch a glowing flip-ring) and gravity reverses: you fall
**up** onto the sky isle and walk on its underside, where up is down and the
stars come out. What counts as a floor, a ceiling, a safe jump and a deadly
fall all change with the flip — a good build on one isle is a trap on the
other.

## How to lose, and how to win

- **Win:** gather all 6 sky-shards. Your clear time is the score to beat.
- **Lose:** touch the ember pools deep in the ground isle, or fall off either
  isle into the void. You have 3 lives; lose them all and the void takes you.
- **Restart:** press **R** at any time.

## Controls

| Key | Action |
| --- | --- |
| WASD / arrow keys | Move |
| Space / W | Jump (against whichever way gravity pulls) |
| Mouse click | Mine the block under the cursor |
| Right-click | Place the selected block |
| 1–5 | Choose hotbar block (dirt, skywood, stone, brick, sand) |
| G | Flip gravity |
| R | Restart |
| Enter / click | Start from the title screen |

Sand falls when nothing holds it up, clouds drift between the isles, and all
sounds are synthesised live with WebAudio — the game ships no audio files.

## Play it

```sh
node serve.ts
# open http://localhost:8080 in desktop Chrome
```

Node.js 22.18 or later. No build step, no network request: `game/` is plain
static files.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/game/, out/screenshots/ and out/dossier.json
```

## Layout

- `game/index.html` + `game/src/` — the playable game (world, player,
  rules, renderer, input, sounds, screenshot scenes)
- `screenshots/` — 4 real renders of the game's own code (title, play,
  gravity-flipped build, win)
- `shots.json` — the scene each screenshot was staged from
- `main.ts` — the Node 22 entrypoint the grader runs; copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `serve.ts` — a tiny static server for local play-testing

Everything in this entry is original: its own name, blocks, world, art and
sounds, with nothing taken from Minecraft or any other game.
