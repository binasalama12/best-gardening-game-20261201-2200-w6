// Render: every pixel is drawn on the 2D canvas - sea, cliff terraces,
// lighthouse, beds with crops at four growth stages, the gardener (holding
// the watering can when that tool is selected) and the full HUD: season
// calendar, seed inventory, harvest inventory, tools, coins and End Day.
// Frame is 1280x720; the right HUD panel is 920..1280 and nothing overflows.

import { CROPS, CROP_ORDER, SEASONS, THEME, plotRect } from './config.js';
import { stageOf, isMature } from './garden.js';
import { seasonOf, dayInSeason, yearOf } from './calendar.js';
import { weatherLabel, isFog } from './weather.js';
import { TOOL_ORDER, TOOL_LABEL } from './tools.js';

// HUD hit-areas shared with main.js so drawing and clicking never disagree.
export const PANEL_X = 920;
export function toolRect(i) { return { x: 936 + i * 80, y: 178, w: 74, h: 38 }; }
export function seedRowRect(i) { return { x: 936, y: 252 + i * 38, w: 292, h: 34 }; }
export function produceRowRect(i) { return { x: 936, y: 442 + i * 38, w: 292, h: 34 }; }
export function endDayRect() { return { x: 936, y: 606, w: 292, h: 54 }; }

function rect(ctx, r, fill) { ctx.fillStyle = fill; ctx.fillRect(r.x, r.y, r.w, r.h); }
function text(ctx, str, x, y, size, color, bold) {
  ctx.fillStyle = color; ctx.font = `${bold ? 'bold ' : ''}${size}px sans-serif`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(str, x, y);
}
function wrap(ctx, str, x, y, maxW, size, color) {
  ctx.font = `${size}px sans-serif`; ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  const words = String(str).split(' '); let line = ''; let ly = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, x, ly); ly += size + 5; line = ''; }
    line += w + ' ';
  }
  if (line) ctx.fillText(line, x, ly);
}

function drawSeaAndCliff(ctx, state) {
  const season = seasonOf(state.day);
  // Sky, then sea with a horizon, then the stepped cliff face.
  rect(ctx, { x: 0, y: 0, w: PANEL_X, h: 720 }, THEME.seaLight);
  rect(ctx, { x: 0, y: 0, w: PANEL_X, h: 96 }, season === 'Winter' ? '#cfdde6' : '#bfeaf2');
  rect(ctx, { x: 0, y: 96, w: PANEL_X, h: 140 }, THEME.sea);
  ctx.fillStyle = THEME.chalk;
  for (let i = 0; i < 7; i++) ctx.fillRect(30 + i * 130, 128 + (i % 3) * 26, 64, 5); // wave caps
  text(ctx, 'CORAL CLIFF PLOTS', 28, 16, 30, THEME.tealDeep, true);
  text(ctx, 'A terraced garden above the sea', 28, 52, 16, THEME.ink);
  // Cliff terraces stepping down toward the sea.
  ctx.fillStyle = THEME.cliff; ctx.beginPath();
  ctx.moveTo(0, 236); ctx.lineTo(920, 236); ctx.lineTo(920, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
  ctx.fillStyle = THEME.grass; ctx.fillRect(0, 236, 920, 16);
  ctx.fillStyle = THEME.cliffDark; ctx.fillRect(0, 372, 920, 10); ctx.fillRect(0, 507, 920, 10);
  // Lighthouse on the point at the far end of the terraces.
  const lx = 838, ly = 96;
  ctx.fillStyle = THEME.chalk; ctx.fillRect(lx, ly + 40, 44, 96);
  ctx.fillStyle = THEME.coral; ctx.fillRect(lx, ly + 62, 44, 16); ctx.fillRect(lx, ly + 102, 44, 16);
  ctx.fillStyle = THEME.coralDark; ctx.fillRect(lx - 4, ly + 28, 52, 14);
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(lx + 12, ly + 6, 20, 20);
  ctx.fillStyle = THEME.ink; ctx.fillRect(lx + 18, ly + 46, 8, 14);
  text(ctx, 'lighthouse', lx - 14, ly + 142, 12, THEME.ink);
  if (season === 'Winter') { // windy cliff: slanted gust streaks
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(90 + i * 130, 560 + (i % 2) * 30); ctx.lineTo(150 + i * 130, 548 + (i % 2) * 30); ctx.stroke(); }
  }
  if (isFog(state.day, state.seed)) { // salt-fog veil over the whole cliff
    ctx.fillStyle = 'rgba(247,243,232,0.45)';
    for (let i = 0; i < 8; i++) ctx.fillRect((i * 173) % 880, 110 + (i % 4) * 110, 190, 34);
  }
}

