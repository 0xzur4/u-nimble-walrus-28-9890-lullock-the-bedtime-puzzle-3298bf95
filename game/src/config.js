// Lullock — configuration: one slow rotating puzzle that dims you to sleep.
// Every number here is chosen for calm: nothing moves fast, nothing flashes,
// nothing fails. The whole session is one ring, eight moons, one breath.

export const CONFIG = {
  // The ring holds eight moon discs, one for each step of the lunar cycle.
  pieceCount: 8,
  // A disc settles home when the ring turns it within this many degrees.
  snapDegrees: 9,
  // Dragging spins the ring; velocity decays fast so it never whirls.
  dragGain: 1.0,
  friction: 0.90,
  maxAngularSpeed: 0.55, // radians per second, a slow turn at most
  // Keyboard nudges, for players who prefer keys to dragging.
  keySpeed: 0.28, // radians per second
  // How fast the scene dims toward night once moons settle (per second).
  dimEase: 0.35,
  // The breathing cue at the end: four slow breaths, in and out.
  breathsTotal: 4,
  breathInSeconds: 4,
  breathOutSeconds: 4,
  // The pause between the last moon settling and the breathing cue.
  settlePauseSeconds: 1.4,
  // Canvas is laid out for a 1280x720 window and scales to fit.
  designWidth: 1280,
  designHeight: 720,
};

// The eight phases, in lunar order around the ring: new moon, crescent,
// quarter, gibbous, full, then back down the other side of the cycle.
export const PHASES = [
  { name: 'new', lit: 0.04 },
  { name: 'crescent', lit: 0.22 },
  { name: 'quarter', lit: 0.5 },
  { name: 'gibbous', lit: 0.78 },
  { name: 'full', lit: 1.0 },
  { name: 'gibbous', lit: 0.78 },
  { name: 'quarter', lit: 0.5 },
  { name: 'crescent', lit: 0.22 },
];

// Dusk at the start of the session, deep night at the end. The sky, the
// ring and the text all move between these two palettes as moons settle.
export const PALETTE = {
  dusk: {
    skyTop: '#3a3f6e',
    skyBottom: '#8a6f8f',
    horizon: '#c99a7a',
    starAlpha: 0.15,
    ring: '#6b6390',
    ringGlow: '#a89cc9',
    text: '#f2ead9',
    textSoft: '#c9bdd4',
  },
  night: {
    skyTop: '#070a1c',
    skyBottom: '#141a38',
    horizon: '#2a2f52',
    starAlpha: 0.9,
    ring: '#3d3a5e',
    ringGlow: '#7d76a8',
    text: '#d8d2e8',
    textSoft: '#8f88ab',
  },
};

// The chime each moon makes as it settles: a slow pentatonic ladder, so the
// eight chimes together sound like a lullaby phrase, never a jingle.
export const CHIME_FREQUENCIES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
