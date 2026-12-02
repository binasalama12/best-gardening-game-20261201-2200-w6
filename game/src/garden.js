// Garden state: the eight terraced beds, coins, seed stock and the harvest
// store. Growth stage is derived from growth points, so a crop shows four
// clearly different stages: 0 seed, 1 sprout, 2 leafy, 3 mature (ready).

import { CROPS, START_COINS, START_SEEDS } from './config.js';
import { seasonOf } from './calendar.js';
import { isFog } from './weather.js';

export function emptyPlot() {
  return { cropId: null, points: 0, moisture: 0, wateredToday: false };
}

export function createGarden(seed) {
  return {
    seed,
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    produce: { kale: 0, plum: 0, herb: 0, tomato: 0 },
    plots: Array.from({ length: 8 }, emptyPlot),
    totalHarvested: 0,
    message: 'Pick the seed tool (1), then click a bed to plant.',
  };
}

// Stage 0..3 for a planted plot; -1 when empty.
export function stageOf(plot) {
  if (!plot.cropId) return -1;
  const need = CROPS[plot.cropId].growDays;
  return Math.min(3, Math.floor((plot.points / need) * 4));
}

export function isMature(plot) {
  return plot.cropId !== null && plot.points >= CROPS[plot.cropId].growDays;
}

// Advance one night. Fog waters every bed a little (moisture +1, capped)
// but gives no growth. On a sunny night a bed grows only when moist;
// moisture then dries by 1, so dry beds carry their thirst to the next day.
export function advanceDay(state) {
  const fog = isFog(state.day, state.seed);
  for (const plot of state.plots) {
    if (fog) plot.moisture = Math.min(2, plot.moisture + 1);
    if (plot.cropId && !fog && plot.moisture > 0) plot.points += 1;
    if (!fog && plot.moisture > 0) plot.moisture -= 1;
    plot.wateredToday = false;
  }
  state.day += 1;
  const season = seasonOf(state.day);
  state.message = fog
    ? `Salt fog rolled in overnight. Beds are misted, growth paused. ${season} begins in earnest.`
    : `A new day dawns: ${season}, day ${state.day}. Water dry beds so crops grow tonight.`;
  return { fog };
}
