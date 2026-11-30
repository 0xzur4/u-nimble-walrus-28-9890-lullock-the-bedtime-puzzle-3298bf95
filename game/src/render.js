// Lullock — rendering: a dusk sky that deepens into night, a ring of moon
// discs, and the closing breathing circle. Everything is drawn in code on
// one canvas; there are no images, and the palette stays low-contrast so it
// stays readable as it darkens.

import { CONFIG, PALETTE } from './config.js';

const TAU = Math.PI * 2;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixColor(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `rgb(${Math.round(lerp(ca[0], cb[0], t))}, ${Math.round(lerp(ca[1], cb[1], t))}, ${Math.round(lerp(ca[2], cb[2], t))})`;
}

// Stars placed once, by a seeded shuffle, so the night sky is the same
// every session and never twinkles or moves.
function makeStars(count) {
  let seed = 20261130;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: next(),
      y: next() * 0.62,
      r: 0.5 + next() * 1.3,
      a: 0.3 + next() * 0.7,
    });
  }
  return stars;
}

const STARS = makeStars(110);

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const scale = Math.min(window.innerWidth / CONFIG.designWidth, window.innerHeight / CONFIG.designHeight);
    canvas.width = Math.round(CONFIG.designWidth * scale * window.devicePixelRatio);
    canvas.height = Math.round(CONFIG.designHeight * scale * window.devicePixelRatio);
    canvas.style.width = `${Math.round(CONFIG.designWidth * scale)}px`;
    canvas.style.height = `${Math.round(CONFIG.designHeight * scale)}px`;
  }

  // One moon disc: a pale disc with the dark part of its phase laid over it,
  // so a crescent reads as a crescent and a full moon as a full moon.
  function drawMoon(x, y, radius, lit, settled, dim, time) {
    const glow = settled ? 0.55 + 0.15 * Math.sin(time * 0.8) : 0.18;
    ctx.save();
    ctx.shadowColor = `rgba(232, 222, 190, ${glow})`;
    ctx.shadowBlur = settled ? 26 : 10;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fillStyle = '#e8debe';
    ctx.fill();
    ctx.restore();

    // The unlit part: a dark disc slid across the lit one by the phase.
    if (lit < 0.98) {
      const offset = (1 - lit) * radius * 1.9;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU);
      ctx.clip();
      ctx.beginPath();
      ctx.arc(x + offset, y - offset * 0.15, radius * 1.02, 0, TAU);
      ctx.fillStyle = 'rgba(24, 26, 52, 0.92)';
      ctx.fill();
      ctx.restore();
    }

    // A settled moon wears a thin gold ring, so the player can see at a
    // glance which moons are home without any number or score.
    if (settled) {
      ctx.beginPath();
      ctx.arc(x, y, radius + 5, 0, TAU);
      ctx.strokeStyle = `rgba(214, 186, 120, ${0.75 - dim * 0.25})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawSky(w, h, dim) {
    const top = mixColor(PALETTE.dusk.skyTop, PALETTE.night.skyTop, dim);
    const bottom = mixColor(PALETTE.dusk.skyBottom, PALETTE.night.skyBottom, dim);
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, top);
    grad.addColorStop(0.72, bottom);
    grad.addColorStop(1, mixColor(PALETTE.dusk.horizon, PALETTE.night.horizon, dim));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const starAlpha = lerp(PALETTE.dusk.starAlpha, PALETTE.night.starAlpha, dim);
    for (const star of STARS) {
      ctx.beginPath();
      ctx.arc(star.x * w, star.y * h, star.r, 0, TAU);
      ctx.fillStyle = `rgba(235, 232, 250, ${star.a * starAlpha})`;
      ctx.fill();
    }
  }

  function drawRing(cx, cy, radius, dim, time) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.strokeStyle = mixColor(PALETTE.dusk.ring, PALETTE.night.ring, dim);
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.8;
    ctx.stroke();
    ctx.globalAlpha = 1;
    // Twelve small ticks around the ring, one for each hour of the night.
    for (let i = 0; i < 12; i += 1) {
      const a = (i * TAU) / 12;
      const x1 = cx + Math.cos(a) * (radius - 12);
      const y1 = cy + Math.sin(a) * (radius - 12);
      const x2 = cx + Math.cos(a) * (radius + 12);
      const y2 = cy + Math.sin(a) * (radius + 12);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = `rgba(200, 190, 220, ${0.28 - dim * 0.1})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    void time;
  }

  // The home markers: faint crescents at each disc's home angle, so the
  // player can see where each moon belongs without being told.
  function drawHomeMarkers(cx, cy, radius, puzzle, dim) {
    for (const piece of puzzle.pieces) {
      const x = cx + Math.cos(piece.homeAngle) * radius;
      const y = cy + Math.sin(piece.homeAngle) * radius;
      ctx.beginPath();
      ctx.arc(x, y, 34, 0, TAU);
      ctx.strokeStyle = piece.settled
        ? `rgba(214, 186, 120, ${0.5 - dim * 0.15})`
        : `rgba(220, 210, 235, ${0.22 - dim * 0.06})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function drawText(w, puzzle, dim) {
    const textColor = mixColor(PALETTE.dusk.text, PALETTE.night.text, dim);
    const softColor = mixColor(PALETTE.dusk.textSoft, PALETTE.night.textSoft, dim);
    ctx.textAlign = 'center';
    ctx.fillStyle = textColor;
    ctx.font = '300 44px Georgia, "Times New Roman", serif';
    ctx.fillText('Lullock', w / 2, 78);
    ctx.fillStyle = softColor;
    ctx.font = 'italic 19px Georgia, "Times New Roman", serif';
    if (puzzle.breathing) {
      ctx.fillText('the moons are home — breathe with the circle', w / 2, 112);
    } else if (puzzle.settledCount === 0) {
      ctx.fillText('drag the ring, slowly — settle each moon into its ring of light', w / 2, 112);
    } else {
      ctx.fillText('slowly now — the night is deepening', w / 2, 112);
    }
  }

  // Eight small dots under the ring: one lit per settled moon. A quiet
  // picture of progress, not a score.
  function drawDots(w, h, puzzle, dim) {
    const count = CONFIG.pieceCount;
    const spacing = 26;
    const startX = w / 2 - ((count - 1) * spacing) / 2;
    for (let i = 0; i < count; i += 1) {
      ctx.beginPath();
      ctx.arc(startX + i * spacing, h - 42, 5, 0, TAU);
      ctx.fillStyle = i < puzzle.settledCount
        ? `rgba(214, 186, 120, ${0.9 - dim * 0.2})`
        : `rgba(220, 210, 235, ${0.3 - dim * 0.1})`;
      ctx.fill();
    }
  }

  function drawBreathing(w, h, puzzle, dim, time) {
    const cx = w / 2;
    const cy = h / 2 + 30;
    const p = puzzle.breathProgress();
    // The circle grows on the in-breath and shrinks on the out-breath.
    const eased = puzzle.breathingIn ? p * p * (3 - 2 * p) : 1 - p * p * (3 - 2 * p);
    const radius = 70 + eased * 110;
    const alpha = 0.5 + 0.3 * Math.sin(time * 0.5);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.fillStyle = `rgba(190, 180, 220, ${0.10 + 0.06 * eased})`;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.strokeStyle = `rgba(226, 214, 180, ${alpha})`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 70, 0, TAU);
    ctx.strokeStyle = 'rgba(226, 214, 180, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = mixColor(PALETTE.dusk.text, PALETTE.night.text, dim);
    ctx.font = '300 34px Georgia, "Times New Roman", serif';
    if (puzzle.breathDone) {
      ctx.fillText('good night', cx, cy - radius - 34);
      ctx.font = 'italic 19px Georgia, "Times New Roman", serif';
      ctx.fillStyle = mixColor(PALETTE.dusk.textSoft, PALETTE.night.textSoft, dim);
      ctx.fillText('sleep well — the moons will keep watch', cx, cy + radius + 46);
    } else {
      ctx.fillText(puzzle.breathingIn ? 'breathe in' : 'breathe out', cx, cy - radius - 34);
      ctx.font = 'italic 19px Georgia, "Times New Roman", serif';
      ctx.fillStyle = mixColor(PALETTE.dusk.textSoft, PALETTE.night.textSoft, dim);
      ctx.fillText(`breath ${Math.min(puzzle.breathIndex + 1, CONFIG.breathsTotal)} of ${CONFIG.breathsTotal}`, cx, cy + radius + 46);
    }
  }

  function draw(puzzle, time) {
    const w = CONFIG.designWidth;
    const h = CONFIG.designHeight;
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    const dim = puzzle.dim;
    drawSky(w, h, dim);
    drawText(w, puzzle, dim);
    if (puzzle.breathing) {
      drawBreathing(w, h, puzzle, dim, time);
    } else {
      const cx = w / 2;
      const cy = h / 2 + 36;
      const radius = 218;
      drawRing(cx, cy, radius, dim, time);
      drawHomeMarkers(cx, cy, radius, puzzle, dim);
      for (const piece of puzzle.pieces) {
        const x = cx + Math.cos(piece.angle) * radius;
        const y = cy + Math.sin(piece.angle) * radius;
        drawMoon(x, y, 30, piece.lit, piece.settled, dim, time);
      }
      // The sleeping crescent at the centre of the ring.
      drawMoon(cx, cy, 52, 0.22, false, dim, time);
      drawDots(w, h, puzzle, dim);
    }
    // A soft vignette over everything, deepening with the night.
    const vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, h * 0.85);
    vig.addColorStop(0, 'rgba(5, 6, 18, 0)');
    vig.addColorStop(1, `rgba(5, 6, 18, ${0.25 + dim * 0.3})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  return { resize, draw };
}
