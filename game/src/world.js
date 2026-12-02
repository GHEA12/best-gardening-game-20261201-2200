// Sprout & Seasons — the garden state: plots, seasons, weather, coins,
// the seed pouch, the harvest basket and the season goal. Pure state and
// rules; rendering lives in render.js, input in input.js.
import { CROPS, CROP_ORDER, DAYS_PER_SEASON, SEASONS, WEATHER, marketMultiplier, seasonFactor, stageOf } from './config.js';
import { mulberry32, pickOne } from './random.js';

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      plots.push({
        row, col,
        tilled: false,
        crop: null,      // crop id or null
        progress: 0,     // 0..1 toward maturity
        moisture: 0,     // 0..100, watered soil grows
        weed: false,
        sparkle: 0,      // seconds of harvest sparkle left
      });
    }
  }
  return {
    seed,
    rng,
    day: 1,              // 1..28 across the year
    seasonIndex: 0,      // 0 spring, 1 summer, 2 autumn, 3 winter
    dayInSeason: 1,
    weather: 'sunny',
    coins: 40,
    coinsEarned: 0,
    seeds: { lettuce: 3, carrot: 2, strawberry: 1, tomato: 1, corn: 0, pumpkin: 0 },
    basket: { lettuce: 0, carrot: 0, strawberry: 0, tomato: 0, corn: 0, pumpkin: 0 },
    harvested: 0,
    harvestedThisSeason: 0,
    coinsThisSeason: 0,
    pumpkinsThisSeason: 0,
    goalDone: false,
    market: {},          // crop id -> price multiplier for today
    plots,
    yearOver: false,
    crows: [],           // a crow may visit; click it to shoo it away
    log: [],
  };
}

export function seasonOf(world) {
  return SEASONS[world.seasonIndex];
}

export function dayName(world) {
  return `${seasonOf(world).name} · Day ${world.dayInSeason} of ${DAYS_PER_SEASON}`;
}

export function rollMorning(world) {
  // New weather and market prices for the day, from the world's rng.
  world.weather = pickOne(world.rng, WEATHER);
  world.market = {};
  for (const id of CROP_ORDER) world.market[id] = marketMultiplier(world.rng);
  if (world.weather === 'rainy') {
    for (const p of world.plots) p.moisture = 100;
  }
  // A crow sometimes visits on a random planted plot.
  world.crows = [];
  if (world.rng() < 0.35) {
    const planted = world.plots.filter((p) => p.crop && !p.weed);
    if (planted.length > 0) {
      const p = planted[Math.floor(world.rng() * planted.length)];
      world.crows.push({ row: p.row, col: p.col, t: 0, scared: false });
    }
  }
}

// Advance one day: crops grow where the soil is wet, moisture dries out,
// weeds may sprout, the season goal is checked, the year may end.
export function endDay(world) {
  if (world.yearOver) return;
  const season = seasonOf(world);
  for (const p of world.plots) {
    if (p.crop && !p.weed) {
      const wet = p.moisture > 30;
      const crow = world.crows.some((c) => c.row === p.row && c.col === p.col && !c.scared);
      if (wet && !crow) {
        const rate = seasonFactor(p.crop, season.id) / CROPS[p.crop].growDays;
        p.progress = Math.min(1, p.progress + rate);
      }
    }
    p.moisture = Math.max(0, p.moisture - 40);
    if (!p.crop && p.tilled && world.rng() < 0.12) p.weed = true;
  }
  world.crows = [];
  world.day += 1;
  world.dayInSeason += 1;
  if (world.dayInSeason > DAYS_PER_SEASON) {
    world.dayInSeason = 1;
    world.seasonIndex += 1;
    world.harvestedThisSeason = 0;
    world.coinsThisSeason = 0;
    world.pumpkinsThisSeason = 0;
    world.goalDone = false;
    if (world.seasonIndex >= SEASONS.length) {
      world.yearOver = true;
      return;
    }
  }
  rollMorning(world);
  checkGoal(world);
}

export function checkGoal(world) {
  if (world.goalDone || world.yearOver) return false;
  const goal = seasonOf(world).goal;
  let done = false;
  if (goal.kind === 'harvest') done = world.harvestedThisSeason >= goal.need;
  else if (goal.kind === 'coins') done = world.coinsThisSeason >= goal.need;
  else if (goal.kind === 'pumpkin') done = world.pumpkinsThisSeason >= goal.need;
  if (done) {
    world.goalDone = true;
    world.coins += goal.bonus;
    world.coinsEarned += goal.bonus;
    return true;
  }
  return false;
}

export function plotAt(world, row, col) {
  return world.plots[row * 6 + col];
}

export function sellPrice(world, cropId) {
  return Math.max(1, Math.round(CROPS[cropId].sell * (world.market[cropId] ?? 1)));
}

// Sell the whole basket at today's market prices.
export function sellBasket(world) {
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    const n = world.basket[id];
    if (n > 0) {
      total += n * sellPrice(world, id);
      count += n;
      world.basket[id] = 0;
    }
  }
  if (total > 0) {
    world.coins += total;
    world.coinsEarned += total;
    world.coinsThisSeason += total;
    checkGoal(world);
  }
  return { total, count };
}

export function basketCount(world) {
  return CROP_ORDER.reduce((n, id) => n + world.basket[id], 0);
}

export function stageOfPlot(plot) {
  if (!plot.crop) return -1;
  return stageOf(plot.progress);
}

