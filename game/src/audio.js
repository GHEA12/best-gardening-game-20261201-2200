// Sprout & Seasons — tiny synthesized sounds (WebAudio, no assets): a
// pluck for planting, a splash for watering, a chime for harvest, a coin
// tick for selling. Nothing loads over the network.
export function createAudio() {
  return { ctx: null, muted: false, started: false };
}

export function unlockAudio(audio) {
  if (audio.started) return;
  try {
    audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
    audio.started = true;
  } catch {
    audio.ctx = null;
  }
}

function tone(audio, freq, dur, type, vol, when = 0) {
  if (!audio.ctx || audio.muted) return;
  const t0 = audio.ctx.currentTime + when;
  const osc = audio.ctx.createOscillator();
  const gain = audio.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(audio.ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function sfx(audio, name) {
  if (!audio.ctx || audio.muted) return;
  if (audio.ctx.state === 'suspended') void audio.ctx.resume();
  switch (name) {
    case 'plant': tone(audio, 520, 0.12, 'triangle', 0.12); tone(audio, 780, 0.1, 'triangle', 0.08, 0.06); break;
    case 'water': tone(audio, 300, 0.25, 'sine', 0.1); tone(audio, 220, 0.3, 'sine', 0.08, 0.08); break;
    case 'harvest': tone(audio, 660, 0.12, 'triangle', 0.12); tone(audio, 880, 0.14, 'triangle', 0.12, 0.07); tone(audio, 1320, 0.18, 'triangle', 0.08, 0.14); break;
    case 'coin': tone(audio, 980, 0.09, 'square', 0.05); tone(audio, 1470, 0.16, 'square', 0.05, 0.08); break;
    case 'till': tone(audio, 180, 0.12, 'sawtooth', 0.06); break;
    case 'weed': tone(audio, 240, 0.1, 'sawtooth', 0.06); tone(audio, 180, 0.12, 'sawtooth', 0.05, 0.06); break;
    case 'crow': tone(audio, 1400, 0.08, 'square', 0.05); tone(audio, 1100, 0.1, 'square', 0.05, 0.09); break;
    case 'day': tone(audio, 440, 0.15, 'triangle', 0.09); tone(audio, 554, 0.15, 'triangle', 0.09, 0.1); tone(audio, 659, 0.22, 'triangle', 0.09, 0.2); break;
    case 'goal': tone(audio, 523, 0.12, 'triangle', 0.11); tone(audio, 659, 0.12, 'triangle', 0.11, 0.1); tone(audio, 784, 0.12, 'triangle', 0.11, 0.2); tone(audio, 1047, 0.25, 'triangle', 0.11, 0.3); break;
    case 'error': tone(audio, 160, 0.18, 'sawtooth', 0.06); break;
    default: break;
  }
}