function drawCrop(ctx, plot, cx, cy) {
  const stage = stageOf(plot);
  if (stage < 0) return;
  const crop = CROPS[plot.cropId];
  if (stage === 0) { // seeds: three dark dots in the soil
    ctx.fillStyle = '#3d2b18';
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(cx + i * 22, cy + 26, 5, 0, 7); ctx.fill(); }
    return;
  }
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy + 28); ctx.lineTo(cx, cy + 2); ctx.stroke();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath(); ctx.ellipse(cx - 10, cy + 8, 11, 6, -0.6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 10, cy + 8, 11, 6, 0.6, 0, 7); ctx.fill();
  if (stage >= 2) { // leafy: a fuller bush
    for (const [dx, dy, r] of [[-20, 18, 13], [0, 24, 15], [20, 18, 13], [-10, 2, 11], [12, 0, 11]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, 7); ctx.fill();
    }
  }
  if (stage >= 3) { // mature: bright produce circles on the bush
    ctx.fillStyle = crop.color;
    for (const [dx, dy] of [[-16, 14], [4, 26], [18, 8], [-2, 4]]) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 8, 0, 7); ctx.fill(); }
  }
}

function drawPlots(ctx, state, view) {
  state.plots.forEach((plot, i) => {
    const r = plotRect(i);
    rect(ctx, { x: r.x - 5, y: r.y - 5, w: r.w + 10, h: r.h + 10 }, i === view.hoverPlot ? THEME.coral : THEME.cliffDark);
    rect(ctx, r, plot.moisture > 0 ? THEME.soilWet : THEME.soil);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
    for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + k * 34); ctx.lineTo(r.x + r.w - 8, r.y + k * 34); ctx.stroke(); }
    if (plot.cropId) drawCrop(ctx, plot, r.x + r.w / 2, r.y + 30);
    const label = plot.cropId
      ? `${CROPS[plot.cropId].name} - stage ${stageOf(plot)}/3${isMature(plot) ? ' READY' : ''}`
      : 'Empty bed';
    text(ctx, label, r.x + 8, r.y + r.h - 24, 13, '#ffffff', isMature(plot));
    text(ctx, `moisture ${plot.moisture}/2`, r.x + 8, r.y + 6, 12, '#ffe9b0');
  });
}

function drawGardener(ctx, view) {
  const x = 862, y = 548; // standing on the lower terrace path
  ctx.fillStyle = THEME.coral; ctx.fillRect(x - 16, y + 34, 32, 44); // coral shirt / body
  ctx.fillStyle = THEME.tealDeep; ctx.fillRect(x - 16, y + 78, 13, 34); ctx.fillRect(x + 3, y + 78, 13, 34); // legs
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(x, y + 18, 17, 0, 7); ctx.fill(); // head
  ctx.fillStyle = THEME.grassDark; ctx.fillRect(x - 19, y - 2, 38, 9); // hat brim
  ctx.fillRect(x - 11, y - 12, 22, 11);
  ctx.strokeStyle = '#f2c79b'; ctx.lineWidth = 8; // arm reaching forward
  ctx.beginPath(); ctx.moveTo(x - 12, y + 44); ctx.lineTo(x - 34, y + 58); ctx.stroke();
  if (view.tool === 'can') { // the watering can, drawn in the gardener's hand
    ctx.fillStyle = THEME.teal; ctx.fillRect(x - 58, y + 50, 30, 22);
    ctx.fillStyle = THEME.tealDeep; ctx.fillRect(x - 66, y + 54, 10, 6); // spout
    ctx.strokeStyle = THEME.tealDeep; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x - 42, y + 48, 10, Math.PI, 0); ctx.stroke(); // handle
    ctx.fillStyle = THEME.seaLight;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x - 70, y + 68 + i * 7, 3, 0, 7); ctx.fill(); } // droplets
  } else if (view.tool === 'seed') {
    ctx.fillStyle = THEME.sand; ctx.fillRect(x - 52, y + 50, 22, 18);
    text(ctx, 'seed', x - 50, y + 53, 10, THEME.ink, true);
  } else if (view.tool === 'harvest') {
    ctx.strokeStyle = THEME.coralDark; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 34, y + 52); ctx.lineTo(x - 52, y + 74); ctx.stroke();
  }
}

