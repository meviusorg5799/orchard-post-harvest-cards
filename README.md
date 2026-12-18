# ORCHARD POST — The Harvest Card Round

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/meviusorg5799/orchard-post-harvest-cards/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/meviusorg5799/orchard-post-harvest-cards/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A bright, sunny card game about running an orchard stall — not another dark
duel. You and a rival grower plant fruit cards into three orchard rows, watch
the weather forecast, and harvest crates before the market bell. Vintage
fruit-crate label art: cream paper, orchard green, apple red, plum purple,
pear yellow and sky blue, with big readable cards.

## How to play

- Each round you get **sun drops** (3 at first, growing every round). Play
  cards from your 5-card hand into your 3 rows: click a card, then a row —
  or press `1`–`5`, arrow keys to pick a row, `Enter` to plant.
- Suits are **Apple, Pear, Plum and Berry**. A row planted all in one suit
  earns the **Orchard Row ×2** combo; mixed rows still score their yield.
- The **weather** (Sun / Rain / Frost / Wind) boosts some suits and chills
  others, and tomorrow's forecast is always telegraphed — plant for it.
- Your rival's hand sits face-down at the top with one **intent card**
  revealed, so you can see what they mean to plant next. Rival growers plant
  their own rows between your turns.
- Press **Harvest** (`H`) to end the round: rows are tallied into **crates**
  and **coins** in the combo log, with every bonus named. First to 10 crates,
  or ahead after 6 rounds, wins the market day.
- `U` undoes your last planting before harvest, `P` pauses, `R` restarts,
  `M` mutes the generated plucks and chimes.

## What's inside

- A **40-card pool**: fruit, growers and tools (Ladder, Press, Beehive,
  Scarecrow) with immediate effects, plus weather tricks.
- **4 rival growers** on a ladder — Pippa Pear, Bram Berry, Madame Plum and
  Old Man Orchard — each with a favoured suit, deck lean and personality lines.
- **Draft 1-of-3** between matches: pick a card to add to your deck, then face
  the next rival.
- **3 difficulties**, a **seeded daily orchard** (same seed, same shuffle),
  a how-to panel, pause/restart/mute, and both a **win screen** (Market
  Champion stamp) and a **loss screen** (the rival takes the stall) — the win
  screen is screenshot 4; the loss screen is one lost match away in-game.
- Deterministic demo states for screenshots: `?shot=cover|title|harvest|win|loss&seed=7`.

## Run it

Static and offline: open `game/index.html`, or serve the folder with any
static server. `node main.ts` copies `game/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json`.

Source is split by job under `game/src/`: `cards.js`, `rivals.js`,
`weather.js`, `state.js`, `ai-grower.js`, `harvest.js`, `draft.js`,
`audio.js`, `input.js`, `render-cards.js`, `render-table.js`, `main.js`.

MIT licensed — see `LICENSE` (SPDX-License-Identifier: MIT).
