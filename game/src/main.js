// Sprout & Seasons — the game loop and state machine. Title, playing and
// year-end; the day clock, the market and the season goals all tick here,
// and the canvas is painted every frame.
import { CROPS, CROP_ORDER, TOOLS } from './config.js';
import { mulberry32 } from './random.js';
import { checkGoal, createWorld, endDay, plotAt, rollMorning, sellBasket, stageOfPlot } from './world.js';
import { createAudio, sfx, unlockAudio } from './audio.js';
import { bindInput, consumeClick, consumeKey, createInput, endFrameInput, inRect } from './input.js';
import { drawGame, plotFromPoint } from './render.js';
import { applyShot, parseShotQuery } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const seed = 20261201;
const game = {
  state: 'title', // title | playing | over
  time: 0,
  world: createWorld(seed),
  input: createInput(),
  audio: createAudio(),
  tool: 'can',
  selectedSeed: 'lettuce',
  toasts: [],
  score: 0,
  shopOpen: false,
  helpOpen: false,
  seedRows: {},
  toolRows: {},
  endDayBtn: null,
  sellBtn: null,
  shopBtn: null,
  shopRows: {},
  shopCloseBtn: null,
  muteBtn: null,
  helpBtn: null,
  helpCloseBtn: null,
  shotReady: false,
};

rollMorning(game.world);
bindInput(canvas, game.input);

function toast(text) {
  game.toasts.push({ text, life: 4 });
  if (game.toasts.length > 3) game.toasts.shift();
}

function updateScore() {
  game.score = game.world.coinsEarned + game.world.harvested * 5;
}

function resetGame() {
  game.world = createWorld(seed + game.world.day);
  rollMorning(game.world);
  game.toasts = [];
  game.score = 0;
  game.tool = 'can';
  game.selectedSeed = 'lettuce';
  game.shopOpen = false;
  game.helpOpen = false;
  game.state = 'playing';
  toast('Spring Day 1 — hoe the grass, plant seeds, water them.');
}

function buySeed(cropId) {
  const world = game.world;
  const crop = CROPS[cropId];
  if (world.coins < crop.seed) {
    toast(`Not enough coins for ${crop.name} seeds.`);
    sfx(game.audio, 'error');
    return;
  }
  world.coins -= crop.seed;
  world.seeds[cropId] += 1;
  sfx(game.audio, 'coin');
  toast(`Bought 1 ${crop.name} seed for ${crop.seed} coins.`);
}

function useToolOnPlot(plot) {
  const world = game.world;
  if (game.tool === 'hoe') {
    if (plot.weed) {
      plot.weed = false;
      sfx(game.audio, 'weed');
      toast('Weed cleared — the bed breathes again.');
    } else if (!plot.tilled) {
      plot.tilled = true;
      plot.moisture = 20;
      sfx(game.audio, 'till');
      toast('Tilled! Now plant a seed.');
    } else if (plot.crop) {
      toast('Something grows here — harvest it first.');
    } else {
      toast('Already tilled. Plant a seed [4].');
    }
    return;
  }
  if (game.tool === 'can') {
    if (!plot.tilled) {
      toast('Till the grass first [3].');
      sfx(game.audio, 'error');
      return;
    }
    plot.moisture = 100;
    sfx(game.audio, 'water');
    toast('Watered — the soil is dark and happy.');
    return;
  }
  if (game.tool === 'hand') {
    if (plot.crop && stageOfPlot(plot) === 3) {
      const id = plot.crop;
      world.basket[id] += 1;
      world.harvested += 1;
      world.harvestedThisSeason += 1;
      if (id === 'pumpkin') world.pumpkinsThisSeason += 1;
      plot.crop = null;
      plot.progress = 0;
      plot.sparkle = 1;
      sfx(game.audio, 'harvest');
      toast(`Harvested a ${CROPS[id].name}! Sell it in the basket.`);
      if (checkGoal(world)) {
        sfx(game.audio, 'goal');
        toast('Season goal done! Bonus coins in your purse.');
      }
      updateScore();
    } else if (plot.crop) {
      toast('Not ripe yet — water it and wait a day.');
      sfx(game.audio, 'error');
    } else {
      toast('Nothing to pick here.');
    }
    return;
  }
  if (game.tool === 'seeds') {
    const id = game.selectedSeed;
    if (!plot.tilled) {
      toast('Till the grass first [3].');
      sfx(game.audio, 'error');
      return;
    }
    if (plot.weed) {
      toast('Clear the weed first [3].');
      sfx(game.audio, 'error');
      return;
    }
    if (plot.crop) {
      toast('Something already grows here.');
      sfx(game.audio, 'error');
      return;
    }
    if (world.seeds[id] <= 0) {
      toast(`Out of ${CROPS[id].name} seeds — buy more in the Shop [B].`);
      sfx(game.audio, 'error');
      return;
    }
    world.seeds[id] -= 1;
    plot.crop = id;
    plot.progress = 0;
    sfx(game.audio, 'plant');
    toast(`Planted ${CROPS[id].name}. Water it!`);
    return;
  }
}