function drawPanel(ctx, state, view) {
  rect(ctx, { x: PANEL_X, y: 0, w: 360, h: 720 }, THEME.panel);
  ctx.fillStyle = THEME.teal; ctx.fillRect(PANEL_X, 0, 360, 6);
  const season = seasonOf(state.day);
  // --- Season calendar (always on screen) ---
  text(ctx, 'SEASON CALENDAR', 936, 14, 15, THEME.tealDeep, true);
  text(ctx, `${season} - Year ${yearOf(state.day)}`, 936, 36, 24, THEME.coralDark, true);
  text(ctx, `Day ${dayInSeason(state.day)} of 7 in ${season} - total day ${state.day}`, 936, 68, 14, THEME.ink);
  SEASONS.forEach((s, i) => {
    const x = 936 + i * 74;
    rect(ctx, { x, y: 92, w: 68, h: 22 }, s === season ? THEME.coral : '#e7e0cd');
    text(ctx, s.slice(0, 3), x + 6, 96, 12, s === season ? '#ffffff' : THEME.ink, s === season);
  });
  for (let d = 0; d < 7; d++) { // day-in-season indicator dots
    ctx.fillStyle = d < dayInSeason(state.day) ? THEME.teal : '#d8d0ba';
    ctx.beginPath(); ctx.arc(948 + d * 22, 130, 7, 0, 7); ctx.fill();
  }
  text(ctx, `Coins: ${state.coins}`, 1090, 122, 16, THEME.ink, true);
  wrap(ctx, weatherLabel(state.day, state.seed), 936, 146, 292, 12, THEME.tealDeep);
  // --- Tools ---
  text(ctx, 'TOOLS (keys 1-4)', 936, 158, 13, THEME.tealDeep, true);
  TOOL_ORDER.forEach((tool, i) => {
    const r = toolRect(i);
    rect(ctx, r, view.tool === tool ? THEME.teal : '#e7e0cd');
    text(ctx, `${i + 1} ${TOOL_LABEL[tool]}`, r.x + 5, r.y + 4, 11, view.tool === tool ? '#ffffff' : THEME.ink, true);
    if (tool === 'can') { ctx.fillStyle = view.tool === tool ? '#ffffff' : THEME.teal; ctx.fillRect(r.x + 26, r.y + 22, 20, 11); }
  });
  // --- Seed inventory (click a row: select; click again: buy) ---
  text(ctx, 'SEED INVENTORY - click select / buy', 936, 228, 13, THEME.tealDeep, true);
  CROP_ORDER.forEach((id, i) => {
    const r = seedRowRect(i); const c = CROPS[id];
    rect(ctx, r, view.selectedCrop === id ? '#ffe1da' : '#f3eedd');
    ctx.fillStyle = c.color; ctx.fillRect(r.x + 6, r.y + 8, 16, 16);
    text(ctx, `${c.name} x${state.seeds[id]} - buy ${c.seedPrice}c - grows ${c.growDays}d`, r.x + 28, r.y + 9, 13, THEME.ink);
  });
  // --- Harvest inventory (click a row: sell all) ---
  text(ctx, 'HARVEST INVENTORY - click to sell all', 936, 418, 13, THEME.tealDeep, true);
  CROP_ORDER.forEach((id, i) => {
    const r = produceRowRect(i); const c = CROPS[id];
    rect(ctx, r, '#eef6e6');
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(r.x + 14, r.y + 17, 8, 0, 7); ctx.fill();
    text(ctx, `${c.name} x${state.produce[id]} - sells ${c.sellPrice}c each`, r.x + 28, r.y + 9, 13, THEME.ink);
  });
  text(ctx, `Total harvested: ${state.totalHarvested}`, 936, 598 - 4, 12, THEME.ink);
  const ed = endDayRect();
  rect(ctx, ed, THEME.coral);
  text(ctx, 'END DAY  >', ed.x + 88, ed.y + 16, 20, '#ffffff', true);
}

export function draw(ctx, state, view) {
  ctx.clearRect(0, 0, 1280, 720);
  drawSeaAndCliff(ctx, state);
  drawPlots(ctx, state, view);
  drawGardener(ctx, view);
  // Message bar across the bottom of the scene.
  rect(ctx, { x: 20, y: 636, w: 880, h: 66 }, 'rgba(255,253,244,0.94)');
  wrap(ctx, state.message, 34, 646, 850, 15, THEME.ink);
  text(ctx, 'Click a bed with the selected tool. Keys 1-4 switch tools.', 34, 678, 12, THEME.tealDeep);
  drawPanel(ctx, state, view);
}
