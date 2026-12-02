// Seeded RNG (mulberry32). Screenshots and weather must be reproducible,
// so nothing in this game calls Math.random directly.

// Build a generator from an integer seed; every call returns a value in [0, 1).
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deterministic pick of an integer in [0, n) from a seed and a salt string,
// used for per-day weather so a given day always has the same sky.
export function seededPick(seed, salt, n) {
  let h = seed >>> 0;
  for (let i = 0; i < salt.length; i++) h = (Math.imul(h ^ salt.charCodeAt(i), 16777619)) >>> 0;
  return Math.floor(makeRng(h)() * n);
}
