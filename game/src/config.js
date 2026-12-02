// Sprout & Seasons — tuning and content: crops, seasons, tools, layout.
// A complete gardening game: plant, water, harvest across four seasons.
// Every crop pays off on its own schedule, and each season rewards its own.

// Canvas size (the page fixes the canvas at this size; layout is in these units).
export const VIEW = { w: 1280, h: 720 };

// Garden grid: 4 beds, 6 plots each.
export const GARDEN = {
  x: 216, y: 92, cols: 6, rows: 4,
  plot: 118, gap: 14, bedGap: 26,
};

// Crops. growDays is days from planting to maturity when watered in-season.
// outOfSeason grows at half speed; winter grows at quarter speed.
export const CROPS = {
  lettuce:    { name: 'Lettuce',    seed: 2, sell: 5,  growDays: 1, seasons: ['spring', 'autumn'], color: '#7dc383', fruit: '#a8e6a1' },
  carrot:     { name: 'Carrot',     seed: 3, sell: 8,  growDays: 2, seasons: ['spring', 'autumn'], color: '#e8913a', fruit: '#ff7b24' },
  strawberry: { name: 'Strawberry', seed: 5, sell: 14, growDays: 3, seasons: ['spring'],          color: '#e84a6b', fruit: '#ff2e63' },
  tomato:     { name: 'Tomato',     seed: 6, sell: 16, growDays: 3, seasons: ['summer'],          color: '#d9382b', fruit: '#ff3b30' },
  corn:       { name: 'Corn',       seed: 7, sell: 18, growDays: 4, seasons: ['summer'],          color: '#e8c33a', fruit: '#ffd94a' },
  pumpkin:    { name: 'Pumpkin',    seed: 8, sell: 24, growDays: 4, seasons: ['autumn'],          color: '#e07b1f', fruit: '#ff8c1a' },
};
export const CROP_ORDER = ['lettuce', 'carrot', 'strawberry', 'tomato', 'corn', 'pumpkin'];

// Seasons: 7 days each, 28-day year. Each season has a goal for bonus coins.
export const SEASONS = [
  { id: 'spring', name: 'Spring', days: 7, goal: { text: 'Harvest 6 crops', need: 6, kind: 'harvest', bonus: 25 } },
  { id: 'summer', name: 'Summer', days: 7, goal: { text: 'Earn 60 coins', need: 60, kind: 'coins', bonus: 30 } },
  { id: 'autumn', name: 'Autumn', days: 7, goal: { text: 'Harvest 4 pumpkins', need: 4, kind: 'pumpkin', bonus: 35 } },
  { id: 'winter', name: 'Winter', days: 7, goal: { text: 'Harvest 8 crops', need: 8, kind: 'harvest', bonus: 40 } },
];
export const DAYS_PER_SEASON = 7;

// Weather: rolled each morning. Rain waters every plot for free.
export const WEATHER = ['sunny', 'cloudy', 'rainy'];
export const WEATHER_ICON = { sunny: '☀', cloudy: '☁', rainy: '☂' };

// Tools. The watering can is the gardener's hand tool; the toolbar always
// shows which one is in hand.
export const TOOLS = {
  hand: { name: 'Hand', key: '1', hint: 'Click a ripe crop to harvest it' },
  can: { name: 'Watering Can', key: '2', hint: 'Click a plot to water it' },
  hoe: { name: 'Hoe', key: '3', hint: 'Click grass to till, weeds to clear' },
  seeds: { name: 'Seed Pouch', key: '4', hint: 'Pick a seed, click tilled soil to plant' },
};
export const TOOL_ORDER = ['hand', 'can', 'hoe', 'seeds'];

// Market: each morning every crop gets a price multiplier (0.8–1.3) from the
// day's seed, so selling on the right day pays more.
export function marketMultiplier(rng) {
  return 0.8 + rng() * 0.5;
}

// Growth stages shown on a plot: 0 seed, 1 sprout, 2 growing, 3 mature.
export function stageOf(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.66) return 2;
  if (progress >= 0.33) return 1;
  return 0;
}

// Season multiplier for a crop on a given season id.
export function seasonFactor(cropId, seasonId) {
  const crop = CROPS[cropId];
  if (seasonId === 'winter') return 0.25;
  return crop.seasons.includes(seasonId) ? 1 : 0.5;
}
