// Deterministic screenshot scenes. ?shot=1..4 rearranges the garden into a
// fixed tableau (no free randomness): mixed growth stages, full HUD, and a
// season per shot. Stage is set via growth points relative to each crop.

import { CROPS } from './config.js';

function setPlot(state, index, cropId, stage, moisture) {
  const need = CROPS[cropId].growDays;
  // Points that land exactly on the requested stage for this crop: mature
  // needs the full count, stage 0 is bare seed, stages 1-2 sit mid-range.
  let points = 0;
  if (stage >= 3) points = need;
  else if (stage > 0) points = Math.max(1, Math.floor((need * stage) / 3));
  state.plots[index] = { cropId, points, moisture, wateredToday: moisture > 0 };
}

// Fill all eight beds with a spread of stages so several stages are visible.
function fillMixed(state, crops, stages) {
  crops.forEach((cropId, i) => setPlot(state, i, cropId, stages[i], i % 3));
}

export function applyShot(state, shot) {
  if (shot === 1) { // Cover: Spring, sunny terraces, gardener holding the can.
    state.day = 3; state.coins = 34;
    fillMixed(state, ['kale', 'tomato', 'herb', 'plum', 'kale', 'herb', 'tomato', 'plum'], [3, 2, 1, 0, 2, 3, 1, 2]);
    state.seeds = { kale: 2, plum: 1, herb: 3, tomato: 2 };
    state.message = 'Spring on Coral Cliff: beds at every stage, watering can in hand.';
    return { tool: 'can', selectedCrop: 'kale' };
  }
  if (shot === 2) { // Summer: lush beds, inventories on show.
    state.day = 10; state.coins = 57;
    fillMixed(state, ['tomato', 'plum', 'tomato', 'kale', 'plum', 'tomato', 'herb', 'plum'], [3, 3, 2, 2, 3, 2, 3, 1]);
    state.seeds = { kale: 4, plum: 3, herb: 2, tomato: 5 };
    state.produce = { kale: 2, plum: 0, herb: 3, tomato: 1 };
    state.totalHarvested = 6;
    state.message = 'Summer lushness: tomato and plum thrive in their favourite season.';
    return { tool: 'seed', selectedCrop: 'tomato' };
  }
  if (shot === 3) { // Autumn harvest: many mature crops, harvest store full.
    state.day = 17; state.coins = 82;
    fillMixed(state, ['herb', 'kale', 'herb', 'tomato', 'herb', 'plum', 'kale', 'herb'], [3, 3, 3, 2, 3, 3, 2, 3]);
    state.seeds = { kale: 1, plum: 2, herb: 0, tomato: 1 };
    state.produce = { kale: 4, plum: 3, herb: 8, tomato: 2 };
    state.totalHarvested = 17;
    state.message = 'Autumn harvest day: ripe beds everywhere and a full harvest store to sell.';
    return { tool: 'harvest', selectedCrop: 'herb' };
  }
  if (shot === 4) { // Winter: windy cliff, calendar panel in focus.
    state.day = 24; state.coins = 96;
    fillMixed(state, ['kale', 'herb', 'plum', 'kale', 'tomato', 'kale', 'herb', 'plum'], [2, 1, 0, 3, 1, 2, 0, 1]);
    state.seeds = { kale: 3, plum: 2, herb: 2, tomato: 0 };
    state.produce = { kale: 2, plum: 1, herb: 1, tomato: 0 };
    state.totalHarvested = 21;
    state.message = 'Winter winds over the cliff. The calendar shows the season turning soon.';
    return { tool: 'can', selectedCrop: 'kale' };
  }
  return { tool: 'seed', selectedCrop: 'kale' };
}

// Read ?shot= from the page URL; returns 0 when absent or out of range.
export function shotFromUrl() {
  const raw = new URLSearchParams(window.location.search).get('shot');
  const n = Number.parseInt(raw || '0', 10);
  return n >= 1 && n <= 4 ? n : 0;
}
