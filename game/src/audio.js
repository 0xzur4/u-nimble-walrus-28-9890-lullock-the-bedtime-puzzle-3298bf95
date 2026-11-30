// Lullock — sound: a soft low drone that quiets as the session dims, and
// one gentle chime each time a moon settles home. Everything is synthesised
// with WebAudio; no audio file is loaded, and nothing is ever loud.
// Audio starts only after the player's first gesture, as browsers require.

import { CHIME_FREQUENCIES } from './config.js';

const PAD_BASE_GAIN = 0.055;
const PAD_END_GAIN = 0.012;
const CHIME_BASE_GAIN = 0.16;
const CHIME_END_GAIN = 0.05;

export function createAudio() {
  let ctx = null;
  let master = null;
  let padGain = null;
  let padNodes = null;
  let started = false;

  // Build the context and the drone on the first gesture. The drone is two
  // low oscillators, slightly detuned, through a low-pass filter: a warm hum
  // that sits under everything and never draws attention to itself.
  function ensureStarted() {
    if (started) return;
    started = true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return;
    }
    master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);

    padGain = ctx.createGain();
    padGain.gain.value = PAD_BASE_GAIN;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.4;
    padGain.connect(filter);
    filter.connect(master);

    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.value = 110;
    const oscB = ctx.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.value = 164.81;
    const oscC = ctx.createOscillator();
    oscC.type = 'sine';
    oscC.frequency.value = 220;
    const gainB = ctx.createGain();
    gainB.gain.value = 0.4;
    const gainC = ctx.createGain();
    gainC.gain.value = 0.25;
    oscA.connect(padGain);
    oscB.connect(gainB);
    gainB.connect(padGain);
    oscC.connect(gainC);
    gainC.connect(padGain);

    // A very slow swell, one breath of the room every sixteen seconds.
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 1 / 16;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain);
    lfoGain.connect(padGain.gain);

    oscA.start();
    oscB.start();
    oscC.start();
    lfo.start();
    padNodes = { oscA, oscB, oscC, lfo };
  }

  // The session's dim level (0 at the start, 1 at night) sets the volume:
  // the drone fades toward a whisper and the chimes soften with it.
  function setDim(dim) {
    if (!ctx || !padGain) return;
    const target = PAD_BASE_GAIN + (PAD_END_GAIN - PAD_BASE_GAIN) * dim;
    padGain.gain.setTargetAtTime(target, ctx.currentTime, 1.2);
  }

  // One chime: a sine bell with a slow decay, quieter as the night deepens.
  function chime(index, dim) {
    if (!ctx || !master) return;
    const freq = CHIME_FREQUENCIES[index % CHIME_FREQUENCIES.length];
    const gain = ctx.createGain();
    const peak = CHIME_BASE_GAIN + (CHIME_END_GAIN - CHIME_BASE_GAIN) * dim;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(peak, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.8);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const overtone = ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.value = freq * 2;
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.value = 0.18;
    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(master);
    osc.start();
    overtone.start();
    osc.stop(ctx.currentTime + 3);
    overtone.stop(ctx.currentTime + 3);
  }

  // A breath tone for the closing cue: one soft note that swells and fades
  // with the breath circle, so the ears follow what the eyes see.
  function breathTone(breathingIn, dim) {
    if (!ctx || !master) return;
    const gain = ctx.createGain();
    const peak = 0.05 + 0.02 * (1 - dim);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(peak, ctx.currentTime + 1.6);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 3.8);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = breathingIn ? 392 : 329.63;
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    osc.stop(ctx.currentTime + 4);
  }

  function suspend() {
    if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
  }

  return { ensureStarted, setDim, chime, breathTone, suspend };
}
