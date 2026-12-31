/**
 * Photorealistic 3D-Styled Canvas Apparatus Renderer (engine/renderer.js)
 * Dedicated to the Left 3D Apparatus Column of SenseLab's 3-Column Dark Glassmorphism Card.
 * - Multi-layered 3D materials: brushed stainless steel, knurled chrome clamps, refractive
 *   borosilicate glass vessels with Fresnel rim highlights, luminous fluid menisci & glow caustics.
 * - Zero flat 2D clip-art and zero cluttered HUD boxes (live chart + status badges live in Col 3).
 * - Covers ALL 354 experiments across all 6 engineType categories with real-time slider physics.
 */

import { calcTitrationPH, getNeutralPH } from './formulas.js';
import {
  drawStates3D,
  drawQualitativeTubes3D,
  drawFlameTest3D,
  drawSeparation3D,
  drawElectrochem3D,
  drawAtomQuantum3D,
  drawMagnet3D,
  drawOptics3D,
  drawWavesSound3D,
  drawPendulum3D,
  drawSpringHooke3D,
  drawProjectile3D,
  drawFluidBuoyancy3D,
  drawCellOsmosis3D,
  drawPhysiologyNeuron3D,
  drawRenewable3D
} from './apparatus3d.js';

let activeCanvas = null;
let activeCtx = null;
let activeGetState = null;
let animTick = 0;
let rafId = null;

function phToLiquidPalette(ph, neutralPH = 7.0) {
  const diff = ph - neutralPH;
  if (diff < -2.6) return { top: '#fb7185', mid: '#e11d48', deep: '#4c0519', glow: 'rgba(244, 63, 94, 0.55)' };
  if (diff < -0.5) return { top: '#fbbf24', mid: '#f97316', deep: '#431407', glow: 'rgba(251, 146, 60, 0.50)' };
  if (Math.abs(diff) <= 0.5) return { top: '#67e8f9', mid: '#06b6d4', deep: '#083344', glow: 'rgba(56, 189, 248, 0.65)' };
  if (diff < 2.8) return { top: '#38bdf8', mid: '#2563eb', deep: '#172554', glow: 'rgba(56, 189, 248, 0.55)' };
  return { top: '#c084fc', mid: '#7c3aed', deep: '#2e1065', glow: 'rgba(168, 85, 247, 0.58)' };
}

function drawStageAmbient(ctx, W, H, glowRgba = 'rgba(56, 189, 248, 0.16)') {
  ctx.clearRect(0, 0, W, H);
  // Soft radial laboratory spotlight behind apparatus
  const spot = ctx.createRadialGradient(W * 0.5, H * 0.54, 18, W * 0.5, H * 0.54, W * 0.58);
  spot.addColorStop(0, glowRgba);
  spot.addColorStop(0.65, 'rgba(14, 165, 233, 0.04)');
  spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, W, H);

  // Subtle dark floor horizon glow
  const floor = ctx.createRadialGradient(W * 0.5, H - 30, 12, W * 0.5, H - 30, W * 0.45);
  floor.addColorStop(0, 'rgba(2, 6, 23, 0.72)');
  floor.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = floor;
  ctx.fillRect(0, H - 72, W, 72);
}

function drawMetallicRod(ctx, x, y, w, h, vertical = true) {
  const g = vertical
    ? ctx.createLinearGradient(x, 0, x + w, 0)
    : ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#0f172a');
  g.addColorStop(0.22, '#64748b');
  g.addColorStop(0.42, '#f1f5f9');
  g.addColorStop(0.64, '#94a3b8');
  g.addColorStop(0.86, '#334155');
  g.addColorStop(1, '#090d16');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(w, h) * 0.35);
  ctx.fill();
}

function draw3DSphere(ctx, x, y, r, hiCol, midCol, darkCol) {
  const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.34, r * 0.08, x, y, r);
  g.addColorStop(0, hiCol);
  g.addColorStop(0.45, midCol);
  g.addColorStop(1, darkCol);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/* ============================================================================
 * 1. PHOTOREALISTIC 3D ACID-BASE TITRATION APPARATUS (Reference Gold Standard)
 * ============================================================================ */
