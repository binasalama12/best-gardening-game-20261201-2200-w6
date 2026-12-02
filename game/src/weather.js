// Weather: the salt-fog mechanic. On a fog day, sea mist drifts over the
// cliff and lightly waters every bed, but the grey light slows growth by a
// day (crops gain no growth points that night). Sunny days are normal.

import { seededPick } from './random.js';

// Deterministic per day: roughly 1 day in 3 is foggy, never two fog days
// forced by hand - the seed decides, and the same day always agrees.
export function weatherFor(day, seed) {
  const roll = seededPick(seed, `fog-day-${day}`, 3);
  return roll === 0 ? 'fog' : 'sun';
}

export function isFog(day, seed) {
  return weatherFor(day, seed) === 'fog';
}

export function weatherLabel(day, seed) {
  return isFog(day, seed)
    ? 'Salt fog: beds misted (+moisture), growth slowed today'
    : 'Sunny: normal growth today';
}
