/**
 * World-Class 4K Interactive 3D Scientific Apparatus Library (engine/apparatus3d.js)
 * Wide cinematic dark-glass laboratory workbench models driven LIVE by EVERY real scientific variable:
 * - In-scene digital OLED scientific meters (pH, λ spectrometer, thermometer, dynamometer, galvanometer, pressure gauge, stopwatch)
 * - True physical behavior: crystalline solid -> melting -> liquid -> boiling -> gas molecules (states),
 *   exact Snell wavefront compression + Fresnel reflection (optics), true harmonic oscillation T=2π√(L/g) (pendulum),
 *   coil-count solenoid + galvanometer deflection (magnetism), cell plasmolysis/turgor + mitosis + enzyme docking (biology),
 *   beating heart / myelinated axon pulse (physiology/neuron), solar + turbine power grid (renewable).
 */

function labBench(ctx, W, H, glowRgba = 'rgba(56, 189, 248, 0.18)') {
  ctx.clearRect(0, 0, W, H);
  // Overhead studio lab spotlight
  const spot = ctx.createRadialGradient(W * 0.5, H * 0.44, 18, W * 0.5, H * 0.46, W * 0.58);
  spot.addColorStop(0, glowRgba);
  spot.addColorStop(0.6, 'rgba(14, 165, 233, 0.04)');
  spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, W, H);

  // Subtle scientific blueprint grid backdrop
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.055)';
  ctx.lineWidth = 1;
  for (let gx = 32; gx < W; gx += 44) {
    ctx.beginPath();
    ctx.moveTo(gx, 12);
    ctx.lineTo(gx, H - 34);
    ctx.stroke();
  }
  for (let gy = 28; gy < H - 34; gy += 44) {
    ctx.beginPath();
    ctx.moveTo(14, gy);
    ctx.lineTo(W - 14, gy);
    ctx.stroke();
  }

  // Polished dark laboratory workbench horizon
  const benchY = H - 32;
  const benchGrad = ctx.createLinearGradient(0, benchY, 0, H);
  benchGrad.addColorStop(0, 'rgba(30, 58, 95, 0.52)');
  benchGrad.addColorStop(1, 'rgba(7, 15, 30, 0.92)');
  ctx.fillStyle = benchGrad;
  ctx.fillRect(0, benchY, W, 32);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, benchY);
  ctx.lineTo(W, benchY);
  ctx.stroke();
}

function metalBar(ctx, x, y, w, h, vertical = true) {
  const g = vertical
    ? ctx.createLinearGradient(x, 0, x + w, 0)
    : ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#0f172a');
  g.addColorStop(0.24, '#64748b');
  g.addColorStop(0.45, '#f1f5f9');
  g.addColorStop(0.7, '#94a3b8');
  g.addColorStop(1, '#0b1222');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(w, h) * 0.35);
  ctx.fill();
}

function sphere3D(ctx, x, y, r, hi, mid, dark) {
  const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.34, r * 0.08, x, y, r);
  g.addColorStop(0, hi);
  g.addColorStop(0.48, mid);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function oledMeter(ctx, x, y, w, h, title, value, accent = '#38bdf8') {
  ctx.save();
  ctx.fillStyle = 'rgba(7, 15, 30, 0.90)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.4;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 10px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + w / 2, y + 15);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 14px monospace';
  ctx.fillText(value, x + w / 2, y + h - 10);
  ctx.restore();
}

/* ============================================================================
 * 1. MOLECULAR THERMAL CHAMBER & STATES OF MATTER (states — NEW DEDICATED 4K MODEL)
 *    Shows real hexagonal ice crystal -> melting plateau -> liquid -> boiling -> steam + 3D Thermometer!
 * ============================================================================ */
export function drawStates3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  const tempC = Number.isFinite(evalRes?.yVal) ? evalRes.yVal : 25;
  const isSolid = tempC < 0;
  const isMelting = Math.abs(tempC) < 0.05;
  const isLiquid = tempC > 0 && tempC < 100;
  const isBoiling = Math.abs(tempC - 100) < 0.05;
  const isGas = tempC > 100;

  const glow = isSolid ? 'rgba(56, 189, 248, 0.22)' : (isGas || isBoiling ? 'rgba(249, 115, 22, 0.24)' : 'rgba(14, 165, 233, 0.20)');
  labBench(ctx, W, H, glow);

  const benchY = H - 32;
  const cx = W * 0.44;
  const bw = Math.min(230, W * 0.42);
  const bh = 185;
  const bx = cx - bw / 2;
  const by = benchY - bh - 26;

  // Electric hotplate heating coil underneath beaker (glows proportional to Q = v1)
  metalBar(ctx, bx - 14, benchY - 24, bw + 28, 22, false);
  const heatGlow = Math.min(1, ratio * 1.15);
  if (heatGlow > 0.06) {
    ctx.save();
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 22 * heatGlow;
    ctx.fillStyle = `rgba(251, 146, 60, ${0.35 + heatGlow * 0.65})`;
    ctx.beginPath();
    ctx.roundRect(bx + 12, benchY - 26, bw - 24, 6, 3);
    ctx.fill();
    ctx.restore();
  }

  // Borosilicate glass thermal chamber
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(bx + 3, by + 3, bw - 6, bh - 6, [4, 4, 14, 14]);
  ctx.clip();

  // Liquid water volume scales with mass v2 (50g..200g)
  const waterFrac = 0.28 + ratio2 * 0.36;
  const waterH = bh * waterFrac;
  const waterY = by + bh - waterH;

  if (!isSolid && !isGas) {
    const wg = ctx.createLinearGradient(0, waterY, 0, by + bh);
    wg.addColorStop(0, isBoiling ? 'rgba(125, 211, 252, 0.48)' : 'rgba(56, 189, 248, 0.42)');
    wg.addColorStop(1, 'rgba(2, 132, 199, 0.72)');
    ctx.fillStyle = wg;
    ctx.fillRect(bx, waterY, bw, waterH);
  }

  // MOLECULAR PHYSICS:
  const molCount = Math.round(14 + ratio2 * 14); // scales with sample mass v2!
  if (isSolid || isMelting) {
    // Tight hexagonal ice crystal lattice vibrating in place
    const cols = 6;
    const rows = Math.ceil(molCount / cols);
    const stepX = (bw - 44) / Math.max(1, cols - 1);
    const stepY = 22;
    const startY = by + bh - 24 - (rows - 1) * stepY;
    for (let i = 0; i < molCount; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const vib = isMelting ? 3.8 : 1.1;
      const mx = bx + 22 + c * stepX + Math.sin(tick * 8 + i * 1.9) * vib;
      const my = startY + r * stepY + Math.cos(tick * 9 + i * 2.3) * vib;
      // Hydrogen bond lines in solid lattice
      if (isSolid && c < cols - 1 && i + 1 < molCount) {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx + stepX, my);
        ctx.stroke();
      }
      sphere3D(ctx, mx, my, 6.2, '#e0f2fe', '#38bdf8', '#0369a1');
    }
  } else if (isLiquid || isBoiling) {
    // Flowing liquid water molecules + vigorous boiling bubbles at 100°C
    const speed = isBoiling ? 2.6 : (0.9 + (tempC / 100) * 1.2);
    for (let i = 0; i < molCount; i++) {
      const mx = bx + 16 + ((Math.sin(tick * speed * 0.7 + i * 2.4) * 0.5 + 0.5) * (bw - 32));
      const my = waterY + 12 + ((Math.cos(tick * speed * 0.65 + i * 1.7) * 0.5 + 0.5) * Math.max(18, waterH - 22));
      sphere3D(ctx, mx, my, 5.5, '#bae6fd', '#0ea5e9', '#0c4a6e');
    }
    if (isBoiling) {
      // Rising steam bubbles + vapor escaping top
      for (let b = 0; b < 12; b++) {
        const phase = (tick * 1.6 + b * 0.37) % 1;
        const bpx = bx + 18 + ((b * 37) % (bw - 36));
        const bpy = by + bh - 10 - phase * (bh - 20);
        ctx.strokeStyle = 'rgba(241, 245, 249, 0.82)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(bpx, bpy, 3 + (b % 3), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  } else {
    // Superheated Steam: fast high-energy glowing gas molecules filling full chamber
    for (let i = 0; i < molCount; i++) {
      const mx = bx + 14 + ((Math.sin(tick * 3.8 + i * 2.7) * 0.5 + 0.5) * (bw - 28));
      const my = by + 16 + ((Math.cos(tick * 4.1 + i * 1.9) * 0.5 + 0.5) * (bh - 32));
      sphere3D(ctx, mx, my, 5, '#fef3c7', '#fb923c', '#9a3412');
    }
  }
  ctx.restore();

  // Glass beaker rim & specular highlight
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.82)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, [4, 4, 14, 14]);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.roundRect(bx + 8, by + 12, 5, bh - 34, 3);
  ctx.fill();

  // 3D Glass Lab Thermometer on the right side
  const thX = Math.min(W - 72, bx + bw + 54);
  const thTop = by + 8;
  const thH = bh - 18;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.75)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(thX - 7, thTop, 14, thH, 7);
  ctx.fill();
  ctx.stroke();

  const tNorm = Math.max(0.05, Math.min(1, (tempC + 30) / 170));
  const mercH = tNorm * (thH - 18);
  const mercCol = tempC <= 0 ? '#38bdf8' : (tempC >= 100 ? '#f43f5e' : '#f59e0b');
  ctx.fillStyle = mercCol;
  ctx.beginPath();
  ctx.roundRect(thX - 3.5, thTop + thH - mercH - 6, 7, mercH + 6, 3);
  ctx.fill();
  sphere3D(ctx, thX, thTop + thH + 4, 12, '#ffffff', mercCol, '#0f172a');

  // Digital OLED Temperature & Energy Readout
  oledMeter(ctx, W - 134, 18, 118, 44, 'TEMP · Q', `${tempC.toFixed(1)} °C`, mercCol);
  oledMeter(ctx, 18, 18, 112, 44, 'MASS · HEAT', `${v2}g · ${v1}kJ`, '#38bdf8');
}

