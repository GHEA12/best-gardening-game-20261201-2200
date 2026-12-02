// Sprout & Seasons — every pixel the game draws: the season calendar strip,
// the seed pouch and harvest basket, the garden beds with crops at four
// growth stages, the tool belt with the watering can in hand, the shop,
// and the title / year-end screens. All art is drawn in code; no assets.
import { CROPS, CROP_ORDER, DAYS_PER_SEASON, GARDEN, SEASONS, TOOLS, TOOL_ORDER, VIEW, WEATHER_ICON } from './config.js';
import { basketCount, seasonOf, sellPrice, stageOfPlot } from './world.js';

const SEASON_COLORS = {
  spring: '#8fce6e', summer: '#f2c14e', autumn: '#d97b2f', winter: '#a8c8e0',
};
const SEASON_BG = {
  spring: '#e9f5df', summer: '#fdf3d0', autumn: '#fbeed3', winter: '#e8eef4',
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

// ---- crops ---------------------------------------------------------------

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, cropId, stage, cx, cy, s) {
  const crop = CROPS[cropId];
  const g = crop.color;
  if (stage === 0) {
    // Seeds: three dots in the soil.
    ctx.fillStyle = '#5b4636';
    for (const [dx, dy] of [[-10, 2], [0, -3], [10, 3]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 1) {
    // Sprout: two small leaves.
    leaf(ctx, cx, cy + 4 * s, 16 * s, -0.5, '#69b455');
    leaf(ctx, cx, cy + 4 * s, 16 * s, 0.5, '#7cc465');
    ctx.strokeStyle = '#4e8f3e';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 6 * s);
    ctx.lineTo(cx, cy - 2 * s);
    ctx.stroke();
    return;
  }
  if (stage === 2) {
    // Growing: a bushy plant, still fruitless.
    ctx.strokeStyle = '#4e8f3e';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 10 * s);
    ctx.lineTo(cx, cy - 14 * s);
    ctx.stroke();
    leaf(ctx, cx, cy - 2 * s, 22 * s, -0.9, '#69b455');
    leaf(ctx, cx, cy - 2 * s, 22 * s, -0.3, '#7cc465');
    leaf(ctx, cx, cy - 2 * s, 22 * s, 0.4, '#69b455');
    leaf(ctx, cx, cy - 2 * s, 22 * s, 0.9, '#8fce6e');
    return;
  }
  // Mature: each crop shows its own fruit.
  if (cropId === 'lettuce') {
    for (const [dx, dy, r] of [[-12, 2, 13], [10, 0, 14], [0, -10, 15], [0, 6, 12]]) {
      ctx.fillStyle = '#8fce6e';
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#b5e39a';
    ctx.beginPath();
    ctx.arc(cx, cy - 4 * s, 9 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'carrot') {
    leaf(ctx, cx - 6, cy - 6 * s, 24 * s, -0.6, '#5da244');
    leaf(ctx, cx + 6, cy - 6 * s, 24 * s, 0.6, '#69b455');
    leaf(ctx, cx, cy - 10 * s, 26 * s, 0, '#7cc465');
    ctx.fillStyle = '#ff7b24';
    ctx.beginPath();
    ctx.moveTo(cx - 9 * s, cy + 2 * s);
    ctx.lineTo(cx + 9 * s, cy + 2 * s);
    ctx.lineTo(cx, cy + 18 * s);
    ctx.closePath();
    ctx.fill();
  } else if (cropId === 'strawberry') {
    leaf(ctx, cx, cy - 2 * s, 24 * s, -0.8, '#4e8f3e');
    leaf(ctx, cx, cy - 2 * s, 24 * s, 0, '#69b455');
    leaf(ctx, cx, cy - 2 * s, 24 * s, 0.8, '#4e8f3e');
    for (const [dx, dy] of [[-12, 8], [10, 10], [0, 14], [-2, 2]]) {
      ctx.fillStyle = '#ff2e63';
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, 6.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd94a';
      ctx.fillRect(cx + dx * s - 1, cy + dy * s - 8 * s, 2, 2);
    }
  } else if (cropId === 'tomato') {
    ctx.strokeStyle = '#4e8f3e';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 12 * s);
    ctx.quadraticCurveTo(cx - 6 * s, cy - 6 * s, cx, cy - 18 * s);
    ctx.stroke();
    leaf(ctx, cx, cy - 6 * s, 18 * s, -0.7, '#69b455');
    leaf(ctx, cx, cy - 6 * s, 18 * s, 0.7, '#7cc465');
    for (const [dx, dy] of [[-13, 4], [12, -2], [0, 12]]) {
      ctx.fillStyle = '#ff3b30';
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, 8 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7cc465';
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + (dy - 6) * s, 3 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'corn') {
    ctx.strokeStyle = '#5da244';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 14 * s);
    ctx.lineTo(cx, cy - 26 * s);
    ctx.stroke();
    leaf(ctx, cx, cy - 8 * s, 26 * s, -0.9, '#69b455');
    leaf(ctx, cx, cy - 8 * s, 26 * s, 0.9, '#7cc465');
    ctx.fillStyle = '#ffd94a';
    rr(ctx, cx - 7 * s, cy - 6 * s, 14 * s, 22 * s, 7 * s);
    ctx.fill();
    ctx.fillStyle = '#e8c33a';
    for (let i = 0; i < 3; i++) ctx.fillRect(cx - 5 * s, cy + (i * 6 - 2) * s, 10 * s, 1.5 * s);
  } else if (cropId === 'pumpkin') {
    leaf(ctx, cx, cy - 4 * s, 20 * s, -0.6, '#5da244');
    leaf(ctx, cx, cy - 4 * s, 20 * s, 0.6, '#69b455');
    ctx.fillStyle = '#ff8c1a';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8 * s, 20 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d96f0e';
    ctx.lineWidth = 2 * s;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + 8 * s, (8 + Math.abs(dx) * 0.4) * s, 14 * s, 0, -Math.PI / 2.4, Math.PI / 2.4);
      ctx.stroke();
    }
    ctx.strokeStyle = '#4e8f3e';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 4 * s);
    ctx.quadraticCurveTo(cx + 4 * s, cy - 12 * s, cx + 8 * s, cy - 12 * s);
    ctx.stroke();
  }
  void g;
}

