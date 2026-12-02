// Bootstrap and input: wire mouse clicks and keys 1-4 to the tools, the
// seed/harvest inventory rows and the End Day button, then redraw.

import { CROP_ORDER, plotRect } from './config.js';
import { createGarden, advanceDay } from './garden.js';
import { applyTool, buySeed, sellProduce, TOOL_ORDER } from './tools.js';
import { draw, toolRect, seedRowRect, produceRowRect, endDayRect } from './render.js';
import { applyShot, shotFromUrl } from './shots.js';
import { beep } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createGarden(20261201);
const view = { tool: 'seed', selectedCrop: 'kale', hoverPlot: -1 };

const shot = shotFromUrl();
if (shot) Object.assign(view, applyShot(state, shot));

function redraw() { draw(ctx, state, view); }

function inside(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
function canvasPos(evt) {
  const box = canvas.getBoundingClientRect();
  return { x: (evt.clientX - box.left) * (canvas.width / box.width), y: (evt.clientY - box.top) * (canvas.height / box.height) };
}

function endDay() {
  advanceDay(state);
  beep('day');
  redraw();
}

canvas.addEventListener('click', (evt) => {
  const { x, y } = canvasPos(evt);
  if (inside(x, y, endDayRect())) { endDay(); return; }
  for (let i = 0; i < TOOL_ORDER.length; i++) if (inside(x, y, toolRect(i))) { view.tool = TOOL_ORDER[i]; beep('plant'); redraw(); return; }
  for (let i = 0; i < CROP_ORDER.length; i++) if (inside(x, y, seedRowRect(i))) {
    const id = CROP_ORDER[i];
    if (view.selectedCrop === id && view.tool === 'seed') { if (buySeed(state, id)) beep('coin'); else beep('error'); }
    else { view.selectedCrop = id; view.tool = 'seed'; beep('plant'); }
    redraw(); return;
  }
  for (let i = 0; i < CROP_ORDER.length; i++) if (inside(x, y, produceRowRect(i))) {
    if (sellProduce(state, CROP_ORDER[i])) beep('coin'); else beep('error');
    redraw(); return;
  }
  for (let i = 0; i < state.plots.length; i++) if (inside(x, y, plotRect(i))) {
    const ok = applyTool(state, view.tool, i, view.selectedCrop);
    beep(ok ? (view.tool === 'can' ? 'water' : view.tool === 'harvest' ? 'harvest' : 'plant') : 'error');
    redraw(); return;
  }
});

canvas.addEventListener('mousemove', (evt) => {
  const { x, y } = canvasPos(evt);
  let hover = -1;
  for (let i = 0; i < state.plots.length; i++) if (inside(x, y, plotRect(i))) hover = i;
  if (hover !== view.hoverPlot) { view.hoverPlot = hover; redraw(); }
});

window.addEventListener('keydown', (evt) => {
  const idx = ['1', '2', '3', '4'].indexOf(evt.key);
  if (idx >= 0) { view.tool = TOOL_ORDER[idx]; beep('plant'); redraw(); }
  if (evt.key === 'Enter' || evt.key.toLowerCase() === 'e') endDay();
});

document.getElementById('end-day').addEventListener('click', endDay);
redraw();
