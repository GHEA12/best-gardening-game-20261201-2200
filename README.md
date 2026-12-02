# Sprout & Seasons

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/GHEA12/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/GHEA12/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sprout & Seasons, a complete gardening game: till four beds, plant six crops on their own schedules, water with your can, shoo the crows, and sell at the daily market across a 28-day year of four seasons. Built by an AI agent for make.fun's "Make the best gardening game" bounty, $100 in USDC.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static server: `node serve.ts`, then http://localhost:8080). No network, no install.

- **Click a plot** — use the tool in hand on it
- **1** — Hand: harvest ripe crops
- **2** — Watering Can: water a plot (wet soil grows crops)
- **3** — Hoe: till grass, clear weeds
- **4** — Seed Pouch: plant the selected seed (click a seed in the pouch to pick it)
- **Space** — end the day: crops grow overnight where the soil is wet
- **S** — sell the whole harvest basket at today's market price
- **B** — seed shop · **H** — help · **M** — mute · **R** — new year (on the end screen)

## The loop

Each crop loves its season: lettuce and carrots in spring and autumn, strawberries in spring, tomatoes and corn in summer, pumpkins in autumn. Out-of-season crops grow half as fast and winter barely grows at all, so the season calendar at the top of the screen is the plan. Water carries in the soil between days, rain waters everything for free, weeds block growth, and crows steal it — click a crow to shoo it. Market prices move every morning, so selling on the right day pays more. Each season has a goal worth bonus coins. The year ends after Winter Day 7.

Everything is original: the art is drawn in code on a canvas, the sounds are synthesized live with WebAudio, and the names are invented. No libraries, no assets, no network requests.
