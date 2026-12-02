// Coral Cliff Plots - shared data: crops, seasons, palette, layout.
// One job only: describe the game's numbers so other modules stay logic-only.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Four cliff crops. growDays = watered growth points needed to reach stage 3.
// bestSeason grants a harvest bonus (extra produce) when the crop matures then.
export const CROPS = {
  kale:   { id: 'kale',   name: 'Sea Kale',    seedPrice: 4,  sellPrice: 11, growDays: 3, bestSeason: 'Spring', color: '#2e8b6e', leaf: '#57b98a' },
  plum:   { id: 'plum',   name: 'Beach Plum',  seedPrice: 7,  sellPrice: 20, growDays: 4, bestSeason: 'Summer', color: '#7a4a8c', leaf: '#4f9e5f' },
  herb:   { id: 'herb',   name: 'Salt Herb',   seedPrice: 3,  sellPrice: 8,  growDays: 2, bestSeason: 'Autumn', color: '#8fae3c', leaf: '#b7cf6a' },
  tomato: { id: 'tomato', name: 'Cliff Tomato', seedPrice: 6, sellPrice: 17, growDays: 5, bestSeason: 'Summer', color: '#e2483d', leaf: '#3f9142' },
};
export const CROP_ORDER = ['kale', 'plum', 'herb', 'tomato'];

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const SEASON_TINT = { Spring: '#ffe9ec', Summer: '#fff3c4', Autumn: '#ffe0bd', Winter: '#dde9f2' };

// Coral / teal / chalk-white / beach-grass palette.
export const THEME = {
  coral: '#ff7f6b', coralDark: '#e85d4a', teal: '#12808a', tealDeep: '#0b5563',
  sea: '#2fa8b8', seaLight: '#7fd1dc', chalk: '#f7f3e8', sand: '#e8dcc0',
  grass: '#6fae5a', grassDark: '#4c843c', soil: '#8a6642', soilWet: '#5f4227',
  cliff: '#d9c9a8', cliffDark: '#b3a077', ink: '#23343a', panel: '#fffdf4',
};

// Terraced beds: 4 columns x 2 rows stepping down toward the sea (right side).
// Each row sits lower and slightly right of the one above it.
export const PLOT_COLS = 4;
export const PLOT_ROWS = 2;
export function plotRect(index) {
  const col = index % PLOT_COLS;
  const row = Math.floor(index / PLOT_COLS);
  // Compact terraces sized for the 1280x720 frame: two rows end at y=493,
  // leaving the strip below for the gardener and the message bar.
  return { x: 50 + col * 200 + row * 36, y: 250 + row * 135, w: 170, h: 108 };
}

export const START_COINS = 30;
export const START_SEEDS = { kale: 3, plum: 2, herb: 3, tomato: 2 };