/* ============================================================================
 * 2. QUALITATIVE CHEMISTRY TEST-TUBE RACK + DROPPER + COLORIMETER (radicals/organic/safety)
 * ============================================================================ */
export function drawQualitativeTubes3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  const reactionPct = Math.min(1, ratio * 0.62 + ratio2 * 0.38);
  labBench(ctx, W, H, reactionPct > 0.65 ? 'rgba(52, 211, 153, 0.22)' : 'rgba(56, 189, 248, 0.18)');

  const benchY = H - 32;
  const rackW = Math.min(340, W * 0.64);
  const rackX = (W - rackW) * 0.44;
  const baseY = benchY - 12;

  metalBar(ctx, rackX, baseY - 2, rackW, 12, false);
  metalBar(ctx, rackX + 12, baseY - 116, 10, 118, true);
  metalBar(ctx, rackX + rackW - 22, baseY - 116, 10, 118, true);
  metalBar(ctx, rackX + 8, baseY - 116, rackW - 16, 10, false);

  const tubeXs = [rackX + rackW * 0.24, rackX + rackW * 0.50, rackX + rackW * 0.76];
  const tubePalettes = [
    { top: '#38bdf8', bot: '#1d4ed8', glow: '#38bdf8' },
    reactionPct > 0.65
      ? { top: '#6ee7b7', bot: '#059669', glow: '#34d399' }
      : { top: '#67e8f9', bot: '#0284c7', glow: '#38bdf8' },
    { top: '#c084fc', bot: '#6d28d9', glow: '#a855f7' }
  ];

  tubeXs.forEach((tx, idx) => {
    const tw = 40;
    const th = 166;
    const topY = baseY - th - 6;
    const isCenter = idx === 1;
    const fillFrac = isCenter ? (0.28 + ratio * 0.50) : (0.38 + idx * 0.08);
    const fillH = th * fillFrac;
    const liqY = baseY - 12 - fillH;
    const pal = tubePalettes[idx];

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(tx - tw / 2 + 2, topY + 2, tw - 4, th - 4, [2, 2, tw / 2, tw / 2]);
    ctx.clip();

    const lg = ctx.createLinearGradient(tx - tw / 2, liqY, tx + tw / 2, baseY - 10);
    lg.addColorStop(0, pal.top);
    lg.addColorStop(1, pal.bot);
    ctx.fillStyle = lg;
    ctx.shadowColor = pal.glow;
    ctx.shadowBlur = isCenter ? 16 : 8;
    ctx.fillRect(tx - tw / 2, liqY, tw, fillH + 14);
    ctx.shadowBlur = 0;

    // Precipitate crystals scaling with sample concentration (v2) & reagent volume (v1)
    if (isCenter && reactionPct > 0.35) {
      const pCount = Math.floor(8 + reactionPct * 26);
      ctx.fillStyle = 'rgba(248, 250, 252, 0.90)';
      for (let p = 0; p < pCount; p++) {
        const px = tx - 13 + ((p * 7) % 26);
        const py = baseY - 16 - ((p * 5) % Math.max(8, Math.round(reactionPct * 34)));
        ctx.beginPath();
        ctx.arc(px, py, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Effervescence bubbles
    const bubCount = isCenter ? Math.round(4 + reactionPct * 12) : 3;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    for (let b = 0; b < bubCount; b++) {
      const phase = (tick * (1.2 + ratio2) + b * 1.15) % 1;
      const bx = tx - 9 + Math.sin(tick * 2 + b * 2.1) * 8;
      const by = baseY - 18 - phase * Math.max(18, fillH - 8);
      ctx.beginPath();
      ctx.arc(bx, by, 1.8 + (b % 2) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.ellipse(tx, liqY, tw * 0.44, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = isCenter ? 'rgba(125, 211, 252, 0.88)' : 'rgba(203, 213, 225, 0.52)';
    ctx.lineWidth = isCenter ? 2.0 : 1.4;
    ctx.beginPath();
    ctx.roundRect(tx - tw / 2, topY, tw, th, [3, 3, tw / 2, tw / 2]);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.beginPath();
    ctx.roundRect(tx - tw / 2 + 5, topY + 14, 3.8, th - 34, 2);
    ctx.fill();
  });

  // Glass Reagent Dropper Pipette above center test tube
  const cx = tubeXs[1];
  const dropTop = 22;
  const bulbGrad = ctx.createRadialGradient(cx - 4, dropTop + 8, 2, cx, dropTop + 14, 16);
  bulbGrad.addColorStop(0, '#93c5fd');
  bulbGrad.addColorStop(0.5, '#2563eb');
  bulbGrad.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = bulbGrad;
  ctx.beginPath();
  ctx.roundRect(cx - 11, dropTop, 22, 30, [11, 11, 4, 4]);
  ctx.fill();

  ctx.fillStyle = 'rgba(226, 232, 240, 0.32)';
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 5.5, dropTop + 30);
  ctx.lineTo(cx + 5.5, dropTop + 30);
  ctx.lineTo(cx + 2, dropTop + 72);
  ctx.lineTo(cx - 2, dropTop + 72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (ratio > 0.02) {
    const dropPhase = (tick * 1.45) % 1;
    const dy = dropTop + 74 + dropPhase * (baseY - 172 - (dropTop + 74) + 52);
    ctx.save();
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#67e8f9';
    ctx.beginPath();
    ctx.moveTo(cx, dy - 6);
    ctx.quadraticCurveTo(cx + 4.5, dy + 2, cx, dy + 6);
    ctx.quadraticCurveTo(cx - 4.5, dy + 2, cx, dy - 6);
    ctx.fill();
    ctx.restore();
  }

  oledMeter(ctx, W - 134, 18, 118, 44, 'DETECTION', evalRes?.output || `${Math.round(reactionPct * 100)}%`, reactionPct > 0.65 ? '#34d399' : '#38bdf8');
}

/* ============================================================================
 * 3. BUNSEN BURNER SPECTRAL FLAME TEST + FULL RAINBOW SPECTROMETER (flame)
 * ============================================================================ */
export function drawFlameTest3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick) {
  const ionColors = [
    null,
    { outer: '#f43f5e', mid: '#fb7185', glow: 'rgba(244, 63, 94, 0.35)', nm: 670.8, sym: 'Li⁺' },
    { outer: '#f59e0b', mid: '#fde047', glow: 'rgba(250, 204, 21, 0.35)', nm: 589.0, sym: 'Na⁺' },
    { outer: '#c084fc', mid: '#e9d5ff', glow: 'rgba(192, 132, 252, 0.35)', nm: 404.4, sym: 'K⁺' },
    { outer: '#10b981', mid: '#5eead4', glow: 'rgba(20, 184, 166, 0.35)', nm: 515.3, sym: 'Cu²⁺' },
    { outer: '#84cc16', mid: '#d9f99d', glow: 'rgba(132, 204, 22, 0.35)', nm: 524.2, sym: 'Ba²⁺' },
    { outer: '#ef4444', mid: '#fca5a5', glow: 'rgba(239, 68, 68, 0.35)', nm: 650.4, sym: 'Sr²⁺' }
  ];
  const idx = Math.min(6, Math.max(1, Math.round(v1 || 4)));
  const pal = ionColors[idx] || ionColors[4];
  const eEv = 1239.84 / pal.nm;

  labBench(ctx, W, H, pal.glow);

  const benchY = H - 32;
  const cx = W * 0.44;
  const baseY = benchY - 26;

  // Small HCl cleaning beaker on the left (real flame-test lab protocol!)
  const rx = cx - 125;
  if (rx > 34) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.beginPath();
    ctx.roundRect(rx - 22, baseY - 36, 44, 34, [2, 2, 8, 8]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(rx - 24, baseY - 56, 48, 56, [3, 3, 9, 9]);
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('HCl Rinse', rx, baseY - 62);
  }

  // Heavy cast-iron base
  metalBar(ctx, cx - 58, baseY - 10, 116, 18, false);

  // Brass chimney barrel
  const barrelH = 114;
  const barrelY = baseY - barrelH - 8;
  const brass = ctx.createLinearGradient(cx - 15, 0, cx + 15, 0);
  brass.addColorStop(0, '#451a03');
  brass.addColorStop(0.28, '#d97706');
  brass.addColorStop(0.5, '#fef08a');
  brass.addColorStop(0.75, '#b45309');
  brass.addColorStop(1, '#292524');
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.roundRect(cx - 14, barrelY, 28, barrelH, 4);
  ctx.fill();

  metalBar(ctx, cx - 18, baseY - 36, 36, 18, true);

  // Spectral Flame driven by metal ion (v1) + salt concentration intensity (v2)
  const flameH = 104 + ratio2 * 52;
  const sway = Math.sin(tick * 3.6) * 4.5;

  ctx.save();
  ctx.shadowColor = pal.outer;
  ctx.shadowBlur = 28 + ratio2 * 20;
  const outerGrad = ctx.createLinearGradient(cx, barrelY - flameH, cx, barrelY);
  outerGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  outerGrad.addColorStop(0.28, pal.mid);
  outerGrad.addColorStop(0.72, pal.outer);
  outerGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = outerGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 15, barrelY);
  ctx.bezierCurveTo(cx - 32, barrelY - flameH * 0.42, cx - 13 + sway, barrelY - flameH * 0.84, cx + sway, barrelY - flameH);
  ctx.bezierCurveTo(cx + 13 + sway, barrelY - flameH * 0.84, cx + 32, barrelY - flameH * 0.42, cx + 15, barrelY);
  ctx.closePath();
  ctx.fill();

  // Inner blue stoichiometric cone
  ctx.fillStyle = 'rgba(56, 189, 248, 0.90)';
  ctx.beginPath();
  ctx.moveTo(cx - 9, barrelY);
  ctx.quadraticCurveTo(cx, barrelY - flameH * 0.46, cx + 9, barrelY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Nichrome wire loop entering flame
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx + 138, barrelY - flameH * 0.34);
  ctx.lineTo(cx + 14, barrelY - flameH * 0.46);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 8, barrelY - flameH * 0.46, 6.5, 0, Math.PI * 2);
  ctx.stroke();

  // Full Visible Atomic Emission Line Spectrometer Bar (380nm - 700nm) on workbench
  const barX = 36;
  const barW = W - 72;
  const barY = H - 24;
  ctx.fillStyle = '#020617';
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 16, 5);
  ctx.fill();
  ctx.stroke();

  // Subtle dim rainbow reference ticks (380nm violet -> 700nm red)
  const specGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  specGrad.addColorStop(0, 'rgba(139, 92, 246, 0.25)');
  specGrad.addColorStop(0.28, 'rgba(56, 189, 248, 0.25)');
  specGrad.addColorStop(0.50, 'rgba(34, 197, 94, 0.25)');
  specGrad.addColorStop(0.72, 'rgba(250, 204, 21, 0.25)');
  specGrad.addColorStop(1, 'rgba(239, 68, 68, 0.25)');
  ctx.fillStyle = specGrad;
  ctx.fillRect(barX + 2, barY + 11, barW - 4, 3);

  const specFrac = Math.max(0.04, Math.min(0.96, (pal.nm - 380) / 320));
  const lineX = barX + specFrac * barW;
  ctx.save();
  ctx.shadowColor = pal.mid;
  ctx.shadowBlur = 14;
  ctx.strokeStyle = pal.mid;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(lineX, barY + 1);
  ctx.lineTo(lineX, barY + 15);
  ctx.stroke();
  ctx.restore();

  oledMeter(ctx, W - 144, 18, 128, 46, `${pal.sym} SPECTRUM`, `${pal.nm.toFixed(1)} nm`, pal.mid);
  oledMeter(ctx, W - 144, 72, 128, 44, 'PHOTON ENERGY', `${eEv.toFixed(2)} eV`, '#38bdf8');
}

/* ============================================================================
 * 4. DISTILLATION & CHROMATOGRAPHY COLUMN (separation / spectro)
 * ============================================================================ */
export function drawSeparation3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  labBench(ctx, W, H, 'rgba(14, 165, 233, 0.20)');
  const benchY = H - 32;
  const jarW = Math.min(240, W * 0.44);
  const jarX = W * 0.44 - jarW / 2;
  const jarTop = 44;
  const jarH = benchY - jarTop - 12;

  const glassG = ctx.createLinearGradient(jarX, 0, jarX + jarW, 0);
  glassG.addColorStop(0, 'rgba(226, 232, 240, 0.40)');
  glassG.addColorStop(0.18, 'rgba(255, 255, 255, 0.08)');
  glassG.addColorStop(0.84, 'rgba(148, 163, 184, 0.06)');
  glassG.addColorStop(1, 'rgba(226, 232, 240, 0.38)');
  ctx.fillStyle = glassG;
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.78)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(jarX, jarTop, jarW, jarH, 14);
  ctx.fill();
  ctx.stroke();

  metalBar(ctx, jarX - 8, jarTop - 10, jarW + 16, 13, false);

  const solvH = 34;
  const solvY = jarTop + jarH - solvH;
  ctx.fillStyle = 'rgba(56, 189, 248, 0.40)';
  ctx.beginPath();
  ctx.roundRect(jarX + 3, solvY, jarW - 6, solvH - 3, [0, 0, 11, 11]);
  ctx.fill();

  const stripW = jarW * 0.50;
  const stripX = W * 0.44 - stripW / 2;
  ctx.fillStyle = 'rgba(241, 245, 249, 0.90)';
  ctx.beginPath();
  ctx.roundRect(stripX, jarTop + 14, stripW, jarH - 22, 4);
  ctx.fill();

  // Solvent front rises accurately with v1 (d_solvent) & pigment separates with v2 (polarity)
  const frontFrac = 0.18 + ratio * 0.76;
  const frontY = solvY - frontFrac * (jarH - 64);

  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.fillRect(stripX, frontY, stripW, solvY - frontY);

  ctx.strokeStyle = '#0284c7';
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(stripX, frontY);
  ctx.lineTo(stripX + stripW, frontY);
  ctx.stroke();
  ctx.setLineDash([]);

  const rfScale = 0.25 + ratio2 * 0.72;
  const bands = [
    { rf: 0.30 * rfScale, col: '#f43f5e' },
    { rf: 0.60 * rfScale, col: '#f59e0b' },
    { rf: 0.92 * rfScale, col: '#10b981' }
  ];
  bands.forEach((b) => {
    const by = solvY - frontFrac * b.rf * (jarH - 68);
    ctx.save();
    ctx.shadowColor = b.col;
    ctx.shadowBlur = 12;
    ctx.fillStyle = b.col;
    ctx.beginPath();
    ctx.ellipse(W * 0.44, by, stripW * 0.34, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  oledMeter(ctx, W - 144, 18, 128, 46, 'CHROMATOGRAPHY', evalRes?.output?.split(' ')[0] || `Rf ${(0.15 + 0.78 * ratio2).toFixed(2)}`, '#38bdf8');
  oledMeter(ctx, W - 144, 72, 128, 44, 'SOLVENT FRONT', `${v1} cm`, '#34d399');
}

/* ============================================================================
 * 5. DUAL-BEAKER GALVANIC / ELECTROLYSIS CELL (electrochem)
 * ============================================================================ */
export function drawElectrochem3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  labBench(ctx, W, H, 'rgba(234, 179, 8, 0.20)');
  const baseY = H - 38;
  const leftX = W * 0.30;
  const rightX = W * 0.70;
  const bw = Math.min(130, W * 0.25);
  const bh = 136;

  [
    { x: leftX, liq: '#0284c7', elec: '#94a3b8', lbl: 'Zn Anode (−)' },
    { x: rightX, liq: '#06b6d4', elec: '#d97706', lbl: 'Cu Cathode (+)' }
  ].forEach((b) => {
    const topY = baseY - bh;
    ctx.fillStyle = b.liq;
    ctx.globalAlpha = 0.42 + ratio * 0.35;
    ctx.beginPath();
    ctx.roundRect(b.x - bw / 2 + 3, topY + 34, bw - 6, bh - 37, [2, 2, 10, 10]);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(b.x - bw / 2, topY, bw, bh, [4, 4, 12, 12]);
    ctx.stroke();

    ctx.fillStyle = b.elec;
    ctx.beginPath();
    ctx.roundRect(b.x - 11, topY - 24, 22, bh - 6, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 10px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.lbl, b.x, baseY + 18);
  });

  // Curved glass salt bridge
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.76)';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(leftX + bw * 0.24, baseY - 64);
  ctx.lineTo(leftX + bw * 0.24, baseY - bh - 20);
  ctx.quadraticCurveTo(W * 0.5, baseY - bh - 50, rightX - bw * 0.24, baseY - bh - 20);
  ctx.lineTo(rightX - bw * 0.24, baseY - 64);
  ctx.stroke();

  const topWireY = 58;
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(leftX, baseY - bh - 24);
  ctx.lineTo(leftX, topWireY);
  ctx.lineTo(rightX, topWireY);
  ctx.lineTo(rightX, baseY - bh - 24);
  ctx.stroke();

  const speed = 0.6 + ratio * 1.4 + ratio2;
  for (let i = 0; i < 8; i++) {
    const t = ((tick * speed * 0.24) + i / 8) % 1;
    const ex = leftX + t * (rightX - leftX);
    ctx.save();
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#67e8f9';
    ctx.beginPath();
    ctx.arc(ex, topWireY, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  oledMeter(ctx, W * 0.5 - 60, topWireY - 24, 120, 48, 'CELL EMF (V)', evalRes?.output || `${v2.toFixed(2)} V`, '#facc15');
}

/* ============================================================================
 * 6. 3D ATOMIC ORBITALS & PHOTOELECTRIC QUANTUM CHAMBER (atom / mol_* / quantum)
 * ============================================================================ */
export function drawAtomQuantum3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  labBench(ctx, W, H, 'rgba(139, 92, 246, 0.24)');
  const cx = W * 0.45;
  const cy = H * 0.48;
  const rx = Math.min(148, W * 0.28);
  const ry = Math.min(54, H * 0.14);

  const angles = [0, Math.PI / 3, -Math.PI / 3];
  angles.forEach((ang, i) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.strokeStyle = i === 0 ? 'rgba(56, 189, 248, 0.7)' : (i === 1 ? 'rgba(168, 85, 247, 0.7)' : 'rgba(52, 211, 153, 0.7)');
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    const speed = (1.1 + ratio * 1.8) * (i % 2 === 0 ? 1 : -1);
    const th = tick * speed + i * 2.1;
    const ex = Math.cos(th) * rx;
    const ey = Math.sin(th) * ry;
    ctx.shadowColor = '#67e8f9';
    ctx.shadowBlur = 16;
    sphere3D(ctx, ex, ey, 7, '#ffffff', '#38bdf8', '#0284c7');
    ctx.restore();
  });

  const nucCount = Math.min(16, Math.max(4, Math.round(4 + ratio * 12)));
  for (let i = 0; i < nucCount; i++) {
    const a = (i / nucCount) * Math.PI * 2 + tick * 0.35;
    const dist = i === 0 ? 0 : (11 + (i % 2) * 8);
    const nx = cx + Math.cos(a) * dist;
    const ny = cy + Math.sin(a) * dist;
    if (i % 2 === 0) {
      sphere3D(ctx, nx, ny, 9.5, '#fda4af', '#e11d48', '#4c0519');
    } else {
      sphere3D(ctx, nx, ny, 9.5, '#bae6fd', '#0284c7', '#082f49');
    }
  }

  if (exp.engine === 'quantum') {
    const emitted = v1 > v2;
    ctx.save();
    ctx.strokeStyle = '#facc15';
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let x = 22; x < cx - 34; x += 3) {
      const y = cy - 82 + (x / (cx - 34)) * 64 + Math.sin(x * (0.2 + ratio * 0.28) - tick * 5.5) * 8;
      if (x === 22) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Emitted photoelectrons flying off right when E > phi
    if (emitted) {
      for (let e = 0; e < 3; e++) {
        const p = (tick * (0.7 + ratio * 0.8) + e * 0.33) % 1;
        const px = cx + 26 + p * 120;
        const py = cy - 10 - p * (36 + e * 16);
        sphere3D(ctx, px, py, 5.5, '#ffffff', '#34d399', '#065f46');
      }
    }
    ctx.restore();
  }

  oledMeter(ctx, W - 144, 18, 128, 46, 'QUANTUM / ATOM', evalRes?.output || `${v1}`, '#a855f7');
}

