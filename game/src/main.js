// Lullock — the session loop: one slow rotating puzzle, a scene that dims
// and a sound that quiets as the moons settle, and a short breathing cue to
// close. No score, no timer, no fail state, no fast action: the whole point
// is a calm wind down for an adult who plays to switch off.

import { createPuzzle } from './puzzle.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const puzzle = createPuzzle(onMoonSettled);
const renderer = createRenderer(canvas);
const input = createInput(canvas, puzzle, onFirstGesture);

let lastBreathTone = -1;

function onFirstGesture() {
  audio.ensureStarted();
}

function onMoonSettled(index, dim) {
  audio.chime(index, dim);
  status.textContent = `${index + 1} moons home. The night deepens.`;
}

// After the last breath, a click or a tap anywhere begins a fresh night:
// the ring scatters again, gently, and the sky lightens back to dusk.
function onRestartClick() {
  if (!puzzle.breathDone) return;
  puzzle.scatter();
  status.textContent = 'A new night. Drag the ring, slowly.';
}
canvas.addEventListener('pointerdown', onRestartClick);

function setStatusForPhase() {
  if (!puzzle.breathing) return;
  if (puzzle.breathDone) {
    status.textContent = 'Good night. Click anywhere to begin a new night, or press R.';
  } else {
    status.textContent = puzzle.breathingIn ? 'Breathe in.' : 'Breathe out.';
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last ?? now)) / 1000);
  frame.last = now;
  input.update(dt);
  puzzle.update(dt);
  audio.setDim(puzzle.dim);
  // One soft tone per breath of the closing cue, in step with the circle.
  if (puzzle.breathing && !puzzle.breathDone && puzzle.breathIndex !== lastBreathTone) {
    lastBreathTone = puzzle.breathIndex;
    audio.breathTone(puzzle.breathingIn, puzzle.dim);
  }
  setStatusForPhase();
  renderer.draw(puzzle, now / 1000);
  requestAnimationFrame(frame);
}

function start() {
  renderer.resize();
  window.addEventListener('resize', renderer.resize);
  // A small debug handle for live-play checks: the session's own state.
  window.__lullock = { puzzle };
  const shot = applyShot(puzzle, audio);
  if (!shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}

start();