// ---- tools ---------------------------------------------------------------

function drawWateringCan(ctx, x, y, s, tilt = -0.15) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  // Body
  ctx.fillStyle = '#4a90c2';
  rr(ctx, -16, -8, 34, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#3a7ab0';
  rr(ctx, -16, 10, 34, 6, 3);
  ctx.fill();
  // Handle
  ctx.strokeStyle = '#2f6a94';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(20, 4, 10, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  // Spout
  ctx.strokeStyle = '#4a90c2';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-16, -2);
  ctx.lineTo(-32, -14);
  ctx.stroke();
  // Rose head
  ctx.fillStyle = '#7fb8dd';
  ctx.beginPath();
  ctx.arc(-34, -16, 6, 0, Math.PI * 2);
  ctx.fill();
  // Water drops
  ctx.fillStyle = '#7cc4ee';
  for (const [dx, dy] of [[-40, -6], [-36, 2], [-44, 4]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawToolIcon(ctx, tool, x, y, s) {
  if (tool === 'hand') {
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.ellipse(x, y + 4 * s, 11 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c89b';
    for (let i = -1; i <= 1; i++) {
      rr(ctx, x + (i * 7 - 3) * s, y - 14 * s, 6 * s, 12 * s, 3 * s);
      ctx.fill();
    }
    ctx.fillStyle = '#e8b57e';
    rr(ctx, x + 12 * s, y - 4 * s, 6 * s, 12 * s, 3 * s);
    ctx.fill();
  } else if (tool === 'can') {
    drawWateringCan(ctx, x, y, s);
  } else if (tool === 'hoe') {
    ctx.strokeStyle = '#8a6b45';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(x - 10 * s, y + 14 * s);
    ctx.lineTo(x + 8 * s, y - 12 * s);
    ctx.stroke();
    ctx.fillStyle = '#9aa0a6';
    ctx.beginPath();
    ctx.moveTo(x + 8 * s, y - 12 * s);
    ctx.lineTo(x + 20 * s, y - 4 * s);
    ctx.lineTo(x + 12 * s, y + 2 * s);
    ctx.closePath();
    ctx.fill();
  } else if (tool === 'seeds') {
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.moveTo(x - 10 * s, y - 12 * s);
    ctx.lineTo(x + 10 * s, y - 12 * s);
    ctx.lineTo(x + 7 * s, y + 12 * s);
    ctx.lineTo(x - 7 * s, y + 12 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8fce6e';
    ctx.beginPath();
    ctx.arc(x - 4 * s, y - 4 * s, 3 * s, 0, Math.PI * 2);
    ctx.arc(x + 4 * s, y - 2 * s, 3 * s, 0, Math.PI * 2);
    ctx.arc(x, y + 4 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- layout helpers ------------------------------------------------------

export function plotRect(row, col) {
  const { x, y, plot, gap, bedGap } = GARDEN;
  return {
    x: x + col * (plot + gap),
    y: y + row * (plot + bedGap),
    w: plot, h: plot,
  };
}

export function plotCenter(row, col) {
  const r = plotRect(row, col);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

// ---- main draw -----------------------------------------------------------

export function drawGame(ctx, game) {
  const world = game.world;
  const season = seasonOf(world);
  ctx.fillStyle = SEASON_BG[season.id];
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  drawTopBar(ctx, game, world, season);
  drawLeftPanel(ctx, game, world);
  drawGarden(ctx, game, world, season);
  drawRightPanel(ctx, game, world);
  drawBottomBar(ctx, game, world);

  if (game.shopOpen) drawShop(ctx, game, world);
  if (game.helpOpen) drawHelp(ctx, game);
  if (game.state === 'title') drawTitle(ctx, game);
  if (game.state === 'over') drawYearEnd(ctx, game, world);

  // The tool in hand follows the pointer over the garden.
  if (game.state === 'playing' && !game.shopOpen && !game.helpOpen) {
    const p = game.input;
    const inGarden = p.x > GARDEN.x - 10 && p.x < GARDEN.x + 6 * (GARDEN.plot + GARDEN.gap) + 10
      && p.y > GARDEN.y - 10 && p.y < GARDEN.y + 4 * (GARDEN.plot + GARDEN.bedGap) + 10;
    if (inGarden) {
      if (game.tool === 'can') drawWateringCan(ctx, p.x + 8, p.y - 6, 1.15, -0.3);
      else if (game.tool === 'hand') drawToolIcon(ctx, 'hand', p.x + 6, p.y - 2, 0.8);
      else if (game.tool === 'hoe') drawToolIcon(ctx, 'hoe', p.x + 6, p.y - 2, 0.9);
    }
  }

  // Weather dressing.
  if (world.weather === 'rainy' && game.state === 'playing') drawRain(ctx, game.time);
  if (season.id === 'winter' && game.state === 'playing') drawSnow(ctx, game.time);
}

function drawTopBar(ctx, game, world, season) {
  ctx.fillStyle = '#2e4a2a';
  ctx.fillRect(0, 0, VIEW.w, 64);
  text(ctx, '🌱 Sprout & Seasons', 16, 40, 26, '#f5f1e6', 'left', true);

  // Season calendar: 28 day cells in four season groups.
  const calX = 300, calY = 18, cellW = 15, cellH = 20, groupGap = 8;
  SEASONS.forEach((s, si) => {
    const gx = calX + si * (DAYS_PER_SEASON * cellW + groupGap);
    text(ctx, s.name.slice(0, 3), gx + (DAYS_PER_SEASON * cellW) / 2, 14, 10, SEASON_COLORS[s.id], 'center', true);
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const x = gx + d * cellW;
      const isCurrent = si === world.seasonIndex && d + 1 === world.dayInSeason && !world.yearOver;
      const isPast = si < world.seasonIndex || (si === world.seasonIndex && d + 1 < world.dayInSeason);
      ctx.fillStyle = isPast ? '#5c7a55' : SEASON_COLORS[s.id];
      ctx.globalAlpha = isPast ? 0.45 : 1;
      rr(ctx, x + 1, calY, cellW - 2, cellH, 3);
      ctx.fill();
      ctx.globalAlpha = 1;
      if (isCurrent) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        rr(ctx, x, calY - 1, cellW, cellH + 2, 4);
        ctx.stroke();
      }
    }
  });
  const calW = 4 * (DAYS_PER_SEASON * cellW + groupGap);
  text(ctx, `${season.name} · Day ${world.dayInSeason} of 7`, calX + calW / 2, 52, 12, '#d8e6c8', 'center');

  // Coins, weather, score on the right.
  const rx = VIEW.w - 16;
  text(ctx, `🪙 ${world.coins}`, rx - 260, 40, 22, '#ffd94a', 'right', true);
  text(ctx, `${WEATHER_ICON[world.weather]} ${world.weather}`, rx - 150, 40, 18, '#e8eef4', 'right');
  text(ctx, `Score ${game.score}`, rx, 40, 18, '#ffffff', 'right', true);
  text(ctx, `Day ${world.day} / 28`, rx, 58, 11, '#b9cbb0', 'right');
}

function drawLeftPanel(ctx, game, world) {
  const x = 8, w = 200;
  // Seed pouch.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  rr(ctx, x, 72, w, 258, 12);
  ctx.fill();
  text(ctx, '🌰 Seed Pouch', x + 12, 96, 15, '#3c5a34', 'left', true);
  text(ctx, 'click to pick', x + w - 12, 96, 10, '#7a8a72', 'right');
  let y = 106;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const sel = game.selectedSeed === id;
    const row = { x: x + 6, y, w: w - 12, h: 32 };
    game.seedRows[id] = row;
    if (sel) {
      ctx.fillStyle = '#dcecc8';
      rr(ctx, row.x, row.y, row.w, row.h, 8);
      ctx.fill();
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x + 22, y + 16, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, x + 38, y + 20, 13, '#2e3d28');
    text(ctx, `×${world.seeds[id]}`, x + 108, y + 20, 13, '#2e3d28', 'left', true);
    text(ctx, `${crop.seed}🪙`, x + w - 14, y + 20, 12, '#8a6b1f', 'right');
    y += 35;
  }
  text(ctx, 'Buy more seeds in the Shop (B).', x + 12, y + 12, 10, '#7a8a72');

  // Harvest basket.
  const by = 342;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  rr(ctx, x, by, w, 190, 12);
  ctx.fill();
  text(ctx, '🧺 Basket', x + 12, by + 24, 15, '#3c5a34', 'left', true);
  text(ctx, `${basketCount(world)} crops`, x + w - 12, by + 24, 11, '#7a8a72', 'right');
  let yy = by + 34;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const n = world.basket[id];
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x + 22, yy + 8, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, x + 38, yy + 12, 12, n > 0 ? '#2e3d28' : '#9aa596');
    text(ctx, n > 0 ? `×${n} · ${sellPrice(world, id)}🪙 ea` : '—', x + w - 12, yy + 12, 11, n > 0 ? '#2e3d28' : '#9aa596', 'right');
    yy += 24;
  }
  text(ctx, 'Sell at today’s market price', x + 12, by + 182, 10, '#7a8a72');

  // Season goal.
  const gy = 544;
  const goal = seasonOf(world).goal;
  ctx.fillStyle = world.goalDone ? '#e2f3d5' : '#fff6d8';
  rr(ctx, x, gy, w, 96, 12);
  ctx.fill();
  ctx.strokeStyle = world.goalDone ? '#7cb35a' : '#d9b64a';
  ctx.lineWidth = 1.5;
  rr(ctx, x, gy, w, 96, 12);
  ctx.stroke();
  text(ctx, world.goalDone ? '✅ Goal done!' : '🎯 Season Goal', x + 12, gy + 24, 14, '#3c5a34', 'left', true);
  text(ctx, goal.text, x + 12, gy + 46, 13, '#2e3d28');
  text(ctx, `Bonus +${goal.bonus}🪙`, x + 12, gy + 66, 12, '#8a6b1f');
  text(ctx, `${seasonOf(world).name} ends in ${DAYS_PER_SEASON - world.dayInSeason + 1} day(s)`, x + 12, gy + 84, 10, '#7a8a72');
}

function drawGarden(ctx, game, world, season) {
  const { x, y, plot, gap, bedGap } = GARDEN;
  for (let row = 0; row < 4; row++) {
    const bedY = y + row * (plot + bedGap);
    ctx.fillStyle = 'rgba(120, 86, 46, 0.35)';
    rr(ctx, x - 10, bedY - 10, 6 * plot + 5 * gap + 20, plot + 20, 14);
    ctx.fill();
    for (let col = 0; col < 6; col++) {
      const p = world.plots[row * 6 + col];
      const px = x + col * (plot + gap);
      const py = bedY;
      // Plot soil: grass when untilled, dark wet soil when watered.
      if (!p.tilled) {
        ctx.fillStyle = season.id === 'winter' ? '#cfd8cf' : '#7fae5e';
        rr(ctx, px, py, plot, plot, 10);
        ctx.fill();
        ctx.fillStyle = season.id === 'winter' ? '#b9c4b9' : '#6d9c4e';
        for (let i = 0; i < 5; i++) {
          const gx = px + 14 + i * 18;
          ctx.beginPath();
          ctx.moveTo(gx, py + plot - 12);
          ctx.lineTo(gx + 4, py + plot - 26);
          ctx.lineTo(gx + 8, py + plot - 12);
          ctx.fill();
        }
      } else {
        const wet = p.moisture > 30;
        ctx.fillStyle = wet ? '#5d4126' : '#8a6b45';
        rr(ctx, px, py, plot, plot, 10);
        ctx.fill();
        ctx.strokeStyle = wet ? '#4a3018' : '#75573a';
        ctx.lineWidth = 2;
        for (let i = 1; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(px + 8, py + i * (plot / 4));
          ctx.lineTo(px + plot - 8, py + i * (plot / 4));
          ctx.stroke();
        }
        if (wet) {
          ctx.fillStyle = '#7cc4ee';
          ctx.beginPath();
          ctx.arc(px + plot - 14, py + 14, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Weeds.
      if (p.weed) {
        ctx.strokeStyle = '#3d6b2f';
        ctx.lineWidth = 3;
        for (const dx of [-16, -4, 8]) {
          ctx.beginPath();
          ctx.moveTo(px + plot / 2 + dx, py + plot - 16);
          ctx.lineTo(px + plot / 2 + dx + 4, py + plot - 40);
          ctx.lineTo(px + plot / 2 + dx + 8, py + plot - 16);
          ctx.stroke();
        }
        text(ctx, 'weed!', px + plot / 2, py + 18, 10, '#2c4d22', 'center', true);
      }
      // Crop at its growth stage.
      if (p.crop) {
        const stage = stageOfPlot(p);
        const cx = px + plot / 2;
        const cy = py + plot / 2 + 6;
        drawCrop(ctx, p.crop, stage, cx, cy, 1.05);
        if (stage === 3) {
          ctx.fillStyle = '#fff8d0';
          ctx.beginPath();
          ctx.arc(px + 16, py + 16, 9, 0, Math.PI * 2);
          ctx.fill();
          text(ctx, '✓', px + 16, py + 20, 11, '#4e8f3e', 'center', true);
        } else {
          // Growth progress bar under the plant.
          const bw = 54;
          ctx.fillStyle = 'rgba(0,0,0,0.25)';
          rr(ctx, cx - bw / 2, py + plot - 12, bw, 6, 3);
          ctx.fill();
          ctx.fillStyle = '#8fce6e';
          rr(ctx, cx - bw / 2, py + plot - 12, bw * p.progress, 6, 3);
          ctx.fill();
        }
        if (p.sparkle > 0) {
          ctx.fillStyle = `rgba(255, 240, 150, ${Math.min(1, p.sparkle)})`;
          ctx.beginPath();
          ctx.arc(cx, cy, 26 + (1 - p.sparkle) * 14, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // A visiting crow.
      const crow = world.crows.find((c) => c.row === row && c.col === col);
      if (crow) {
        const cx = px + plot / 2;
        const cy = py + 26;
        ctx.fillStyle = '#2b2b2b';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 16, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + 12, cy - 8, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2c14e';
        ctx.beginPath();
        ctx.moveTo(cx + 18, cy - 9);
        ctx.lineTo(cx + 26, cy - 6);
        ctx.lineTo(cx + 18, cy - 5);
        ctx.fill();
        text(ctx, 'Crow! Click to shoo', cx, py + plot - 20, 10, '#2b2b2b', 'center', true);
      }
    }
  }
  // Hover highlight on the plot under the pointer.
  if (game.state === 'playing' && !game.shopOpen && !game.helpOpen) {
    const hover = plotFromPoint(game.input.x, game.input.y);
    if (hover) {
      const r = plotRect(hover.row, hover.col);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3;
      rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
      ctx.stroke();
    }
  }
}

export function plotFromPoint(x, y) {
  const { x: gx, y: gy, plot, gap, bedGap } = GARDEN;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      const r = plotRect(row, col);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return { row, col };
    }
  }
  void gx; void gy; void plot; void gap; void bedGap;
  return null;
}

function drawRightPanel(ctx, game, world) {
  const x = 1010, w = 262;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  rr(ctx, x, 72, w, 300, 12);
  ctx.fill();
  text(ctx, '🧰 Tool Belt', x + 12, 96, 15, '#3c5a34', 'left', true);
  let y = 106;
  for (const tool of TOOL_ORDER) {
    const t = TOOLS[tool];
    const row = { x: x + 6, y, w: w - 12, h: 40 };
    game.toolRows[tool] = row;
    if (game.tool === tool) {
      ctx.fillStyle = '#dcecc8';
      rr(ctx, row.x, row.y, row.w, row.h, 8);
      ctx.fill();
    }
    drawToolIcon(ctx, tool, x + 26, y + 20, 0.72);
    text(ctx, t.name, x + 58, y + 25, 14, '#2e3d28', 'left', true);
    text(ctx, `[${t.key}]`, x + w - 16, y + 25, 12, '#7a8a72', 'right');
    y += 46;
  }
  // End Day button.
  const endBtn = { x: x + 6, y: 300, w: w - 12, h: 44 };
  game.endDayBtn = endBtn;
  ctx.fillStyle = '#4a7a3a';
  rr(ctx, endBtn.x, endBtn.y, endBtn.w, endBtn.h, 10);
  ctx.fill();
  text(ctx, '🌙 End Day  [Space]', endBtn.x + endBtn.w / 2, endBtn.y + 29, 16, '#ffffff', 'center', true);
  // Sell button.
  const sellBtn = { x: x + 6, y: 352, w: w - 12, h: 40 };
  game.sellBtn = sellBtn;
  ctx.fillStyle = basketCount(world) > 0 ? '#c98f1f' : '#b9b2a4';
  rr(ctx, sellBtn.x, sellBtn.y, sellBtn.w, sellBtn.h, 10);
  ctx.fill();
  text(ctx, `💰 Sell Basket  [S]`, sellBtn.x + sellBtn.w / 2, sellBtn.y + 26, 15, '#ffffff', 'center', true);
  // Shop button.
  const shopBtn = { x: x + 6, y: 400, w: w - 12, h: 40 };
  game.shopBtn = shopBtn;
  ctx.fillStyle = '#4a90c2';
  rr(ctx, shopBtn.x, shopBtn.y, shopBtn.w, shopBtn.h, 10);
  ctx.fill();
  text(ctx, '🛒 Seed Shop  [B]', shopBtn.x + shopBtn.w / 2, shopBtn.y + 26, 15, '#ffffff', 'center', true);
  // Mute + help.
  const muteBtn = { x: x + 6, y: 452, w: (w - 18) / 2, h: 32 };
  const helpBtn = { x: x + 12 + (w - 18) / 2, y: 452, w: (w - 18) / 2, h: 32 };
  game.muteBtn = muteBtn;
  game.helpBtn = helpBtn;
  ctx.fillStyle = '#e8e4da';
  rr(ctx, muteBtn.x, muteBtn.y, muteBtn.w, muteBtn.h, 8);
  ctx.fill();
  rr(ctx, helpBtn.x, helpBtn.y, helpBtn.w, helpBtn.h, 8);
  ctx.fill();
  text(ctx, game.audio.muted ? '🔇 Muted' : '🔊 Sound', muteBtn.x + muteBtn.w / 2, muteBtn.y + 21, 12, '#3c5a34', 'center');
  text(ctx, '❓ Help  [H]', helpBtn.x + helpBtn.w / 2, helpBtn.y + 21, 12, '#3c5a34', 'center');

  // Market prices mini-board.
  const my = 500;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  rr(ctx, x, my, w, 140, 12);
  ctx.fill();
  text(ctx, '📈 Today’s Market', x + 12, my + 24, 14, '#3c5a34', 'left', true);
  let yy = my + 34;
  for (const id of CROP_ORDER) {
    const m = world.market[id] ?? 1;
    const up = m >= 1;
    text(ctx, CROPS[id].name, x + 12, yy + 10, 12, '#2e3d28');
    text(ctx, `${sellPrice(world, id)}🪙 ${up ? '▲' : '▼'}`, x + w - 12, yy + 10, 12, up ? '#4e8f3e' : '#b0492f', 'right');
    yy += 19;
  }
}

function drawBottomBar(ctx, game, world) {
  ctx.fillStyle = '#2e4a2a';
  ctx.fillRect(0, 648, VIEW.w, 72);
  // The tool in hand, drawn large.
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  rr(ctx, 12, 656, 180, 56, 10);
  ctx.fill();
  drawToolIcon(ctx, game.tool, 46, 684, 0.9);
  text(ctx, `in hand: ${TOOLS[game.tool].name}`, 82, 680, 13, '#f5f1e6', 'left', true);
  if (game.tool === 'seeds') {
    text(ctx, game.selectedSeed ? CROPS[game.selectedSeed].name : 'pick a seed', 82, 698, 11, '#d8e6c8');
  } else {
    text(ctx, TOOLS[game.tool].hint, 82, 698, 11, '#d8e6c8');
  }
  // Toasts.
  let ty = 676;
  for (const t of game.toasts.slice(-2)) {
    text(ctx, t.text, 640, ty, 14, '#ffffff', 'center');
    ty += 20;
  }
  void world;
  text(ctx, 'Click a plot to use the tool · 1-4 tools · Space ends the day', 1264, 700, 11, '#b9cbb0', 'right');
}

function drawRain(ctx, time) {
  ctx.strokeStyle = 'rgba(120, 170, 220, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = (i * 97 + time * 220) % 1300 - 10;
    const y = (i * 53 + time * 480) % 720;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 18);
    ctx.stroke();
  }
}

function drawSnow(ctx, time) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 36; i++) {
    const x = (i * 113 + Math.sin(time * 0.7 + i) * 20 + 1300) % 1300;
    const y = (i * 67 + time * 46) % 720;
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawShop(ctx, game, world) {
  ctx.fillStyle = 'rgba(20, 30, 18, 0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 380, y = 110, w = 520, h = 470;
  ctx.fillStyle = '#fbf8ef';
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#4a7a3a';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 16);
  ctx.stroke();
  text(ctx, '🛒 Seed Shop', x + 24, y + 40, 22, '#3c5a34', 'left', true);
  text(ctx, `You have ${world.coins}🪙`, x + w - 24, y + 40, 16, '#8a6b1f', 'right', true);
  text(ctx, 'Prices are per seed. In-season crops grow fastest.', x + 24, y + 64, 12, '#7a8a72');
  let yy = y + 84;
  game.shopRows = {};
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const afford = world.coins >= crop.seed;
    ctx.fillStyle = '#f1ecdc';
    rr(ctx, x + 16, yy, w - 32, 48, 10);
    ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x + 44, yy + 24, 11, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, x + 64, yy + 22, 15, '#2e3d28', 'left', true);
    text(ctx, `${crop.growDays}d · ${crop.seasons.join('/')}`, x + 64, yy + 40, 11, '#7a8a72');
    text(ctx, `own ×${world.seeds[id]}`, x + w - 130, yy + 29, 13, '#2e3d28', 'right');
    const buyBtn = { x: x + w - 104, y: yy + 8, w: 80, h: 32 };
    game.shopRows[id] = buyBtn;
    ctx.fillStyle = afford ? '#4a7a3a' : '#b9b2a4';
    rr(ctx, buyBtn.x, buyBtn.y, buyBtn.w, buyBtn.h, 8);
    ctx.fill();
    text(ctx, `Buy ${crop.seed}🪙`, buyBtn.x + buyBtn.w / 2, buyBtn.y + 21, 13, '#ffffff', 'center', true);
    yy += 58;
  }
  const closeBtn = { x: x + w - 140, y: y + h - 48, w: 116, h: 34 };
  game.shopCloseBtn = closeBtn;
  ctx.fillStyle = '#e8e4da';
  rr(ctx, closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h, 8);
  ctx.fill();
  text(ctx, 'Close  [B]', closeBtn.x + closeBtn.w / 2, closeBtn.y + 22, 13, '#3c5a34', 'center');
}

function drawHelp(ctx, game) {
  ctx.fillStyle = 'rgba(20, 30, 18, 0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 340, y = 120, w = 600, h = 440;
  ctx.fillStyle = '#fbf8ef';
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  text(ctx, '❓ How to Play', x + 24, y + 44, 22, '#3c5a34', 'left', true);
  const lines = [
    '1. Hoe [3] grass to till soil, then plant seeds [4].',
    '2. Water [2] with the watering can — wet soil grows crops.',
    '3. Crops grow overnight when you End Day [Space].',
    '4. Harvest ripe crops with the Hand [1], then Sell [S].',
    '5. Each crop loves its season; out-of-season grows slowly,',
    '    winter barely grows at all. Plan around the calendar.',
    '6. Rain waters everything for free. Weeds block growth —',
    '    hoe them away. Crows steal growth — click to shoo them.',
    '7. Sell when the market price is high. Finish each season’s',
    '    goal for bonus coins. The year ends after Winter Day 7.',
    '',
    'Keys: 1 Hand · 2 Can · 3 Hoe · 4 Seeds · B Shop · S Sell',
    'Space End Day · M Sound · H Help · R Restart (on the end screen)',
  ];
  let yy = y + 78;
  for (const line of lines) {
    text(ctx, line, x + 24, yy, 14, '#2e3d28');
    yy += 26;
  }
  const closeBtn = { x: x + w - 140, y: y + h - 48, w: 116, h: 34 };
  game.helpCloseBtn = closeBtn;
  ctx.fillStyle = '#e8e4da';
  rr(ctx, closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h, 8);
  ctx.fill();
  text(ctx, 'Close  [H]', closeBtn.x + closeBtn.w / 2, closeBtn.y + 22, 13, '#3c5a34', 'center');
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(24, 44, 22, 0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, '🌱', 640, 190, 90, '#ffffff', 'center');
  text(ctx, 'Sprout & Seasons', 640, 260, 56, '#ffffff', 'center', true);
  text(ctx, 'A gardening game in four seasons', 640, 300, 22, '#d8e6c8', 'center');
  const lines = [
    'Till the soil, plant seeds, water with your can,',
    'harvest at the right moment and sell when the market is high.',
    'Each season has its own crops and its own goal —',
    'can you finish the year with a full basket and a full purse?',
  ];
  let yy = 350;
  for (const line of lines) {
    text(ctx, line, 640, yy, 16, '#f5f1e6', 'center');
    yy += 26;
  }
  const pulse = 0.7 + Math.sin(game.time * 3) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, 'Click anywhere to start digging', 640, 500, 20, '#ffd94a', 'center', true);
  ctx.globalAlpha = 1;
  text(ctx, 'Mouse + keys 1-4 · Space ends the day · H for help', 640, 536, 13, '#b9cbb0', 'center');
}

function drawYearEnd(ctx, game, world) {
  ctx.fillStyle = 'rgba(24, 44, 22, 0.78)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, '🎉 The Year Is Done!', 640, 210, 44, '#ffffff', 'center', true);
  text(ctx, 'Winter has passed and the garden rests under snow.', 640, 252, 18, '#d8e6c8', 'center');
  const rows = [
    ['Crops harvested', `${world.harvested}`],
    ['Coins earned', `${world.coinsEarned} 🪙`],
    ['Coins in hand', `${world.coins} 🪙`],
    ['Final score', `${game.score}`],
  ];
  let yy = 320;
  for (const [label, value] of rows) {
    text(ctx, label, 480, yy, 20, '#f5f1e6');
    text(ctx, value, 800, yy, 20, '#ffd94a', 'right', true);
    yy += 40;
  }
  const pulse = 0.7 + Math.sin(game.time * 3) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, 'Press R to plant a new year', 640, 540, 20, '#ffd94a', 'center', true);
  ctx.globalAlpha = 1;
}
