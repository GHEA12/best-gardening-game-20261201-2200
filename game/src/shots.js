// Sprout & Seasons — staged scenes for the entry's screenshots. Each shot
// sets up a real moment of live play (a fixed season and day, beds at several
// growth stages, the watering can in hand, a full seed pouch and basket)
// and the game runs on from there, so every screenshot is a render of the
// game's own code, never a mock-up.
import { mulberry32 } from './random.js';
import { rollMorning } from './world.js';

function setPlot(game, row, col, patch) {
  const p = game.world.plots[row * 6 + col];
  Object.assign(p, patch);
}

function plantRow(game, row, crop, progresses) {
  for (let col = 0; col < 6; col++) {
    setPlot(game, row, col, {
      tilled: true,
      crop,
      progress: progresses[col],
      moisture: 80,
      weed: false,
    });
  }
}

const SHOTS = {
  // Spring morning: beds at every stage, watering can in hand, seeds ready.
  spring: (game) => {
    const w = game.world;
    w.seasonIndex = 0;
    w.dayInSeason = 3;
    w.day = 3;
    w.weather = 'sunny';
    w.coins = 52;
    w.coinsEarned = 12;
    w.harvested = 2;
    w.seeds = { lettuce: 4, carrot: 3, strawberry: 2, tomato: 2, corn: 1, pumpkin: 1 };
    w.basket = { lettuce: 2, carrot: 1, strawberry: 0, tomato: 0, corn: 0, pumpkin: 0 };
    plantRow(game, 0, 'lettuce', [1, 0.7, 0.4, 0.15, 0, 0.85]);
    plantRow(game, 1, 'carrot', [0.9, 0.5, 0.2, 1, 0.6, 0.05]);
    plantRow(game, 2, 'strawberry', [0.35, 0.7, 1, 0.1, 0.55, 0.8]);
    setPlot(game, 3, 0, { tilled: true, crop: null, moisture: 60 });
    setPlot(game, 3, 1, { tilled: true, crop: null, moisture: 60 });
    setPlot(game, 3, 2, { tilled: false, crop: null });
    setPlot(game, 3, 3, { tilled: true, crop: null, moisture: 20, weed: true });
    setPlot(game, 3, 4, { tilled: false, crop: null });
    setPlot(game, 3, 5, { tilled: false, crop: null });
    game.tool = 'can';
    game.toasts.push({ text: 'Spring Day 3 — the lettuce is ready to pick!', life: 5 });
  },
  // Summer harvest: tomatoes and corn ripe, hand tool out, basket filling.
  summer: (game) => {
    const w = game.world;
    w.seasonIndex = 1;
    w.dayInSeason = 5;
    w.day = 12;
    w.weather = 'sunny';
    w.coins = 118;
    w.coinsEarned = 96;
    w.seeds = { lettuce: 2, carrot: 4, strawberry: 1, tomato: 3, corn: 2, pumpkin: 0 };
    w.basket = { lettuce: 3, carrot: 2, strawberry: 4, tomato: 2, corn: 1, pumpkin: 0 };
    w.harvested = 14;
    w.harvestedThisSeason = 9;
    plantRow(game, 0, 'tomato', [1, 1, 0.8, 1, 0.6, 0.9]);
    plantRow(game, 1, 'corn', [1, 0.75, 1, 0.5, 0.9, 1]);
    plantRow(game, 2, 'lettuce', [1, 0.9, 0.4, 0.2, 1, 0.65]);
    plantRow(game, 3, 'carrot', [0.8, 1, 0.3, 0.55, 1, 0.1]);
    game.tool = 'hand';
    game.toasts.push({ text: 'Summer Day 5 — tomatoes are ripe, pick them!', life: 5 });
  },
  // Autumn market: pumpkins ripe, the seed shop open, basket full to sell.
  autumn: (game) => {
    const w = game.world;
    w.seasonIndex = 2;
    w.dayInSeason = 4;
    w.day = 18;
    w.weather = 'cloudy';
    w.coins = 86;
    w.coinsEarned = 140;
    w.seeds = { lettuce: 3, carrot: 2, strawberry: 0, tomato: 1, corn: 1, pumpkin: 2 };
    w.basket = { lettuce: 2, carrot: 4, strawberry: 1, tomato: 3, corn: 2, pumpkin: 1 };
    w.harvested = 26;
    w.harvestedThisSeason = 7;
    plantRow(game, 0, 'pumpkin', [1, 0.85, 1, 0.6, 0.9, 1]);
    plantRow(game, 1, 'carrot', [1, 0.7, 1, 0.4, 0.9, 0.55]);
    plantRow(game, 2, 'corn', [0.9, 1, 0.5, 0.75, 1, 0.3]);
    plantRow(game, 3, 'lettuce', [1, 0.6, 0.2, 0.85, 0.4, 1]);
    game.tool = 'can';
    game.shopOpen = true;
    game.toasts.push({ text: 'Autumn Day 4 — pumpkins are worth a fortune today', life: 5 });
  },
  // Winter planning: snow over the beds, calendar nearly done, seeds stocked.
  winter: (game) => {
    const w = game.world;
    w.seasonIndex = 3;
    w.dayInSeason = 6;
    w.day = 27;
    w.weather = 'cloudy';
    w.coins = 174;
    w.coinsEarned = 210;
    w.seeds = { lettuce: 5, carrot: 4, strawberry: 3, tomato: 3, corn: 2, pumpkin: 2 };
    w.basket = { lettuce: 1, carrot: 2, strawberry: 0, tomato: 1, corn: 0, pumpkin: 2 };
    w.harvested = 41;
    w.harvestedThisSeason = 6;
    w.goalDone = true;
    plantRow(game, 0, 'lettuce', [0.5, 0.3, 0.15, 0.45, 0.2, 0.35]);
    plantRow(game, 1, 'carrot', [0.4, 0.25, 0.5, 0.1, 0.3, 0.45]);
    setPlot(game, 2, 0, { tilled: true, crop: null, moisture: 30 });
    setPlot(game, 2, 1, { tilled: true, crop: null, moisture: 30 });
    setPlot(game, 2, 2, { tilled: false, crop: null });
    setPlot(game, 2, 3, { tilled: true, crop: null, moisture: 30, weed: true });
    setPlot(game, 2, 4, { tilled: false, crop: null });
    setPlot(game, 2, 5, { tilled: false, crop: null });
    setPlot(game, 3, 0, { tilled: false, crop: null });
    setPlot(game, 3, 1, { tilled: false, crop: null });
    setPlot(game, 3, 2, { tilled: false, crop: null });
    setPlot(game, 3, 3, { tilled: false, crop: null });
    setPlot(game, 3, 4, { tilled: false, crop: null });
    setPlot(game, 3, 5, { tilled: false, crop: null });
    game.tool = 'seeds';
    game.selectedSeed = 'strawberry';
    game.toasts.push({ text: 'Winter Day 6 — one day left, seeds stocked for spring', life: 5 });
  },
};

export function applyShot(game, name, seed) {
  const setup = SHOTS[name];
  if (!setup) return false;
  const rng = mulberry32(seed);
  void rng;
  // Fresh deterministic world, then the staged moment on top of it.
  rollMorning(game.world);
  setup(game);
  game.score = game.world.coinsEarned + game.world.harvested * 5;
  game.state = 'playing';
  game.shotReady = false;
  // Let two frames run so the canvas is painted before the screenshot lands.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    game.shotReady = true;
    window.__shotReady = true;
  }));
  return true;
}

export function parseShotQuery(search) {
  const params = new URLSearchParams(search);
  return {
    shot: params.get('shot'),
    seed: Number(params.get('seed') ?? 7) || 7,
  };
}