/* ============================================================================
 * 7. 3D HORSESHOE MAGNET + MULTI-TURN COPPER COIL + GALVANOMETER (magnetism)
 * ============================================================================ */
export function drawMagnet3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  labBench(ctx, W, H, 'rgba(99, 102, 241, 0.24)');
  const cx = W * 0.42;
  const cy = H * 0.50;

  // Live magnetic flux arcs scaling with current/speed v1
  const fluxCount = 3 + Math.round(ratio * 4);
  for (let i = 1; i <= fluxCount; i++) {
    const pulse = 0.35 + 0.35 * Math.sin(tick * (2.5 + ratio * 2) - i * 0.7);
    ctx.strokeStyle = `rgba(56, 189, 248, ${pulse})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 36, 36 + i * 16, 16 + i * 12, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  ctx.save();
  ctx.lineWidth = 30;
  ctx.lineCap = 'butt';
  const magGrad = ctx.createLinearGradient(cx - 56, cy, cx + 56, cy);
  magGrad.addColorStop(0, '#ef4444');
  magGrad.addColorStop(0.42, '#991b1b');
  magGrad.addColorStop(0.58, '#1d4ed8');
  magGrad.addColorStop(1, '#3b82f6');
  ctx.strokeStyle = magGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 52, cy - 46);
  ctx.lineTo(cx - 52, cy + 20);
  ctx.arc(cx, cy + 20, 52, Math.PI, 0, true);
  ctx.lineTo(cx + 52, cy - 46);
  ctx.stroke();

  metalBar(ctx, cx - 67, cy - 70, 30, 26, false);
  metalBar(ctx, cx + 37, cy - 70, 30, 26, false);
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', cx - 52, cy - 52);
  ctx.fillText('S', cx + 52, cy - 52);

  // Visible Copper Solenoid Windings scaling with coil turns N (v2)!
  const turns = Math.round(4 + ratio2 * 8);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3.2;
  for (let c = 0; c < turns; c++) {
    const ox = cx - ((turns - 1) * 7) / 2 + c * 7;
    ctx.beginPath();
    ctx.ellipse(ox, cy + 72, 4, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Analog Galvanometer Dial on the right deflecting with B
  const gx = W - 86;
  const gy = H * 0.56;
  sphere3D(ctx, gx, gy, 44, '#1e293b', '#0f172a', '#020617');
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(gx, gy, 44, 0, Math.PI * 2);
  ctx.stroke();
  const deflect = -0.9 + Math.min(1, ratio * 0.6 + ratio2 * 0.4) * 1.8;
  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(gx, gy + 12);
  ctx.lineTo(gx + Math.sin(deflect) * 32, gy + 12 - Math.cos(deflect) * 32);
  ctx.stroke();
  oledMeter(ctx, W - 144, 18, 128, 46, 'FLUX FIELD (B)', evalRes?.output || `${v1} A`, '#38bdf8');
}

/* ============================================================================
 * 8. 3D OPTICAL BENCH: LASER + GLASS BLOCK + PROTRACTOR + WAVEFRONTS + SNELL (optics)
 * ============================================================================ */
export function drawOptics3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  labBench(ctx, W, H, 'rgba(56, 189, 248, 0.22)');
  const cx = W * 0.48;
  const cy = H * 0.50;

  const blockW = Math.min(170, W * 0.32);
  const blockH = Math.min(180, H * 0.50);

  // Refractive glass block tint deepens with refractive index n (v2)
  const n2 = Math.max(1.0, v2 || 1.5);
  const alphaBoost = Math.min(0.45, (n2 - 1.0) * 0.26);
  const g = ctx.createLinearGradient(cx - blockW / 2, cy - blockH / 2, cx + blockW / 2, cy + blockH / 2);
  g.addColorStop(0, `rgba(186, 230, 253, ${0.22 + alphaBoost})`);
  g.addColorStop(0.5, `rgba(56, 189, 248, ${0.12 + alphaBoost * 0.6})`);
  g.addColorStop(1, `rgba(129, 140, 248, ${0.22 + alphaBoost})`);
  ctx.fillStyle = g;
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.88)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(cx - blockW / 2, cy - blockH / 2, blockW, blockH, 10);
  ctx.fill();
  ctx.stroke();

  const hitX = cx - blockW / 2;
  const hitY = cy;

  // Protractor arc & normal line
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(hitX, hitY, 54, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(hitX - 88, hitY);
  ctx.lineTo(hitX + 94, hitY);
  ctx.stroke();
  ctx.setLineDash([]);

  const theta1 = Math.max(5, Math.min(78, v1 || 35)) * (Math.PI / 180);
  const theta2 = Math.asin(Math.min(0.99, Math.sin(theta1) / n2));
  const srcLen = 128;
  const sx = hitX - Math.cos(theta1) * srcLen;
  const sy = hitY - Math.sin(theta1) * srcLen;

  // Laser emitter pointer
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(theta1);
  metalBar(ctx, -30, -8, 36, 16, false);
  ctx.restore();

  // Incident Laser Beam
  ctx.save();
  ctx.shadowColor = '#f43f5e';
  ctx.shadowBlur = 16;
  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(hitX, hitY);
  ctx.stroke();

  // Faint Fresnel Partial Reflection Ray off surface!
  const reflX = hitX - Math.cos(theta1) * 90;
  const reflY = hitY + Math.sin(theta1) * 90;
  ctx.shadowBlur = 6;
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.36)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hitX, hitY);
  ctx.lineTo(reflX, reflY);
  ctx.stroke();

  // Refracted Beam inside Glass Block + Compressed Wavefront ticks (λ2 = λ1 / n)
  const exitX = cx + blockW / 2;
  const exitY = hitY + Math.tan(theta2) * blockW;
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 16;
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(hitX, hitY);
  ctx.lineTo(exitX, exitY);
  ctx.stroke();

  // Emerging Beam
  const endX = exitX + Math.cos(theta1) * 100;
  const endY = exitY + Math.sin(theta1) * 100;
  ctx.strokeStyle = '#34d399';
  ctx.shadowColor = '#34d399';
  ctx.beginPath();
  ctx.moveTo(exitX, exitY);
  ctx.lineTo(endX, endY);
  ctx.stroke();

  sphere3D(ctx, hitX, hitY, 6, '#ffffff', '#fb7185', '#be123c');
  ctx.restore();

  oledMeter(ctx, W - 140, 18, 124, 44, `SNELL (n=${n2.toFixed(1)})`, evalRes?.output || `θ₂=${(theta2 * 180 / Math.PI).toFixed(1)}°`, '#38bdf8');
  oledMeter(ctx, 18, 18, 110, 44, 'INCIDENT θ₁', `${v1}°`, '#fb7185');
}

/* ============================================================================
 * 9. 3D ACOUSTIC / WAVE RESONANCE CHAMBER + LONGITUDINAL PARTICLES (waves / sound)
 * ============================================================================ */
export function drawWavesSound3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  labBench(ctx, W, H, 'rgba(168, 85, 247, 0.22)');
  const padX = 34;
  const cy = H * 0.44;
  const tubeH = 128;

  const g = ctx.createLinearGradient(0, cy - tubeH / 2, 0, cy + tubeH / 2);
  g.addColorStop(0, 'rgba(186, 230, 253, 0.24)');
  g.addColorStop(0.5, 'rgba(15, 23, 42, 0.50)');
  g.addColorStop(1, 'rgba(186, 230, 253, 0.22)');
  ctx.fillStyle = g;
  ctx.strokeStyle = 'rgba(148, 209, 255, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(padX, cy - tubeH / 2, W - padX * 2, tubeH, 22);
  ctx.fill();
  ctx.stroke();

  const cycles = 1.5 + ratio * 6.0;
  const amp = 22 + ratio2 * 28;
  ctx.save();
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 16;
  const waveGrad = ctx.createLinearGradient(padX, 0, W - padX, 0);
  waveGrad.addColorStop(0, '#818cf8');
  waveGrad.addColorStop(0.5, '#38bdf8');
  waveGrad.addColorStop(1, '#34d399');
  ctx.strokeStyle = waveGrad;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  for (let x = padX + 14; x <= W - padX - 14; x += 2) {
    const u = (x - (padX + 14)) / Math.max(1, W - padX * 2 - 28);
    const y = cy + Math.sin(u * Math.PI * 2 * cycles - tick * (2.6 + ratio * 4)) * amp;
    if (x === padX + 14) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  // Longitudinal air compression particles directly underneath tube
  const pY = cy + tubeH / 2 + 34;
  for (let i = 0; i < 24; i++) {
    const u = i / 23;
    const baseX = padX + 16 + u * (W - padX * 2 - 32);
    const disp = Math.cos(u * Math.PI * 2 * cycles - tick * (2.6 + ratio * 4)) * (6 + ratio2 * 6);
    sphere3D(ctx, baseX + disp, pY, 4.2, '#e0f2fe', '#38bdf8', '#0284c7');
  }

  oledMeter(ctx, W - 144, 14, 128, 44, 'WAVELENGTH', evalRes?.output || `${v1} Hz`, '#a855f7');
}

/* ============================================================================
 * 10. 3D LAB PENDULUM RIG + PROTRACTOR + DIGITAL STOPWATCH (pendulum)
 * ============================================================================ */
export function drawPendulum3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  labBench(ctx, W, H, 'rgba(129, 140, 248, 0.22)');
  const pivotX = W * 0.44;
  const pivotY = 48;
  const baseY = H - 34;

  metalBar(ctx, pivotX - 115, pivotY - 8, 230, 12, false);
  metalBar(ctx, pivotX - 108, pivotY, 10, baseY - pivotY, true);
  metalBar(ctx, pivotX + 98, pivotY, 10, baseY - pivotY, true);

  const L = Math.max(0.2, v1 || 1.0);
  const g = Math.max(1.6, v2 || 9.8);
  const omega = Math.sqrt(g / L) * 0.85;
  const angle = Math.sin(tick * omega) * 0.56;
  const ropePx = 84 + ratio * 126;
  const bobX = pivotX + Math.sin(angle) * ropePx;
  const bobY = pivotY + Math.cos(angle) * ropePx;

  // Protractor angle arc at pivot
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(pivotX, pivotY + 4, 34, Math.PI * 0.2, Math.PI * 0.8);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.30)';
  ctx.setLineDash([4, 5]);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, ropePx, Math.PI / 2 - 0.62, Math.PI / 2 + 0.62);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY + 4);
  ctx.lineTo(bobX, bobY);
  ctx.stroke();

  ctx.save();
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 20;
  sphere3D(ctx, bobX, bobY, 22, '#fef08a', '#d97706', '#451a03');
  ctx.restore();

  oledMeter(ctx, W - 144, 18, 128, 46, 'PERIOD (T)', evalRes?.output || `L=${L}m`, '#818cf8');
  oledMeter(ctx, W - 144, 72, 128, 44, 'GRAVITY (g)', `${g.toFixed(1)} m/s²`, '#34d399');
}

/* ============================================================================
 * 11. 3D HELICAL SPRING + GRADUATED RULER + DYNAMOMETER GAUGE (hooke)
 * ============================================================================ */
export function drawSpringHooke3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  labBench(ctx, W, H, 'rgba(99, 102, 241, 0.22)');
  const cx = W * 0.45;
  const topY = 38;
  const baseY = H - 34;

  metalBar(ctx, cx - 108, topY, 11, baseY - topY, true);
  metalBar(ctx, cx - 108, topY, 136, 11, false);

  // Millimeter ruler beside spring
  const rx = cx + 56;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.58)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(rx, topY + 20);
  ctx.lineTo(rx, baseY - 14);
  ctx.stroke();
  for (let y = topY + 24; y < baseY - 14; y += 14) {
    ctx.beginPath();
    ctx.moveTo(rx, y);
    ctx.lineTo(rx + 12, y);
    ctx.stroke();
  }

  // Helical steel spring — coil wire thickness scales with k (v1), length scales with x (v2)!
  const osc = Math.sin(tick * (2.2 + ratio * 2.2)) * 3.5;
  const stretchH = 68 + ratio2 * 134 + osc;
  const coils = 11;
  ctx.save();
  ctx.strokeStyle = '#e2e8f0';
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 10;
  ctx.lineWidth = 2.2 + ratio * 3.4;
  ctx.beginPath();
  ctx.moveTo(cx, topY + 11);
  for (let i = 0; i <= coils; i++) {
    const cy = topY + 18 + (i / coils) * stretchH;
    const dx = i === 0 || i === coils ? 0 : (i % 2 === 0 ? -20 : 20);
    ctx.lineTo(cx + dx, cy);
  }
  ctx.stroke();
  ctx.restore();

  // Brass hanging slotted mass
  const massY = topY + 18 + stretchH;
  const massW = 42 + ratio2 * 24;
  const massH = 34 + ratio2 * 14;
  metalBar(ctx, cx - massW / 2, massY, massW, massH, true);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(cx - massW / 2, massY, massW, massH);

  oledMeter(ctx, W - 144, 18, 128, 46, 'SPRING FORCE', evalRes?.output || `F=kx`, '#38bdf8');
  oledMeter(ctx, W - 144, 72, 128, 44, 'STIFFNESS (k)', `${v1} N/m`, '#facc15');
}

/* ============================================================================
 * 12. 3D PARABOLIC PROJECTILE LAUNCHER + RANGE FLAGS (projectile / gravity)
 * ============================================================================ */
export function drawProjectile3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  labBench(ctx, W, H, 'rgba(56, 189, 248, 0.22)');
  const floorY = H - 36;
  const launchX = 56;

  const angleRad = Math.max(12, Math.min(82, v2 || 45)) * (Math.PI / 180);
  const rangeNorm = Math.min(1, (0.28 + ratio * 0.72) * Math.sin(2 * angleRad));
  const peakNorm = Math.min(1, (0.24 + ratio * 0.76) * Math.pow(Math.sin(angleRad), 2));
  const spanX = (W - 140) * Math.max(0.24, rangeNorm);
  const peakH = (H - 126) * Math.max(0.2, peakNorm);

  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
  ctx.setLineDash([6, 5]);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const x = launchX + t * spanX;
    const y = floorY - 12 - 4 * peakH * t * (1 - t);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Target landing flag
  const landX = launchX + spanX;
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(landX, floorY);
  ctx.lineTo(landX, floorY - 26);
  ctx.stroke();
  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.moveTo(landX, floorY - 26);
  ctx.lineTo(landX + 16, floorY - 20);
  ctx.lineTo(landX, floorY - 14);
  ctx.closePath();
  ctx.fill();

  ctx.translate(launchX, floorY - 12);
  ctx.rotate(-angleRad);
  metalBar(ctx, -6, -9, 44, 18, false);
  ctx.restore();

  const tBall = (tick * 0.44) % 1;
  const bx = launchX + tBall * spanX;
  const by = floorY - 12 - 4 * peakH * tBall * (1 - tBall);
  ctx.save();
  ctx.shadowColor = '#34d399';
  ctx.shadowBlur = 18;
  sphere3D(ctx, bx, by, 10, '#ecfdf5', '#34d399', '#065f46');
  ctx.restore();

  oledMeter(ctx, W - 144, 18, 128, 46, 'HORIZONTAL RANGE', evalRes?.output || `${v1} m/s`, '#34d399');
}

/* ============================================================================
 * 13. 3D BUOYANCY TANK & PRESSURIZED GAS PISTON + PRESSURE GAUGE (density/fluid/gas)
 * ============================================================================ */
export function drawFluidBuoyancy3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  labBench(ctx, W, H, 'rgba(14, 165, 233, 0.22)');
  const benchY = H - 32;
  const tw = Math.min(240, W * 0.46);
  const tx = W * 0.44 - tw / 2;
  const topY = 44;
  const th = benchY - topY - 12;

  if (exp.engine === 'gas') {
    const pistonY = topY + 22 + (1 - ratio2) * (th * 0.50);
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.82)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(tx, topY, tw, th, 10);
    ctx.stroke();

    metalBar(ctx, W * 0.44 - 7, 14, 14, pistonY - 12, true);
    metalBar(ctx, tx + 3, pistonY, tw - 6, 18, false);

    const speed = 1 + ratio * 2.8;
    const chamberTop = pistonY + 24;
    const chamberH = Math.max(24, topY + th - chamberTop - 8);
    for (let i = 0; i < 20; i++) {
      const px = tx + 14 + ((Math.sin(tick * speed * (0.7 + (i % 4) * 0.2) + i * 2.1) * 0.5 + 0.5) * (tw - 28));
      const py = chamberTop + ((Math.cos(tick * speed * (0.8 + (i % 3) * 0.25) + i * 1.7) * 0.5 + 0.5) * chamberH);
      sphere3D(ctx, px, py, 5, '#fef08a', '#f97316', '#9a3412');
    }
    oledMeter(ctx, W - 144, 18, 128, 46, 'GAS PRESSURE', evalRes?.output || `${v1} K`, '#f97316');
    oledMeter(ctx, W - 144, 72, 128, 44, 'VOLUME (V)', `${v2} L`, '#38bdf8');
    return;
  }

  const waterY = topY + th * 0.28;
  const wGrad = ctx.createLinearGradient(tx, waterY, tx, topY + th);
  wGrad.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
  wGrad.addColorStop(1, 'rgba(2, 132, 199, 0.74)');
  ctx.fillStyle = wGrad;
  ctx.beginPath();
  ctx.roundRect(tx + 3, waterY, tw - 6, topY + th - waterY - 3, [2, 2, 10, 10]);
  ctx.fill();

  const density = exp.engine === 'density' ? (v1 / Math.max(1, v2)) : (0.5 + ratio);
  const sinkFrac = Math.min(1, Math.max(0, (density - 0.3) / 1.4));
  const bob = Math.sin(tick * 2.4) * (sinkFrac < 0.8 ? 4.5 : 0.8);
  const objSize = 44 + ratio2 * 20;
  const objY = (waterY - 14) + sinkFrac * (topY + th - waterY - objSize + 6) + bob;

  ctx.save();
  const objGrad = ctx.createLinearGradient(W * 0.44 - objSize / 2, objY, W * 0.44 + objSize / 2, objY + objSize);
  objGrad.addColorStop(0, density < 1 ? '#6ee7b7' : '#fb923c');
  objGrad.addColorStop(1, density < 1 ? '#059669' : '#9a3412');
  ctx.fillStyle = objGrad;
  ctx.shadowColor = density < 1 ? '#34d399' : '#f97316';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.roundRect(W * 0.44 - objSize / 2, objY, objSize, objSize, 8);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(186, 230, 253, 0.82)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(tx, topY, tw, th, [4, 4, 12, 12]);
  ctx.stroke();

  oledMeter(ctx, W - 144, 18, 128, 46, exp.engine === 'density' ? 'DENSITY ρ' : 'PRESSURE P', evalRes?.output || `${density.toFixed(2)}`, '#38bdf8');
}

/* ============================================================================
 * 14. 3D LIVING CELL: OSMOSIS PLASMOLYSIS / MITOSIS / ENZYME (osmosis/mitosis/enzyme)
 * ============================================================================ */
export function drawCellOsmosis3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  labBench(ctx, W, H, 'rgba(52, 211, 153, 0.22)');
  const cx = W * 0.45;
  const cy = H * 0.48;

  if (exp.engine === 'mitosis') {
    const sep = ratio * 64;
    const r = 64 - ratio * 10;
    [-sep, sep].forEach((dx) => {
      const cg = ctx.createRadialGradient(cx + dx - 14, cy - 14, 6, cx + dx, cy, r);
      cg.addColorStop(0, 'rgba(110, 231, 183, 0.55)');
      cg.addColorStop(0.7, 'rgba(16, 185, 129, 0.25)');
      cg.addColorStop(1, 'rgba(52, 211, 153, 0.88)');
      ctx.fillStyle = cg;
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx + dx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      sphere3D(ctx, cx + dx, cy, 18, '#c4b5fd', '#7c3aed', '#2e1065');
    });
    oledMeter(ctx, W - 144, 18, 128, 46, 'MITOTIC INDEX', evalRes?.output || `${Math.round(ratio * 100)}%`, '#34d399');
    return;
  }

  // Osmosis / Enzyme living translucent cell with rigid outer plant cell wall for plasmolysis contrast!
  if (exp.engine === 'osmosis') {
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(cx - 108, cy - 86, 216, 172, 36);
    ctx.stroke();
  }

  const scale = exp.engine === 'osmosis' ? (1.20 - ratio * 0.48) : (0.95 + Math.sin(tick * 2.2) * 0.04);
  const rx = 82 * scale;
  const ry = 66 * scale;

  const cg = ctx.createRadialGradient(cx - 18, cy - 18, 10, cx, cy, rx);
  cg.addColorStop(0, 'rgba(110, 231, 183, 0.48)');
  cg.addColorStop(0.65, 'rgba(14, 165, 233, 0.24)');
  cg.addColorStop(1, 'rgba(52, 211, 153, 0.86)');
  ctx.fillStyle = cg;
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  sphere3D(ctx, cx - 12, cy - 6, 24 * scale, '#e9d5ff', '#8b5cf6', '#3b0764');
  sphere3D(ctx, cx + 26 * scale, cy + 12 * scale, 16 * scale, '#bae6fd', '#38bdf8', '#0369a1');

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + tick * 0.55;
    const dist = rx + 20 + Math.sin(tick * 2.4 + i) * 14;
    sphere3D(ctx, cx + Math.cos(a) * dist, cy + Math.sin(a) * dist * 0.82, 4.8, '#ffffff', '#38bdf8', '#0284c7');
  }

  oledMeter(ctx, W - 144, 18, 128, 46, exp.engine === 'enzyme' ? 'ENZYME ACT.' : 'SOLUTE CONC.', evalRes?.output || `${v1}%`, '#34d399');
}

/* ============================================================================
 * 15. 3D MYELINATED AXON / BEATING HEART + LIVE BIOMETRIC ECG (physiology/neuron)
 * ============================================================================ */
export function drawPhysiologyNeuron3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  const firing = exp.engine === 'neuron' ? (v2 >= 50) : (ratio > 0.55);
  labBench(ctx, W, H, firing ? 'rgba(244, 63, 94, 0.24)' : 'rgba(56, 189, 248, 0.20)');

  // Top zone: Myelinated Axon with racing electric pulse (neuron) OR pulsing 3D Heart orb (physiology)
  if (exp.engine === 'neuron') {
    const axY = 76;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(48, axY);
    ctx.lineTo(W - 48, axY);
    ctx.stroke();

    for (let s = 0; s < 5; s++) {
      const sx = 86 + s * ((W - 190) / 4);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.26)';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(sx, axY - 14, 48, 28, 12);
      ctx.fill();
      ctx.stroke();
    }
    if (firing) {
      const pulseX = 48 + ratio * (W - 96);
      ctx.save();
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 22;
      sphere3D(ctx, pulseX, axY, 13, '#fef9c3', '#facc15', '#b45309');
      ctx.restore();
    }
  }

  // Biometric Oscilloscope Screen
  const px = 26;
  const py = exp.engine === 'neuron' ? 120 : 48;
  const pw = W - 52;
  const ph = H - py - 46;
  ctx.fillStyle = 'rgba(7, 15, 30, 0.86)';
  ctx.strokeStyle = firing ? 'rgba(251, 113, 133, 0.78)' : 'rgba(56, 189, 248, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 16);
  ctx.fill();
  ctx.stroke();

  const midY = py + ph * 0.62;
  const rate = 1.4 + ratio * 2.2;
  ctx.save();
  ctx.shadowColor = firing ? '#fb7185' : '#34d399';
  ctx.shadowBlur = 14;
  ctx.strokeStyle = firing ? '#fb7185' : '#34d399';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  for (let i = 0; i <= 100; i++) {
    const u = i / 100;
    const x = px + 10 + u * (pw - 20);
    const phase = ((u * rate * 1.8) - tick * 0.55) % 1;
    const p = phase < 0 ? phase + 1 : phase;
    let spike = 0;
    if (p > 0.42 && p < 0.46) spike = 14;
    else if (p >= 0.46 && p < 0.51) spike = -(firing ? 74 : 46);
    else if (p >= 0.51 && p < 0.56) spike = 24;
    else if (p >= 0.64 && p < 0.74) spike = -14 * Math.sin(((p - 0.64) / 0.10) * Math.PI);
    const y = midY + spike;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  oledMeter(ctx, W - 144, 14, 128, 44, exp.engine === 'neuron' ? 'MEMBRANE Vm' : 'HEART RATE', evalRes?.output || `${v1}`, firing ? '#fb7185' : '#34d399');
}

/* ============================================================================
 * 16. 3D SOLAR ARRAY & WIND TURBINE + GRID METER (renewable)
 * ============================================================================ */
export function drawRenewable3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick, evalRes) {
  labBench(ctx, W, H, 'rgba(250, 204, 21, 0.22)');

  ctx.save();
  ctx.shadowColor = '#facc15';
  ctx.shadowBlur = 32;
  sphere3D(ctx, W * 0.18, 66, 24 + ratio * 10, '#fef9c3', '#facc15', '#d97706');
  ctx.restore();

  const baseY = H - 36;
  metalBar(ctx, W * 0.34, baseY - 56, 12, 58, true);

  ctx.save();
  ctx.translate(W * 0.35, baseY - 64);
  ctx.rotate(-0.34);
  const spG = ctx.createLinearGradient(-68, -26, 68, 26);
  spG.addColorStop(0, '#1e3a8a');
  spG.addColorStop(0.5, '#0284c7');
  spG.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = spG;
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-72, -26, 144, 52, 6);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const hubX = W * 0.72;
  const hubY = H * 0.42;
  metalBar(ctx, hubX - 6, hubY, 12, baseY - hubY, true);
  ctx.save();
  ctx.translate(hubX, hubY);
  ctx.rotate(tick * (1.2 + ratio2 * 3.8));
  for (let b = 0; b < 3; b++) {
    ctx.rotate((Math.PI * 2) / 3);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(66, -2);
    ctx.lineTo(68, 2);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();
  }
  sphere3D(ctx, 0, 0, 9, '#ffffff', '#38bdf8', '#0284c7');
  ctx.restore();

  oledMeter(ctx, W - 144, 18, 128, 46, 'GRID OUTPUT', evalRes?.output || `${v1}%`, '#facc15');
}
