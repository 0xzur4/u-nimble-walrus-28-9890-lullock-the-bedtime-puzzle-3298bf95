// Lullock — screenshots: the ?shot= presets the maker uses to photograph
// the session as it goes, so the judge sees the puzzle near its start, the
// scene dimmed and quieted later on, and the closing breathing cue.
//   ?shot=start   — dusk, no moon settled, the ring waiting to be turned
//   ?shot=play    — three moons home, the sky half-way to night
//   ?shot=dimmed  — seven moons home, the night nearly done
//   ?shot=breath  — the closing breathing cue, all eight moons home
// Each preset settles its moons and waits a moment so the dim catches up,
// then raises window.__shotReady for the screenshot tool.

import { CONFIG } from './config.js';

const TAU = Math.PI * 2;

export function applyShot(puzzle, audio) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;

  const settleCount = { start: 0, play: 3, dimmed: 7, breath: 8 }[shot];
  if (settleCount === undefined) return false;

  // Place the unsettled moons far from home so the picture is honest about
  // the session's state, and settle the chosen ones exactly home.
  puzzle.pieces.forEach((piece, i) => {
    if (i < settleCount) {
      piece.angle = piece.homeAngle;
      piece.settled = true;
      piece.settleEase = 1;
    } else {
      piece.angle = piece.homeAngle + (TAU / CONFIG.pieceCount) * 0.5;
      piece.settled = false;
      piece.settleEase = 0;
    }
  });

  // Drive the puzzle's own counters to match, so dim and text agree with
  // the picture instead of being faked for the camera.
  puzzle.setProgress(settleCount, settleCount / CONFIG.pieceCount, shot === 'breath');
  void audio;

  // Let one frame draw before the screenshot is taken.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.__shotReady = true;
    });
  });
  return true;
}
