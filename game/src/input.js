// Lullock — input: drag the ring to turn it, or nudge it with the arrow
// keys. Dragging follows the pointer around the ring's centre, so the ring
// turns exactly as far as the hand moves — never faster, never further.
// A click without dragging does nothing: there is nothing to tap at speed.

import { CONFIG } from './config.js';

export function createInput(canvas, puzzle, onFirstGesture) {
  let dragging = false;
  let lastAngle = 0;
  let moved = false;
  const keys = new Set();

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - (rect.height / 2 + 36 * (rect.height / CONFIG.designHeight));
    return Math.atan2(y, x);
  }

  function onPointerDown(event) {
    dragging = true;
    moved = false;
    lastAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
    onFirstGesture();
  }

  function onPointerMove(event) {
    if (!dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    if (Math.abs(delta) > 0.001) moved = true;
    // The ring turns at a gentle pace even if the hand hurries: fast drags
    // are clamped so the puzzle can never whirl.
    const maxStep = CONFIG.maxAngularSpeed * 0.05;
    delta = Math.max(-maxStep, Math.min(maxStep, delta));
    puzzle.turn(delta);
    lastAngle = angle;
  }

  function onPointerUp() {
    dragging = false;
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      keys.add(event.key);
      onFirstGesture();
    }
    if (event.key === 'r' || event.key === 'R') {
      puzzle.scatter();
    }
  }

  function onKeyUp(event) {
    keys.delete(event.key);
  }

  // Arrow keys turn the ring a little each frame while held.
  function update(dt) {
    if (keys.has('ArrowLeft')) puzzle.turn(-CONFIG.keySpeed * dt);
    if (keys.has('ArrowRight')) puzzle.turn(CONFIG.keySpeed * dt);
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return { update, get dragging() { return dragging; }, get moved() { return moved; } };
}