function drawTitration3D(ctx, W, H, exp, v1, v2, v3, ratio, tick, currentEval = null) {
  const ph = exp.engine === 'titration'
    ? calcTitrationPH(v1, v2, 25)
    : (Number.isFinite(currentEval?.yVal) ? currentEval.yVal : 7.0);
  const neutralPH = 7.0;
  const pal = phToLiquidPalette(ph, neutralPH);

  drawStageAmbient(ctx, W, H, pal.glow.replace(/0\.\d+\)/, '0.20)'));

  const baseX = 56;
  const baseY = H - 52;
  const baseW = W - 112;

  // Soft drop shadow beneath heavy metallic base
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.ellipse(W * 0.5, baseY + 26, baseW * 0.54, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Heavy Brushed Gunmetal Lab Stand Base (3D beveled top + front face)
  const topBaseGrad = ctx.createLinearGradient(baseX, baseY - 12, baseX + baseW, baseY + 12);
  topBaseGrad.addColorStop(0, '#475569');
  topBaseGrad.addColorStop(0.45, '#334155');
  topBaseGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = topBaseGrad;
  ctx.beginPath();
  ctx.moveTo(baseX + 18, baseY - 12);
  ctx.lineTo(baseX + baseW - 18, baseY - 12);
  ctx.lineTo(baseX + baseW, baseY + 8);
  ctx.lineTo(baseX, baseY + 8);
  ctx.closePath();
  ctx.fill();

  // Front chamfer edge of stand base
  const frontBaseGrad = ctx.createLinearGradient(baseX, 0, baseX + baseW, 0);
  frontBaseGrad.addColorStop(0, '#0f172a');
  frontBaseGrad.addColorStop(0.3, '#475569');
  frontBaseGrad.addColorStop(0.55, '#64748b');
  frontBaseGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = frontBaseGrad;
  ctx.beginPath();
  ctx.roundRect(baseX, baseY + 6, baseW, 13, 4);
  ctx.fill();

  // Metallic top highlight rim
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(baseX + 18, baseY - 11.5);
  ctx.lineTo(baseX + baseW - 18, baseY - 11.5);
  ctx.stroke();

  // Luminous colored reflection cast by glowing flask onto steel stand base
  const baseGlow = ctx.createRadialGradient(W * 0.56, baseY - 2, 6, W * 0.56, baseY - 2, 74);
  baseGlow.addColorStop(0, pal.glow);
  baseGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = baseGlow;
  ctx.beginPath();
  ctx.ellipse(W * 0.56, baseY - 2, 68, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Polished Stainless-Steel Vertical Retort Rod (left side)
  const rodX = baseX + 36;
  drawMetallicRod(ctx, rodX, 34, 12, baseY - 38, true);
  // Chrome rod base collar
  drawMetallicRod(ctx, rodX - 6, baseY - 16, 24, 12, true);
  // Chrome rod top cap
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.ellipse(rodX + 6, 34, 6, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Burette geometry (centered right of rod)
  const burCx = W * 0.56;
  const burTop = 26;
  const burW = 36;
  const burH = 148;
  const burBot = burTop + burH;

  // Precision Bosshead & Horizontal Clamp Arm + Knurled Thumbscrew
  const clampY = 76;
  drawMetallicRod(ctx, rodX - 4, clampY - 7, 22, 22, true);
  // Knurled adjustment screw on left of bosshead
  drawMetallicRod(ctx, rodX - 24, clampY, 20, 8, false);
  drawMetallicRod(ctx, rodX - 30, clampY - 5, 10, 18, true);
  // Horizontal steel arm reaching to burette
  drawMetallicRod(ctx, rodX + 16, clampY - 1, burCx - burW / 2 - rodX - 18, 10, false);
  // Curved rubber-lined clamp jaws gripping the burette
  ctx.save();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(burCx, clampY + 4, burW * 0.62, Math.PI * 0.68, Math.PI * 1.32);
  ctx.stroke();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(burCx, clampY + 4, burW * 0.62, Math.PI * 0.72, Math.PI * 1.28);
  ctx.stroke();
  ctx.restore();

  // 3D Borosilicate Glass Graduated Burette
  // Back glass tint
  const glassGrad = ctx.createLinearGradient(burCx - burW / 2, 0, burCx + burW / 2, 0);
  glassGrad.addColorStop(0, 'rgba(226, 232, 240, 0.22)');
  glassGrad.addColorStop(0.25, 'rgba(15, 23, 42, 0.28)');
  glassGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.12)');
  glassGrad.addColorStop(1, 'rgba(226, 232, 240, 0.28)');
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.moveTo(burCx - burW / 2, burTop);
  ctx.lineTo(burCx + burW / 2, burTop);
  ctx.lineTo(burCx + burW / 2, burBot - 16);
  ctx.lineTo(burCx + 6, burBot + 6);
  ctx.lineTo(burCx - 6, burBot + 6);
  ctx.lineTo(burCx - burW / 2, burBot - 16);
  ctx.closePath();
  ctx.fill();

  // Titrant Cyan Liquid Column inside burette (drops smoothly as Volume increases)
  const fillFrac = Math.max(0.12, 0.90 - ratio * 0.74);
  const liqTopY = burTop + 14 + (1 - fillFrac) * (burH - 34);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(burCx - burW / 2 + 2.5, burTop + 4);
  ctx.lineTo(burCx + burW / 2 - 2.5, burTop + 4);
  ctx.lineTo(burCx + burW / 2 - 2.5, burBot - 16);
  ctx.lineTo(burCx + 5, burBot + 5);
  ctx.lineTo(burCx - 5, burBot + 5);
  ctx.lineTo(burCx - burW / 2 + 2.5, burBot - 16);
  ctx.closePath();
  ctx.clip();

  const titrantGrad = ctx.createLinearGradient(burCx - burW / 2, liqTopY, burCx + burW / 2, burBot);
  titrantGrad.addColorStop(0, 'rgba(103, 232, 249, 0.72)');
  titrantGrad.addColorStop(0.5, 'rgba(14, 165, 233, 0.85)');
  titrantGrad.addColorStop(1, 'rgba(3, 105, 161, 0.92)');
  ctx.fillStyle = titrantGrad;
  ctx.fillRect(burCx - burW / 2, liqTopY, burW, burBot + 10 - liqTopY);

  // Bright 3D liquid meniscus ellipse at top of titrant column
  ctx.fillStyle = 'rgba(224, 242, 254, 0.88)';
  ctx.beginPath();
  ctx.ellipse(burCx, liqTopY, burW / 2 - 3, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Burette glass graduation ticks (white etched lines)
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.65)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 18; i++) {
    const ty = burTop + 18 + i * 6.8;
    const tickW = i % 5 === 0 ? 11 : 6;
    ctx.beginPath();
    ctx.moveTo(burCx + burW / 2 - 4 - tickW, ty);
    ctx.lineTo(burCx + burW / 2 - 4, ty);
    ctx.stroke();
  }

  // Burette outer glass borders & vertical specular Fresnel highlight
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(burCx - burW / 2, burTop);
  ctx.lineTo(burCx - burW / 2, burBot - 16);
  ctx.lineTo(burCx - 5.5, burBot + 6);
  ctx.moveTo(burCx + burW / 2, burTop);
  ctx.lineTo(burCx + burW / 2, burBot - 16);
  ctx.lineTo(burCx + 5.5, burBot + 6);
  ctx.stroke();

  // Top 3D glass rim ellipse
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(burCx, burTop, burW / 2 + 2, 4.8, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Specular glass highlight stripe down left side of burette
  ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.fillRect(burCx - burW / 2 + 4, burTop + 6, 4.5, burH - 24);

  // Blue PTFE Stopcock Assembly & Chrome Handle
  const stopY = burBot + 14;
  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.roundRect(burCx - 22, stopY - 6, 13, 12, 3);
  ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.roundRect(burCx - 11, stopY - 7, 22, 14, 4);
  ctx.fill();
  // Metallic stopcock handle (right side)
  drawMetallicRod(ctx, burCx + 11, stopY - 3, 14, 6, false);
  drawMetallicRod(ctx, burCx + 22, stopY - 12, 7, 24, true);
  // Burette glass nozzle tip below stopcock
  ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
  ctx.beginPath();
  ctx.moveTo(burCx - 4.5, stopY + 7);
  ctx.lineTo(burCx + 4.5, stopY + 7);
  ctx.lineTo(burCx + 2, stopY + 26);
  ctx.lineTo(burCx - 2, stopY + 26);
  ctx.closePath();
  ctx.fill();

  // Animated translucent shimmering falling droplet
  const flaskTop = stopY + 32;
  const flaskBot = baseY - 2;
  const liqH = 34 + ratio * 32;
  const flaskLiqY = flaskBot - liqH;
  const dropSpan = Math.max(22, flaskLiqY - (stopY + 26));
  const dropPhase = (tick * 1.15) % 1;
  const dropY = stopY + 27 + dropPhase * dropSpan;

  ctx.save();
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#bae6fd';
  ctx.beginPath();
  ctx.moveTo(burCx, dropY - 7);
  ctx.quadraticCurveTo(burCx + 4.2, dropY + 1, burCx, dropY + 5);
  ctx.quadraticCurveTo(burCx - 4.2, dropY + 1, burCx, dropY - 7);
  ctx.fill();
  ctx.restore();

  // 3D Borosilicate Erlenmeyer Flask on Stand Base
  const neckW = 21;
  const bodyW = 58;
  const neckBot = flaskTop + 32;

  // Define Erlenmeyer clip path
  const traceFlask = () => {
    ctx.beginPath();
    ctx.moveTo(burCx - neckW, flaskTop);
    ctx.lineTo(burCx - neckW + 2, neckBot);
    ctx.lineTo(burCx - bodyW, flaskBot - 12);
    ctx.quadraticCurveTo(burCx - bodyW - 2, flaskBot + 2, burCx - bodyW + 16, flaskBot + 2);
    ctx.lineTo(burCx + bodyW - 16, flaskBot + 2);
    ctx.quadraticCurveTo(burCx + bodyW + 2, flaskBot + 2, burCx + bodyW, flaskBot - 12);
    ctx.lineTo(burCx + neckW - 2, neckBot);
    ctx.lineTo(burCx + neckW, flaskTop);
    ctx.closePath();
  };

  // Subtle back glass tint
  ctx.save();
  traceFlask();
  const fGlass = ctx.createLinearGradient(burCx - bodyW, 0, burCx + bodyW, 0);
  fGlass.addColorStop(0, 'rgba(226, 232, 240, 0.24)');
  fGlass.addColorStop(0.28, 'rgba(15, 23, 42, 0.25)');
  fGlass.addColorStop(0.75, 'rgba(56, 189, 248, 0.14)');
  fGlass.addColorStop(1, 'rgba(226, 232, 240, 0.26)');
  ctx.fillStyle = fGlass;
  ctx.fill();
  ctx.clip();

  // Luminous pH-Responsive Chemical Solution inside flask
  const solGrad = ctx.createLinearGradient(burCx, flaskLiqY, burCx, flaskBot + 4);
  solGrad.addColorStop(0, pal.top);
  solGrad.addColorStop(0.45, pal.mid);
  solGrad.addColorStop(1, pal.deep);
  ctx.fillStyle = solGrad;
  ctx.fillRect(burCx - bodyW - 6, flaskLiqY, bodyW * 2 + 12, flaskBot - flaskLiqY + 8);

  // Internal bottom luminous caustic glow
  const caustic = ctx.createRadialGradient(burCx, flaskBot - 6, 4, burCx, flaskBot - 6, bodyW * 0.85);
  caustic.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
  caustic.addColorStop(0.45, pal.glow);
  caustic.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = caustic;
  ctx.fillRect(burCx - bodyW, flaskLiqY, bodyW * 2, flaskBot - flaskLiqY + 6);

  // Liquid meniscus ellipse + droplet ripple
  const liqHalfW = neckW + ((bodyW - neckW) * Math.max(0, flaskLiqY - neckBot)) / Math.max(1, flaskBot - 12 - neckBot);
  ctx.fillStyle = 'rgba(240, 249, 255, 0.45)';
  ctx.beginPath();
  ctx.ellipse(burCx, flaskLiqY, Math.max(18, liqHalfW - 2), 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Expanding ripple ring when droplet lands
  const rippleR = ((dropPhase + 0.1) % 1) * 24;
  ctx.strokeStyle = `rgba(224, 242, 254, ${Math.max(0, 0.75 - rippleR / 26)})`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(burCx, flaskLiqY, rippleR, rippleR * 0.28, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Temperature micro-convection shimmer particles when Temp (v3) > 30°C
  const tempSpark = Math.max(3, Math.round((v3 || 25) / 6));
  for (let i = 0; i < tempSpark; i++) {
    const px = burCx + Math.sin(tick * 1.9 + i * 2.1) * (liqHalfW * 0.65);
    const py = flaskBot - 6 - ((tick * (14 + (v3 || 25) * 0.35) + i * 15) % Math.max(14, liqH - 8));
    ctx.fillStyle = 'rgba(240, 249, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(px, py, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Flask crisp glass outline & glossy Fresnel specular highlights
  traceFlask();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.82)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Left & Right glossy curved reflection arcs on glass cone
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(burCx - neckW + 6, neckBot + 8);
  ctx.lineTo(burCx - bodyW + 12, flaskBot - 16);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(186, 230, 253, 0.26)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(burCx + neckW - 6, neckBot + 10);
  ctx.lineTo(burCx + bodyW - 12, flaskBot - 18);
  ctx.stroke();

  // Flask flared top 3D rim ellipse
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(burCx, flaskTop, neckW + 3, 5.2, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/* ============================================================================
 * 2. PHOTOREALISTIC 3D ELECTRICAL CIRCUIT BOARD APPARATUS (Ohm / Circuit)
 * ============================================================================ */
function drawCircuit3D(ctx, W, H, exp, v1, v2, v3, ratio, ratio2, tick, evalRes) {
  const cur = evalRes?.yVal ?? (v1 / Math.max(1, v2));
  const powerNorm = Math.min(1, cur / 3.2);

  drawStageAmbient(ctx, W, H, `rgba(250, 204, 21, ${0.10 + powerNorm * 0.22})`);

  // 3D Dark Anodized Lab Breadboard Base
  const bx = 38, by = 78, bw = W - 76, bh = H - 134;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;
  const boardGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  boardGrad.addColorStop(0, '#1e293b');
  boardGrad.addColorStop(0.5, '#0f172a');
  boardGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = boardGrad;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 18);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 18);
  ctx.stroke();

  // Metallic mounting screws at 4 corners
  [[bx + 14, by + 14], [bx + bw - 14, by + 14], [bx + 14, by + bh - 14], [bx + bw - 14, by + bh - 14]].forEach(([sx, sy]) => {
    draw3DSphere(ctx, sx, sy, 5, '#f1f5f9', '#64748b', '#0f172a');
  });

  // 3D Metallic Copper-Gold Circuit Trace Loop
  const lx = bx + 38, ly = by + 42, lw = bw - 76, lh = bh - 84;
  ctx.save();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(lx, ly, lw, lh, 18);
  ctx.stroke();
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(lx, ly, lw, lh, 18);
  ctx.stroke();
  ctx.restore();

  // Luminous Charge Carrier Pulses flowing around copper loop
  const perim = 2 * (lw + lh);
  const spd = 18 + Math.min(130, cur * 40);
  for (let i = 0; i < 12; i++) {
    const t = (tick * spd + (i * perim) / 12) % perim;
    let px = lx, py = ly;
    if (t < lw) { px = lx + t; py = ly; }
    else if (t < lw + lh) { px = lx + lw; py = ly + (t - lw); }
    else if (t < 2 * lw + lh) { px = lx + lw - (t - lw - lh); py = ly + lh; }
    else { px = lx; py = ly + lh - (t - 2 * lw - lh); }

    ctx.save();
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(px, py, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Left: 3D Cylindrical Cobalt-and-Brass Battery Cell
  const batX = lx - 22, batY = ly + lh / 2 - 42, batW = 44, batH = 84;
  drawMetallicRod(ctx, batX + 12, batY - 9, 20, 11, true); // positive brass cap
  const batGrad = ctx.createLinearGradient(batX, 0, batX + batW, 0);
  batGrad.addColorStop(0, '#0c4a6e');
  batGrad.addColorStop(0.32, '#38bdf8');
  batGrad.addColorStop(0.6, '#0284c7');
  batGrad.addColorStop(1, '#082f49');
  ctx.fillStyle = batGrad;
  ctx.beginPath();
  ctx.roundRect(batX, batY, batW, batH, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${v1}V`, batX + batW / 2, batY + batH / 2 + 4);

  // Top Center: Photorealistic 3D Glass Edison Bulb with Incandescent Glow
  const bulbCx = lx + lw / 2, bulbCy = ly - 2;
  const glowR = 32 + powerNorm * 58;
  const halo = ctx.createRadialGradient(bulbCx, bulbCy - 18, 4, bulbCx, bulbCy - 18, glowR);
  halo.addColorStop(0, `rgba(254, 240, 138, ${0.45 + powerNorm * 0.55})`);
  halo.addColorStop(0.45, `rgba(250, 204, 21, ${0.15 + powerNorm * 0.35})`);
  halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(bulbCx, bulbCy - 18, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Brass Edison screw socket
  drawMetallicRod(ctx, bulbCx - 13, bulbCy + 2, 26, 16, true);
  // 3D Glass globe
  draw3DSphere(
    ctx,
    bulbCx,
    bulbCy - 18,
    24,
    `rgba(255, 255, 235, ${0.55 + powerNorm * 0.45})`,
    `rgba(253, 224, 71, ${0.28 + powerNorm * 0.62})`,
    'rgba(30, 41, 59, 0.62)'
  );
  ctx.strokeStyle = 'rgba(254, 249, 195, 0.78)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(bulbCx, bulbCy - 18, 24, 0, Math.PI * 2);
  ctx.stroke();

  // Glowing tungsten filament coil
  ctx.strokeStyle = powerNorm > 0.25 ? '#fffbeb' : '#94a3b8';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(bulbCx - 7, bulbCy + 2);
  ctx.lineTo(bulbCx - 5, bulbCy - 16);
  ctx.lineTo(bulbCx - 2, bulbCy - 22);
  ctx.lineTo(bulbCx + 2, bulbCy - 16);
  ctx.lineTo(bulbCx + 5, bulbCy - 22);
  ctx.lineTo(bulbCx + 7, bulbCy + 2);
  ctx.stroke();

  // Bottom Center: 3D Ceramic Banded Axial Resistor + Thermal Halo (v3 Temp)
  const resX = lx + lw / 2 - 44, resY = ly + lh - 15, resW = 88, resH = 30;
  const heatAlpha = Math.max(0, Math.min(0.65, ((v3 || 20) - 25) / 110));
  if (heatAlpha > 0.04) {
    const hg = ctx.createRadialGradient(lx + lw / 2, ly + lh, 8, lx + lw / 2, ly + lh, 54);
    hg.addColorStop(0, `rgba(249, 115, 22, ${heatAlpha})`);
    hg.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(lx + lw / 2, ly + lh, 54, 0, Math.PI * 2);
    ctx.fill();
  }
  const resGrad = ctx.createLinearGradient(0, resY, 0, resY + resH);
  resGrad.addColorStop(0, '#fef3c7');
  resGrad.addColorStop(0.4, '#d97706');
  resGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = resGrad;
  ctx.beginPath();
  ctx.roundRect(resX, resY, resW, resH, 12);
  ctx.fill();
  // Color code rings
  ['#ef4444', '#22c55e', '#38bdf8', '#facc15'].forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.fillRect(resX + 16 + idx * 16, resY + 2, 6, resH - 4);
  });
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(`${v2} Ω`, lx + lw / 2, resY + resH + 16);
}

/* ============================================================================
 * 3. PHOTOREALISTIC 3D GLASS BIO-REACTOR / PHOTOSYNTHESIS CHAMBER (Growth)
 * ============================================================================ */
function drawBioReactor3D(ctx, W, H, exp, v1, v2, v3, ratio, ratio2, tick, evalRes) {
  const isPhoto = exp.engine === 'photo';
  drawStageAmbient(ctx, W, H, isPhoto ? 'rgba(52, 211, 153, 0.20)' : 'rgba(16, 185, 129, 0.18)');

  const cx = W * 0.5;
  const lampY = 38;
  const chamberTop = 94;
  const chamberBot = H - 56;
  const chW = 166;

  // Overhead 3D Aluminum LED Grow Lamp
  if (isPhoto) {
    const lightIntensity = Math.max(0.12, ratio);
    // Volumetric light beam cone
    const cone = ctx.createLinearGradient(cx, lampY + 14, cx, chamberBot);
    cone.addColorStop(0, `rgba(254, 240, 138, ${0.15 + lightIntensity * 0.42})`);
    cone.addColorStop(0.6, `rgba(52, 211, 153, ${0.05 + lightIntensity * 0.16})`);
    cone.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(cx - 46, lampY + 14);
    ctx.lineTo(cx + 46, lampY + 14);
    ctx.lineTo(cx + chW * 0.62, chamberBot);
    ctx.lineTo(cx - chW * 0.62, chamberBot);
    ctx.closePath();
    ctx.fill();

    // Lamp housing
    drawMetallicRod(ctx, cx - 54, lampY - 4, 108, 18, false);
    ctx.fillStyle = `rgba(254, 249, 195, ${0.4 + lightIntensity * 0.6})`;
    ctx.beginPath();
    ctx.roundRect(cx - 44, lampY + 12, 88, 6, 3);
    ctx.fill();
  }

  // Dark Anodized Pedestal Base
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.beginPath();
  ctx.ellipse(cx, chamberBot + 24, chW * 0.62, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  drawMetallicRod(ctx, cx - chW * 0.56, chamberBot - 2, chW * 1.12, 22, true);

  // 3D Cylindrical Borosilicate Glass Bio-Chamber
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cx - chW / 2, chamberTop, chW, chamberBot - chamberTop, 18);
  ctx.clip();

  // Glowing emerald-cyan aqueous nutrient medium
  const liqY = chamberTop + 26;
  const medGrad = ctx.createLinearGradient(cx - chW / 2, liqY, cx + chW / 2, chamberBot);
  medGrad.addColorStop(0, 'rgba(16, 185, 129, 0.30)');
  medGrad.addColorStop(0.5, 'rgba(6, 78, 59, 0.62)');
  medGrad.addColorStop(1, 'rgba(6, 40, 36, 0.90)');
  ctx.fillStyle = medGrad;
  ctx.fillRect(cx - chW / 2, liqY, chW, chamberBot - liqY);

  // Liquid top meniscus
  ctx.fillStyle = 'rgba(167, 243, 208, 0.42)';
  ctx.beginPath();
  ctx.ellipse(cx, liqY, chW / 2 - 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isPhoto) {
    // 3D Illuminated Aquatic Plant Fronds
    const sway = Math.sin(tick * 1.6) * 5;
    for (let f = -2; f <= 2; f++) {
      const baseAngle = f * 0.24;
      ctx.strokeStyle = f === 0 ? '#4ade80' : '#22c55e';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + f * 10, chamberBot - 6);
      ctx.quadraticCurveTo(cx + f * 22 + sway, chamberBot - 52, cx + f * 30 + sway * 1.3, chamberBot - 92 - Math.abs(f === 0 ? 18 : 0));
      ctx.stroke();

      // Leaf pairs along stem
      for (let l = 1; l <= 4; l++) {
        const lx = cx + f * (10 + l * 4.5) + sway * (l * 0.25);
        const ly = chamberBot - 16 - l * 18;
        ctx.fillStyle = l % 2 === 0 ? '#86efac' : '#34d399';
        ctx.beginPath();
        ctx.ellipse(lx - 8, ly, 9, 4, -0.4 + baseAngle, 0, Math.PI * 2);
        ctx.ellipse(lx + 8, ly - 3, 9, 4, 0.4 + baseAngle, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    // Living 3D Translucent Dividing Cells / Bio-Colonies
    const vitality = Math.max(0.15, (evalRes?.yVal ?? 50) / 100);
    const cellCount = Math.max(5, Math.round(vitality * 18));
    const stressed = (exp.engine === 'mitosis' || exp.engine === 'enzyme') && v1 > 46;
    for (let i = 0; i < cellCount; i++) {
      const a = i * 2.39996 + tick * 0.3;
      const rad = 12 + Math.sqrt(i) * 14;
      const px = cx + Math.cos(a) * rad;
      const py = (liqY + chamberBot) / 2 + Math.sin(a) * (rad * 0.85);
      const r = 7 + vitality * 6 + Math.sin(tick * 2.4 + i) * 1.2;
      draw3DSphere(
        ctx,
        px,
        py,
        r,
        stressed ? '#fecaca' : '#d1fae5',
        stressed ? '#ef4444' : '#10b981',
        stressed ? '#7f1d1d' : '#064e3b'
      );
      draw3DSphere(ctx, px, py, r * 0.36, '#fef08a', '#0f172a', '#020617');
    }
  }

  // Rising Specular O2 / Biological Micro-Bubbles
  const bCount = Math.max(3, Math.round(((evalRes?.yVal ?? 35) / 100) * 18));
  for (let b = 0; b < bCount; b++) {
    const bx = cx - 48 + ((b * 29) % 96) + Math.sin(tick * 2.5 + b) * 6;
    const by = chamberBot - 16 - ((tick * (22 + bCount * 1.8) + b * 23) % (chamberBot - liqY - 22));
    draw3DSphere(ctx, bx, by, 3.2 + (b % 3), '#ffffff', '#67e8f9', 'rgba(14,165,233,0.45)');
  }
  ctx.restore();

  // Glass chamber rim & specular vertical Fresnel reflections
  ctx.strokeStyle = 'rgba(209, 250, 229, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - chW / 2, chamberTop, chW, chamberBot - chamberTop, 18);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.fillRect(cx - chW / 2 + 8, chamberTop + 14, 7, chamberBot - chamberTop - 28);
}

/* ============================================================================
 * 4. PHOTOREALISTIC 3D COMPOUND MICROSCOPE / BIO-ANALYZER (Classification)
 * ============================================================================ */
function drawMicroscope3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick) {
  drawStageAmbient(ctx, W, H, 'rgba(56, 189, 248, 0.18)');
  const cx = W * 0.5;
  const baseY = H - 46;

  // Heavy anodized base
  drawMetallicRod(ctx, cx - 86, baseY - 14, 172, 22, true);

  // Curved C-arm of compound microscope
  ctx.save();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 46, baseY - 12);
  ctx.quadraticCurveTo(cx + 96, H * 0.52, cx + 22, 92);
  ctx.stroke();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + 44, baseY - 16);
  ctx.quadraticCurveTo(cx + 90, H * 0.52, cx + 20, 96);
  ctx.stroke();
  ctx.restore();

  // Chrome focus dial on arm
  draw3DSphere(ctx, cx + 62, H * 0.56, 15, '#f1f5f9', '#64748b', '#0f172a');
  draw3DSphere(ctx, cx + 62, H * 0.56, 7, '#38bdf8', '#0284c7', '#0c4a6e');

  // Angled eyepiece tube + chrome objective turret
  ctx.save();
  ctx.translate(cx + 12, 92);
  ctx.rotate(-0.36);
  drawMetallicRod(ctx, -11, -54, 22, 68, true);
  ctx.restore();
  drawMetallicRod(ctx, cx - 14, 108, 28, 44, true);
  drawMetallicRod(ctx, cx - 7, 152, 14, 22, true);

  // Illuminated Glass Specimen Stage + Condenser Light Beam
  const stageY = 208;
  const beam = ctx.createLinearGradient(cx, baseY - 16, cx, stageY - 36);
  beam.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
  beam.addColorStop(0.5, 'rgba(52, 211, 153, 0.35)');
  beam.addColorStop(1, 'rgba(56, 189, 248, 0.05)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(cx - 18, baseY - 16);
  ctx.lineTo(cx + 18, baseY - 16);
  ctx.lineTo(cx + 34, stageY - 34);
  ctx.lineTo(cx - 34, stageY - 34);
  ctx.closePath();
  ctx.fill();

  drawMetallicRod(ctx, cx - 64, stageY, 128, 11, false);
  // Glowing specimen slide on stage
  ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
  ctx.fillRect(cx - 38, stageY - 5, 76, 5);

  // Live Magnified Optical Lens Inset (top-left) showing animated DNA / Spectrum / Bands
  const lensX = 88, lensY = 92, lensR = 48;
  ctx.save();
  ctx.beginPath();
  ctx.arc(lensX, lensY, lensR, 0, Math.PI * 2);
  ctx.fillStyle = '#07101f';
  ctx.fill();
  ctx.clip();

  for (let i = 0; i < 8; i++) {
    const x = lensX - 38 + i * 11;
    const y1 = lensY + Math.sin(tick * 2.5 + i * 0.7 + ratio * 4) * 20;
    const y2 = lensY - Math.sin(tick * 2.5 + i * 0.7 + ratio * 4) * 20;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y1);
    ctx.lineTo(x, y2);
    ctx.stroke();
    draw3DSphere(ctx, x, y1, 4.5, '#e0f2fe', '#38bdf8', '#0369a1');
    draw3DSphere(ctx, x, y2, 4.5, '#d1fae5', '#34d399', '#065f46');
  }
  ctx.restore();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(lensX, lensY, lensR, 0, Math.PI * 2);
  ctx.stroke();
}

/* ============================================================================
 * 5. PHOTOREALISTIC 3D EARTH / TECTONIC / ORBITAL APPARATUS (Earth & Space)
 * ============================================================================ */
function drawEarthSpace3D(ctx, W, H, exp, v1, v2, v3, ratio, ratio2, tick) {
  const cx = W * 0.5;
  const cy = H * 0.52;

  if (exp.engine === 'orbit') {
    drawStageAmbient(ctx, W, H, 'rgba(129, 140, 248, 0.22)');
    // Glowing orbital ring
    const rx = 86 + ratio2 * 56;
    const ry = rx * 0.44;
    ctx.save();
    ctx.strokeStyle = 'rgba(129, 140, 248, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, -0.18, 0, Math.PI * 2);
    ctx.stroke();

    // Central luminous star
    const starR = 26 + ratio * 16;
    const corona = ctx.createRadialGradient(cx, cy, starR * 0.5, cx, cy, starR * 2.5);
    corona.addColorStop(0, 'rgba(253, 224, 71, 0.9)');
    corona.addColorStop(0.5, 'rgba(249, 115, 22, 0.3)');
    corona.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(cx, cy, starR * 2.5, 0, Math.PI * 2);
    ctx.fill();
    draw3DSphere(ctx, cx, cy, starR, '#fffbeb', '#facc15', '#b45309');

    // Orbiting 3D Earth-like Planet with Fresnel Atmosphere
    const ang = tick * (0.9 + ratio * 1.4);
    const px = cx + Math.cos(ang) * rx;
    const py = cy + Math.sin(ang) * ry;
    draw3DSphere(ctx, px, py, 14, '#bae6fd', '#0ea5e9', '#1e1b4b');
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // 3D Isometric Tectonic Crust Cutaway Block with Glowing Magma & Seismic Waves
  drawStageAmbient(ctx, W, H, `rgba(249, 115, 22, ${0.14 + ratio * 0.22})`);
  const shakeX = ratio > 0.55 ? Math.sin(tick * 24) * (ratio * 4.5) : 0;
  const shift = ratio * 14;

  ctx.save();
  ctx.translate(shakeX, 0);

  // Glowing Magma Asthenosphere Layer
  const magY = H - 108;
  const magGrad = ctx.createLinearGradient(0, magY, 0, H - 40);
  magGrad.addColorStop(0, '#f97316');
  magGrad.addColorStop(0.55, '#dc2626');
  magGrad.addColorStop(1, '#450a0a');
  ctx.fillStyle = magGrad;
  ctx.beginPath();
  ctx.roundRect(42, magY, W - 84, 58, 12);
  ctx.fill();

  // Left Crustal Plate (3D side + top strata)
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.moveTo(42, 134);
  ctx.lineTo(cx - 2, 134 - shift * 0.5);
  ctx.lineTo(cx - 2, magY + 6);
  ctx.lineTo(42, magY + 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(42, 134);
  ctx.lineTo(76, 102);
  ctx.lineTo(cx + 20, 102 - shift * 0.5);
  ctx.lineTo(cx - 2, 134 - shift * 0.5);
  ctx.closePath();
  ctx.fill();

  // Right Subducting Crustal Plate
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.moveTo(cx + 4, 134 + shift * 0.6);
  ctx.lineTo(W - 42, 134);
  ctx.lineTo(W - 42, magY + 6);
  ctx.lineTo(cx + 4, magY + 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(cx + 4, 134 + shift * 0.6);
  ctx.lineTo(cx + 26, 102 + shift * 0.6);
  ctx.lineTo(W - 76, 102);
  ctx.lineTo(W - 42, 134);
  ctx.closePath();
  ctx.fill();

  // Glowing Fault Fracture Line
  ctx.save();
  ctx.shadowColor = '#facc15';
  ctx.shadowBlur = 14;
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + 2, 118);
  ctx.lineTo(cx - 4, 165);
  ctx.lineTo(cx + 4, magY + 6);
  ctx.stroke();
  ctx.restore();

  // Expanding Concentric Seismic P/S Wave Rings from Hypocenter
  const focusY = 148 + ratio2 * 85;
  for (let w = 0; w < 3; w++) {
    const r = ((tick * (28 + ratio * 34) + w * 36) % 108);
    ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0, 0.85 - r / 110)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, focusY, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  draw3DSphere(ctx, cx, focusY, 8, '#ffffff', '#facc15', '#dc2626');
  ctx.restore();
}

/* ============================================================================
 * 6. PHOTOREALISTIC 3D CHEMISTRY APPARATUS (Hotplate Flask / 3D Molecule)
 * ============================================================================ */
function drawChemistry3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick) {
  const cx = W * 0.5;
  const eng = exp.engine;

  if (eng === 'mol_shape' || eng === 'mol_polar' || eng === 'mol_bond' || eng === 'atom') {
    drawStageAmbient(ctx, W, H, 'rgba(139, 92, 246, 0.22)');
    const cy = H * 0.5;
    const count = Math.max(2, Math.min(6, Math.round(v1)));
    // Central glossy 3D atom
    draw3DSphere(ctx, cx, cy, 32, '#e0e7ff', '#6366f1', '#1e1b4b');
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + tick * 0.55;
      const dist = 86;
      const ax = cx + Math.cos(a) * dist;
      const ay = cy + Math.sin(a) * (dist * 0.85);
      // 3D cylindrical bond
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.78)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ax, ay);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ax, ay);
      ctx.stroke();
      draw3DSphere(ctx, ax, ay, 20, '#e0f2fe', '#38bdf8', '#0c4a6e');
    }
    return;
  }

  // Digital Laboratory Magnetic Hotplate-Stirrer + Borosilicate Round Reaction Flask
  const hue = Math.round(188 + ratio * 155) % 360;
  drawStageAmbient(ctx, W, H, `hsla(${hue}, 85%, 55%, 0.18)`);

  const plateY = H - 64;
  drawMetallicRod(ctx, cx - 96, plateY, 192, 24, true);
  // Glowing ceramic heating coil ring
  ctx.save();
  ctx.shadowColor = '#f97316';
  ctx.shadowBlur = 10 + ratio * 18;
  ctx.fillStyle = `rgba(249, 115, 22, ${0.22 + ratio * 0.72})`;
  ctx.beginPath();
  ctx.roundRect(cx - 64, plateY - 4, 128, 6, 3);
  ctx.fill();
  ctx.restore();

  // 3D Round-Bottom Borosilicate Flask
  const fCy = plateY - 84;
  const fR = 72;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, fCy, fR, 0, Math.PI * 2);
  ctx.clip();

  const liqY = fCy + fR - (42 + ratio2 * 64);
  const liqGrad = ctx.createLinearGradient(cx, liqY, cx, fCy + fR);
  liqGrad.addColorStop(0, `hsl(${hue}, 88%, 62%)`);
  liqGrad.addColorStop(1, `hsl(${hue}, 78%, 22%)`);
  ctx.fillStyle = liqGrad;
  ctx.fillRect(cx - fR, liqY, fR * 2, fR * 2);

  // Swirling reactant particles
  for (let i = 0; i < 14; i++) {
    const px = cx + Math.sin(tick * (1.8 + ratio * 2.5) + i * 1.4) * (fR * 0.65);
    const py = liqY + 12 + ((i * 19 + Math.cos(tick * 2 + i) * 14 + 80) % Math.max(20, fCy + fR - liqY - 16));
    draw3DSphere(ctx, px, py, 3.6, '#ffffff', '#fef08a', '#0ea5e9');
  }

  // Spinning white PTFE magnetic stir bar
  const stirW = Math.max(8, Math.abs(Math.cos(tick * (3 + ratio2 * 6))) * 34);
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.roundRect(cx - stirW / 2, fCy + fR - 14, stirW, 7, 3.5);
  ctx.fill();
  ctx.restore();

  // Flask neck + glossy glass outline
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, fCy, fR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(226, 232, 240, 0.14)';
  ctx.fillRect(cx - 22, fCy - fR - 46, 44, 50);
  ctx.strokeRect(cx - 22, fCy - fR - 46, 44, 50);

  // Specular highlight arc on glass sphere
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, fCy, fR - 9, Math.PI * 1.05, Math.PI * 1.42);
  ctx.stroke();
}

/* ============================================================================
 * 7. PHOTOREALISTIC 3D PHYSICS APPARATUS (Dynamics / Pendulum / Optics / Waves)
 * ============================================================================ */
function drawPhysics3D(ctx, W, H, exp, v1, v2, ratio, ratio2, tick) {
  drawStageAmbient(ctx, W, H, 'rgba(129, 140, 248, 0.20)');
  const cx = W * 0.5;
  const eng = exp.engine;

  if (eng === 'pendulum') {
    drawMetallicRod(ctx, cx - 86, 48, 172, 12, false);
    const L = 110 + ratio * 115;
    const ang = Math.sin(tick * (1.6 + ratio2 * 1.2)) * 0.62;
    const bx = cx + Math.sin(ang) * L;
    const by = 60 + Math.cos(ang) * L;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx, 60);
    ctx.lineTo(bx, by);
    ctx.stroke();
    draw3DSphere(ctx, bx, by, 24, '#fef08a', '#f59e0b', '#78350f');
    return;
  }

  // 3D Precision Dynamics Track & Metallic Cart with Luminous Force Vector
  const trackY = H - 92;
  drawMetallicRod(ctx, 36, trackY, W - 72, 16, false);
  drawMetallicRod(ctx, 52, trackY + 14, 14, 34, true);
  drawMetallicRod(ctx, W - 66, trackY + 14, 14, 34, true);

  // Moving glossy 3D metallic dynamics cart
  const cartSpan = W - 180;
  const cartX = 76 + ((tick * (14 + ratio * 95)) % cartSpan);
  const cartW = 68 + ratio2 * 24;
  const cartH = 38;

  const cartGrad = ctx.createLinearGradient(cartX, trackY - cartH - 12, cartX, trackY - 10);
  cartGrad.addColorStop(0, '#7dd3fc');
  cartGrad.addColorStop(0.45, '#0284c7');
  cartGrad.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = cartGrad;
  ctx.beginPath();
  ctx.roundRect(cartX, trackY - cartH - 12, cartW, cartH, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Metallic wheels
  draw3DSphere(ctx, cartX + 16, trackY - 6, 9, '#f1f5f9', '#64748b', '#0f172a');
  draw3DSphere(ctx, cartX + cartW - 16, trackY - 6, 9, '#f1f5f9', '#64748b', '#0f172a');

  // Luminous Cyan-Gold Applied Force Vector Arrow
  const arrowLen = 28 + ratio * 76;
  const ay = trackY - cartH / 2 - 12;
  const ax1 = cartX + cartW + 6;
  const ax2 = Math.min(W - 32, ax1 + arrowLen);
  ctx.save();
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 12;
  ctx.strokeStyle = '#38bdf8';
  ctx.fillStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(ax1, ay);
  ctx.lineTo(ax2, ay);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ax2 + 8, ay);
  ctx.lineTo(ax2 - 4, ay - 7);
  ctx.lineTo(ax2 - 4, ay + 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawLoop() {
  animTick += 0.04;
  if (!activeCanvas || !activeCtx || !activeGetState) {
    rafId = requestAnimationFrame(drawLoop);
    return;
  }

  const { currentExp, v1, v2, v3, currentEval } = activeGetState();
  if (!currentExp) {
    rafId = requestAnimationFrame(drawLoop);
    return;
  }

  const ctx = activeCtx;
  // Ultra-HD 4K supersampled backing buffer (2x–4x crisp anti-aliased rendering)
  const dpr = Math.max(2, Math.min(4, (window.devicePixelRatio || 1) * 1.5));
  const cssW = activeCanvas.clientWidth || 340;
  const cssH = activeCanvas.clientHeight || 340;
  const targetW = Math.round(cssW * dpr);
  const targetH = Math.round(cssH * dpr);
  if (activeCanvas.width !== targetW || activeCanvas.height !== targetH) {
    activeCanvas.width = targetW;
    activeCanvas.height = targetH;
  }

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.direction = 'ltr';

  const W = cssW;
  const H = cssH;
  const eng = currentExp.engine;
  const type = currentExp.engineType || 'physics';
  const var1 = currentExp.variables?.[0] || { min: 0, max: 100 };
  const var2 = currentExp.variables?.[1] || { min: 0, max: 100 };
  const ratio = Math.min(1, Math.max(0, (v1 - var1.min) / ((var1.max - var1.min) || 1)));
  const ratio2 = Math.min(1, Math.max(0, (v2 - var2.min) / ((var2.max - var2.min) || 1)));

  // Exact per-engine photorealistic 3D apparatus dispatch (ZERO cross-subject mismatches!)
  if (eng === 'titration' || eng === 'ph_scale') {
    drawTitration3D(ctx, W, H, currentExp, v1, v2, v3, ratio, animTick, currentEval);
  } else if (eng === 'states') {
    drawStates3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'radicals' || eng === 'organic' || eng === 'safety') {
    drawQualitativeTubes3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'flame') {
    drawFlameTest3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'separation' || eng === 'spectro') {
    drawSeparation3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'electrochem') {
    drawElectrochem3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'atom' || eng === 'mol_bond' || eng === 'mol_shape' || eng === 'mol_polar' || eng === 'quantum') {
    drawAtomQuantum3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'magnetism') {
    drawMagnet3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'optics') {
    drawOptics3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'waves' || eng === 'sound') {
    drawWavesSound3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'pendulum') {
    drawPendulum3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'hooke') {
    drawSpringHooke3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'projectile' || eng === 'gravity') {
    drawProjectile3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'density' || eng === 'fluid' || eng === 'gas') {
    drawFluidBuoyancy3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'ohm' || eng === 'capacitor' || eng === 'coulomb' || type === 'circuit') {
    drawCircuit3D(ctx, W, H, currentExp, v1, v2, v3, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'osmosis' || eng === 'mitosis' || eng === 'enzyme') {
    drawCellOsmosis3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'physiology' || eng === 'neuron') {
    drawPhysiologyNeuron3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'micro' || eng === 'gel' || eng === 'pcr' || eng === 'genetics') {
    drawMicroscope3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick);
  } else if (eng === 'photo' || eng === 'eco') {
    drawBioReactor3D(ctx, W, H, currentExp, v1, v2, v3, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'renewable') {
    drawRenewable3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick, currentEval);
  } else if (eng === 'plates' || eng === 'orbit' || eng === 'climate' || eng === 'glacier' || eng === 'dating' || type === 'earth') {
    drawEarthSpace3D(ctx, W, H, currentExp, v1, v2, v3, ratio, ratio2, animTick);
  } else if (type === 'chemistry' || currentExp.dept === 'chemistry') {
    drawChemistry3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick);
  } else {
    drawPhysics3D(ctx, W, H, currentExp, v1, v2, ratio, ratio2, animTick);
  }

  ctx.restore();
  rafId = requestAnimationFrame(drawLoop);
}

export function createRenderer(canvas, getState) {
  activeCanvas = canvas;
  activeCtx = canvas.getContext('2d');
  activeGetState = getState;
  if (rafId !== null) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(drawLoop);
}
