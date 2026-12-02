// Calendar: absolute day counter mapped onto 7-day seasons that cycle
// Spring -> Summer -> Autumn -> Winter -> Spring (and the year ticks up).

import { SEASONS, DAYS_PER_SEASON } from './config.js';

export function seasonOf(day) {
  const idx = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[idx];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function yearOf(day) {
  return Math.floor((day - 1) / (DAYS_PER_SEASON * SEASONS.length)) + 1;
}

// A short label like "Summer - Day 4 of 7".
export function calendarLabel(day) {
  return `${seasonOf(day)} - Day ${dayInSeason(day)} of ${DAYS_PER_SEASON}`;
}
