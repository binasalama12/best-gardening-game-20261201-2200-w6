// Tools: what a click on a bed does for each of the four tools, plus buying
// seeds and selling produce. Tools are: seed, can, harvest, info (keys 1-4).

import { CROPS } from './config.js';
import { isMature, stageOf } from './garden.js';
import { seasonOf } from './calendar.js';

export const TOOL_ORDER = ['seed', 'can', 'harvest', 'info'];
export const TOOL_LABEL = { seed: 'Seed', can: 'Watering Can', harvest: 'Harvest', info: 'Info' };

// Plant the currently chosen seed type into an empty bed.
export function plant(state, plotIndex, cropId) {
  const plot = state.plots[plotIndex];
  if (plot.cropId) { state.message = 'That bed is already planted. Pick an empty bed.'; return false; }
  if ((state.seeds[cropId] || 0) <= 0) { state.message = `No ${CROPS[cropId].name} seeds left. Click its seed row to buy one.`; return false; }
  state.seeds[cropId] -= 1;
  plot.cropId = cropId;
  plot.points = 0;
  state.message = `${CROPS[cropId].name} planted. Water it, then end the day to grow.`;
  return true;
}

// Water a bed: moisture rises to full (2) and counts as watered today.
export function water(state, plotIndex) {
  const plot = state.plots[plotIndex];
  plot.moisture = 2;
  plot.wateredToday = true;
  state.message = plot.cropId ? 'Watered. This crop can grow tonight.' : 'Watered the empty bed; moisture carries over.';
  return true;
}

// Harvest a mature crop. Yield is 2, or 3 in the crop's favourite season.
export function harvest(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot.cropId) { state.message = 'Nothing grows in that bed yet.'; return false; }
  if (!isMature(plot)) { state.message = `Not ready yet - stage ${stageOf(plot)} of 3. Keep it watered.`; return false; }
  const crop = CROPS[plot.cropId];
  const bonus = seasonOf(state.day) === crop.bestSeason;
  const amount = bonus ? 3 : 2;
  state.produce[plot.cropId] += amount;
  state.totalHarvested += amount;
  state.plots[plotIndex] = { cropId: null, points: 0, moisture: plot.moisture, wateredToday: false };
  state.message = bonus
    ? `Harvested ${amount} ${crop.name} - season bonus in ${crop.bestSeason}! Sell from the harvest panel.`
    : `Harvested ${amount} ${crop.name}. Sell from the harvest panel.`;
  return true;
}

// Describe a bed for the info tool.
export function inspect(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot.cropId) { state.message = `Bed ${plotIndex + 1}: empty. Moisture ${plot.moisture}/2.`; return true; }
  const crop = CROPS[plot.cropId];
  state.message = `Bed ${plotIndex + 1}: ${crop.name}, stage ${stageOf(plot)}/3, growth ${plot.points}/${crop.growDays}, moisture ${plot.moisture}/2. Best in ${crop.bestSeason}.`;
  return true;
}

// Apply the selected tool to a bed; returns true when a sound should play.
export function applyTool(state, tool, plotIndex, cropId) {
  if (tool === 'seed') return plant(state, plotIndex, cropId);
  if (tool === 'can') return water(state, plotIndex);
  if (tool === 'harvest') return harvest(state, plotIndex);
  return inspect(state, plotIndex);
}

// Buy one seed of a crop with coins.
export function buySeed(state, cropId) {
  const price = CROPS[cropId].seedPrice;
  if (state.coins < price) { state.message = `Not enough coins for a ${CROPS[cropId].name} seed (${price} coins).`; return false; }
  state.coins -= price;
  state.seeds[cropId] += 1;
  state.message = `Bought 1 ${CROPS[cropId].name} seed for ${price} coins.`;
  return true;
}

// Sell all stored produce of one crop.
export function sellProduce(state, cropId) {
  const count = state.produce[cropId] || 0;
  if (count <= 0) { state.message = `No ${CROPS[cropId].name} in the harvest store to sell.`; return false; }
  const gain = count * CROPS[cropId].sellPrice;
  state.produce[cropId] = 0;
  state.coins += gain;
  state.message = `Sold ${count} ${CROPS[cropId].name} for ${gain} coins.`;
  return true;
}