function handleClick(click) {
  unlockAudio(game.audio);
  const { x, y } = click;
  if (game.state === 'title') {
    resetGame();
    return;
  }
  if (game.state === 'over') return;

  // Shop overlay eats clicks first.
  if (game.shopOpen) {
    for (const id of CROP_ORDER) {
      const btn = game.shopRows[id];
      if (btn && inRect(x, y, btn)) {
        buySeed(id);
        return;
      }
    }
    if (game.shopCloseBtn && inRect(x, y, game.shopCloseBtn)) {
      game.shopOpen = false;
      return;
    }
    return;
  }
  // Help overlay.
  if (game.helpOpen) {
    if (game.helpCloseBtn && inRect(x, y, game.helpCloseBtn)) game.helpOpen = false;
    return;
  }

  // Seed pouch rows.
  for (const id of CROP_ORDER) {
    const row = game.seedRows[id];
    if (row && inRect(x, y, row)) {
      game.selectedSeed = id;
      game.tool = 'seeds';
      sfx(game.audio, 'plant');
      return;
    }
  }
  // Tool belt rows.
  for (const tool of Object.keys(TOOLS)) {
    const row = game.toolRows[tool];
    if (row && inRect(x, y, row)) {
      game.tool = tool;
      return;
    }
  }
  // Buttons.
  if (game.endDayBtn && inRect(x, y, game.endDayBtn)) {
    doEndDay();
    return;
  }
  if (game.sellBtn && inRect(x, y, game.sellBtn)) {
    doSell();
    return;
  }
  if (game.shopBtn && inRect(x, y, game.shopBtn)) {
    game.shopOpen = true;
    return;
  }
  if (game.muteBtn && inRect(x, y, game.muteBtn)) {
    game.audio.muted = !game.audio.muted;
    return;
  }
  if (game.helpBtn && inRect(x, y, game.helpBtn)) {
    game.helpOpen = true;
    return;
  }
  // A crow on a plot.
  const hover = plotFromPoint(x, y);
  if (hover) {
    const crowIdx = game.world.crows.findIndex((c) => c.row === hover.row && c.col === hover.col && !c.scared);
    if (crowIdx >= 0) {
      game.world.crows[crowIdx].scared = true;
      sfx(game.audio, 'crow');
      toast('Shooed the crow away — the crop is safe!');
      game.world.crows.splice(crowIdx, 1);
      return;
    }
    useToolOnPlot(plotAt(game.world, hover.row, hover.col));
  }
}

function doEndDay() {
  const world = game.world;
  endDay(world);
  sfx(game.audio, 'day');
  updateScore();
  if (world.yearOver) {
    game.state = 'over';
    sfx(game.audio, 'goal');
    return;
  }
  const weatherNote = world.weather === 'rainy' ? ' Rain watered everything!' : '';
  toast(`Day ${world.day} — ${world.weather}.${weatherNote}`);
}

function doSell() {
  const { total, count } = sellBasket(game.world);
  if (count === 0) {
    toast('The basket is empty — harvest something first.');
    sfx(game.audio, 'error');
    return;
  }
  sfx(game.audio, 'coin');
  toast(`Sold ${count} crops for ${total} coins!`);
  updateScore();
}

function handleKeys() {
  const input = game.input;
  if (consumeKey(input, '1')) game.tool = 'hand';
  if (consumeKey(input, '2')) game.tool = 'can';
  if (consumeKey(input, '3')) game.tool = 'hoe';
  if (consumeKey(input, '4')) game.tool = 'seeds';
  if (game.state === 'playing') {
    if (consumeKey(input, ' ')) doEndDay();
    if (consumeKey(input, 's')) doSell();
    if (consumeKey(input, 'b')) game.shopOpen = !game.shopOpen;
    if (consumeKey(input, 'h')) game.helpOpen = !game.helpOpen;
    if (consumeKey(input, 'm')) game.audio.muted = !game.audio.muted;
    if (consumeKey(input, 'escape')) {
      game.shopOpen = false;
      game.helpOpen = false;
    }
  } else if (game.state === 'over') {
    if (consumeKey(input, 'r')) resetGame();
  } else if (game.state === 'title') {
    if (consumeKey(input, 'enter') || consumeKey(input, ' ')) resetGame();
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  game.time += dt;

  handleKeys();
  const click = consumeClick(game.input);
  if (click) handleClick(click);

  // Toasts fade; sparkles fade.
  for (const t of game.toasts) t.life -= dt;
  game.toasts = game.toasts.filter((t) => t.life > 0);
  for (const p of game.world.plots) {
    if (p.sparkle > 0) p.sparkle = Math.max(0, p.sparkle - dt * 1.5);
  }
  for (const c of game.world.crows) c.t += dt;

  drawGame(ctx, game);
  endFrameInput(game.input);
  requestAnimationFrame(frame);
}

// Staged screenshot? The shot query starts the game at that moment.
const query = parseShotQuery(window.location.search);
if (query.shot) {
  applyShot(game, query.shot, query.seed);
} else {
  window.__shotReady = true;
}

// Playtest handle: the live game state, read-only for the shots-tools scripts.
window.__sprout = game;

requestAnimationFrame(frame);

// Keep the seeded rng referenced so the world layout stays deterministic.
void mulberry32;
