// Tiny WebAudio beeps - no audio files, everything is synthesised.
// Different actions get different pitches so clicks give audible feedback.

let ctx = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function beep(kind) {
  const ac = audio();
  if (!ac) return;
  const freq = { plant: 520, water: 340, harvest: 760, coin: 980, day: 440, error: 160 }[kind] || 440;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.12, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.18);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + 0.2);
}
