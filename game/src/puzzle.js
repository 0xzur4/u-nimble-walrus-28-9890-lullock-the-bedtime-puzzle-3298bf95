// Lullock — puzzle state: one ring, eight moon discs, and the slow wind-down.
// The player turns the ring by dragging (or with the arrow keys). Each disc
// has a home angle, its place in the lunar cycle; when the ring turns a disc
// within a few degrees of home, the disc settles there softly, chimes, and
// stays put while the ring keeps turning. Settled moons never come loose:
// there is no fail state, only progress, and the session ends when the last
// moon is home.

import { CONFIG, PHASES } from './config.js';

const TAU = Math.PI * 2;
const SNAP_RADIANS = (CONFIG.snapDegrees * Math.PI) / 180;

export function createPuzzle(onSettle) {
  // Home angles are spread evenly around the ring, starting at the top.
  const pieces = PHASES.map((phase, i) => ({
    index: i,
    name: phase.name,
    lit: phase.lit,
    homeAngle: -Math.PI / 2 + (i * TAU) / CONFIG.pieceCount,
    angle: 0, // current angle on the ring; set by scatter() below
    settled: false,
    settleEase: 0, // 0..1, eases the disc into its exact home angle
    settleFrom: 0, // the angle the disc was at when it settled
  }));
  // scatter() runs after every declaration below, so the counters it resets
  // already exist.
  let ringAngle = 0; // how far the player has turned the ring
  let angularVelocity = 0;
  let settledCount = 0;
  let dim = 0; // 0 at dusk, 1 at deep night; eases toward settled/8
  let breathing = false;
  let breathIndex = 0; // which breath of the closing cue we are on
  let breathPhase = 0; // seconds into the current breath
  let breathingIn = true;
  let breathDone = false;
  let settlePause = 0; // seconds since the last moon settled

  // Scatter the discs around the ring, each at least a snap away from home
  // so the session always starts with work to do, and never already solved.
  function scatter() {
    for (const piece of pieces) {
      let offset;
      do {
        offset = (Math.random() - 0.5) * TAU * 0.8;
      } while (Math.abs(offset) < SNAP_RADIANS * 3);
      piece.angle = piece.homeAngle + offset;
      piece.settled = false;
      piece.settleEase = 0;
    }
    settledCount = 0;
    dim = 0;
    breathing = false;
    breathIndex = 0;
    breathPhase = 0;
    breathingIn = true;
    breathDone = false;
    settlePause = 0;
    ringAngle = 0;
    angularVelocity = 0;
  }

  // The shortest signed distance between two angles, in (-PI, PI].
  function angleDelta(from, to) {
    let d = (to - from) % TAU;
    if (d > Math.PI) d -= TAU;
    if (d <= -Math.PI) d += TAU;
    return d;
  }

  // The player turned the ring by `delta` radians; the unsettled discs ride
  // along, the settled ones stay home.
  function turn(delta) {
    ringAngle += delta;
    angularVelocity = delta;
    for (const piece of pieces) {
      if (!piece.settled) piece.angle += delta;
    }
    checkSettles();
  }

  function checkSettles() {
    for (const piece of pieces) {
      if (piece.settled) continue;
      if (Math.abs(angleDelta(piece.angle, piece.homeAngle)) <= SNAP_RADIANS) {
        piece.settled = true;
        piece.settleEase = 0;
        piece.settleFrom = piece.angle;
        settledCount += 1;
        settlePause = 0;
        if (onSettle) onSettle(piece.index, dim);
      }
    }
  }

  // One frame of the wind-down: the ring's spin decays, settled discs ease
  // into place, the dim deepens toward the settled share, and once every
  // moon is home the session moves, after a short pause, into the breathing
  // cue: four slow breaths, in and out, and then the night is done.
  function update(dt) {
    if (!breathing) {
      angularVelocity *= Math.pow(CONFIG.friction, dt * 60);
      if (Math.abs(angularVelocity) > 0.0005) {
        turn(angularVelocity * dt);
        angularVelocity = Math.min(Math.max(angularVelocity, -CONFIG.maxAngularSpeed), CONFIG.maxAngularSpeed);
      }
      for (const piece of pieces) {
        if (piece.settled && piece.settleEase < 1) {
          piece.settleEase = Math.min(1, piece.settleEase + dt * 1.5);
          // Ease from where the disc was caught to its exact home angle,
          // so settling reads as a soft arrival, never a snap.
          const t = piece.settleEase * piece.settleEase * (3 - 2 * piece.settleEase);
          piece.angle = piece.settleFrom + angleDelta(piece.settleFrom, piece.homeAngle) * t;
        }
      }
      const targetDim = settledCount / CONFIG.pieceCount;
      dim += (targetDim - dim) * Math.min(1, CONFIG.dimEase * dt);
      settlePause += dt;
      if (settledCount === CONFIG.pieceCount && settlePause >= CONFIG.settlePauseSeconds) {
        breathing = true;
        breathIndex = 0;
        breathPhase = 0;
        breathingIn = true;
      }
    } else if (!breathDone) {
      breathPhase += dt;
      const breathLength = breathingIn ? CONFIG.breathInSeconds : CONFIG.breathOutSeconds;
      if (breathPhase >= breathLength) {
        breathPhase = 0;
        if (breathingIn) {
          breathingIn = false;
        } else {
          breathingIn = true;
          breathIndex += 1;
          if (breathIndex >= CONFIG.breathsTotal) breathDone = true;
        }
      }
      dim += (1 - dim) * Math.min(1, CONFIG.dimEase * dt);
    }
  }

  // Screenshot presets set the session's progress directly, so the dim and
  // the text agree with the picture instead of being faked for the camera.
  function setProgress(count, dimValue, startBreathing) {
    settledCount = count;
    dim = dimValue;
    if (startBreathing) {
      breathing = true;
      breathIndex = 1;
      breathPhase = 1.2;
      breathingIn = true;
    }
  }

  // How far through the current breath, 0..1, for the breathing circle.
  function breathProgress() {
    const length = breathingIn ? CONFIG.breathInSeconds : CONFIG.breathOutSeconds;
    return Math.min(1, breathPhase / length);
  }

  // Scatter now, after every counter above exists.
  scatter();

  return {
    pieces,
    scatter,
    turn,
    update,
    setProgress,
    angleDelta,
    get ringAngle() { return ringAngle; },
    get settledCount() { return settledCount; },
    get dim() { return dim; },
    get breathing() { return breathing; },
    get breathIndex() { return breathIndex; },
    get breathPhase() { return breathPhase; },
    get breathingIn() { return breathingIn; },
    get breathDone() { return breathDone; },
    breathProgress,
  };
}
