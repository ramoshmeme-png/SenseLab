/**
 * Live Interactive Scientific Chart Renderer (engine/chartRenderer.js)
 * Dark Glassmorphism coordinate plot with:
 * - Dark grid frame & subtle inner cyan border
 * - Exact mathematically computed curve swept from exp.formula.evaluate()
 * - Multi-stop neon blue -> cyan -> emerald glowing line & translucent area fill
 * - Dashed horizontal/vertical crosshairs intersecting the live glowing operating point
 * - Crisp bilingual X/Y axis labels & LTR-safe numeric ticks for all 354 experiments
 */

import { computeChartSeries } from './formulas.js';

function formatAxisNum(n) {
  if (!Number.isFinite(n)) return '0';
  const abs = Math.abs(n);
  if (abs >= 1000) return `${(n / 1000).toFixed(1)}k`;
  if (abs >= 100 || Number.isInteger(n)) return String(Math.round(n * 10) / 10);
  if (abs >= 10) return n.toFixed(1);
  return n.toFixed(2);
}

export function renderScientificChart(canvas, exp, v1, v2, v3, lang = 'ar', scanIndex = -1) {
  if (!canvas || !exp) return null;

  // Ultra-HD 4K supersampled chart backing buffer (2x–4x crisp gridlines & curves)
  const dpr = Math.max(2, Math.min(4, (window.devicePixelRatio || 1) * 1.5));
  const cssW = canvas.clientWidth || 360;
  const cssH = canvas.clientHeight || 270;
  const targetW = Math.round(cssW * dpr);
  const targetH = Math.round(cssH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.direction = 'ltr';
  ctx.clearRect(0, 0, cssW, cssH);

  const series = computeChartSeries(exp, v1, v2, v3, lang, 72);
  const { points, minX, maxX, minY, maxY, currentX, currentY, xLabel, xUnit, yLabel } = series;

  const padL = 44;
  const padR = 16;
  const padT = 22;
  const padB = 34;
  const plotW = Math.max(40, cssW - padL - padR);
  const plotH = Math.max(40, cssH - padT - padB);

  const toPxX = (x) => padL + ((x - minX) / (maxX - minX || 1)) * plotW;
  const toPxY = (y) => padT + plotH - ((y - minY) / (maxY - minY || 1)) * plotH;

  // 1. Recessed Dark Glass Chart Panel
  const panelGrad = ctx.createLinearGradient(0, 0, cssW, cssH);
  panelGrad.addColorStop(0, 'rgba(9, 17, 32, 0.96)');
  panelGrad.addColorStop(1, 'rgba(13, 24, 42, 0.92)');
  ctx.fillStyle = panelGrad;
  ctx.beginPath();
  ctx.roundRect(1, 1, cssW - 2, cssH - 2, 14);
  ctx.fill();

  // Subtle ambient glow inside upper right corner
  const cornerGlow = ctx.createRadialGradient(cssW * 0.85, cssH * 0.25, 8, cssW * 0.85, cssH * 0.25, cssW * 0.65);
  cornerGlow.addColorStop(0, 'rgba(52, 211, 153, 0.12)');
  cornerGlow.addColorStop(0.6, 'rgba(56, 189, 248, 0.04)');
  cornerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = cornerGlow;
  ctx.beginPath();
  ctx.roundRect(1, 1, cssW - 2, cssH - 2, 14);
  ctx.fill();

  // 2. Coordinate Grid (5 vertical x 5 horizontal lines)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.13)';
  ctx.lineWidth = 1;
  const gridDivs = 4;
  for (let i = 0; i <= gridDivs; i++) {
    const gx = padL + (plotW * i) / gridDivs;
    const gy = padT + (plotH * i) / gridDivs;
    ctx.beginPath();
    ctx.moveTo(gx, padT);
    ctx.lineTo(gx, padT + plotH);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(padL, gy);
    ctx.lineTo(padL + plotW, gy);
    ctx.stroke();
  }

  // Crisp axes borders
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(padL, padT, plotW, plotH);

  // 3. Y-axis & X-axis numeric ticks (strictly LTR)
  ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
  ctx.font = '600 10px monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 2; i++) {
    const frac = i / 2;
    const yVal = minY + (maxY - minY) * frac;
    const py = padT + plotH - frac * plotH;
    ctx.fillText(formatAxisNum(yVal), padL - 6, py);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let i = 0; i <= 2; i++) {
    const frac = i / 2;
    const xVal = minX + (maxX - minX) * frac;
    const px = padL + frac * plotW;
    ctx.fillText(formatAxisNum(xVal), px, padT + plotH + 5);
  }

  // Axis Titles (Y at top-left, X at bottom-center)
  ctx.fillStyle = '#7dd3fc';
  ctx.font = '700 10.5px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(String(yLabel).slice(0, 26), padL + 4, 6);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 10px sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  const xFull = xUnit ? `${xLabel} (${xUnit})` : xLabel;
  ctx.fillText(String(xFull).slice(0, 32), padL + plotW, cssH - 4);

  // Clip plot region for curve + area fill
  ctx.save();
  ctx.beginPath();
  ctx.rect(padL, padT, plotW, plotH);
  ctx.clip();

  // 4. Translucent Gradient Area Under the Curve
  if (points.length > 1) {
    const areaGrad = ctx.createLinearGradient(padL, padT + plotH, padL + plotW, padT);
    areaGrad.addColorStop(0, 'rgba(59, 130, 246, 0.04)');
    areaGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
    areaGrad.addColorStop(1, 'rgba(52, 211, 153, 0.24)');

    ctx.beginPath();
    ctx.moveTo(toPxX(points[0].x), padT + plotH);
    for (let i = 0; i < points.length; i++) {
      ctx.lineTo(toPxX(points[i].x), toPxY(points[i].y));
    }
    ctx.lineTo(toPxX(points[points.length - 1].x), padT + plotH);
    ctx.closePath();
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // 5. Glowing Neon Scientific Curve (Blue -> Cyan -> Emerald)
    const lineGrad = ctx.createLinearGradient(padL, padT + plotH, padL + plotW, padT);
    lineGrad.addColorStop(0, '#60a5fa');
    lineGrad.addColorStop(0.45, '#38bdf8');
    lineGrad.addColorStop(1, '#34d399');

    // Outer soft bloom pass
    ctx.save();
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 7.5;
    ctx.globalAlpha = 0.22;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    points.forEach((p, idx) => {
      const px = toPxX(p.x);
      const py = toPxY(p.y);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();

    // Crisp luminous core curve
    ctx.save();
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    points.forEach((p, idx) => {
      const px = toPxX(p.x);
      const py = toPxY(p.y);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();
  }

  // 6. Dashed Crosshairs at Live Operating Point (currentX, currentY)
  const dotX = Math.max(padL, Math.min(padL + plotW, toPxX(currentX)));
  const dotY = Math.max(padT, Math.min(padT + plotH, toPxY(currentY)));

  ctx.save();
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(dotX, padT);
  ctx.lineTo(dotX, padT + plotH);
  ctx.moveTo(padL, dotY);
  ctx.lineTo(padL + plotW, dotY);
  ctx.stroke();
  ctx.restore();

  // 7. Glowing Live Operating Point Orb
  const halo = ctx.createRadialGradient(dotX, dotY, 2, dotX, dotY, 20);
  halo.addColorStop(0, 'rgba(94, 234, 212, 0.95)');
  halo.addColorStop(0.45, 'rgba(56, 189, 248, 0.42)');
  halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(dotX, dotY, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5eead4';
  ctx.beginPath();
  ctx.arc(dotX, dotY, 6.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(dotX - 1.4, dotY - 1.4, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // 7B. Optional Live Audio-Graph Sonification Scan Beam (synced to stereo sweep!)
  if (Number.isInteger(scanIndex) && scanIndex >= 0 && scanIndex < points.length) {
    const sp = points[scanIndex];
    const sx = toPxX(sp.x);
    const sy = toPxY(sp.y);
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(sx, padT);
    ctx.lineTo(sx, padT + plotH);
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(sx, sy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore(); // end plot clip

  // Outer luminous glass rim
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(1, 1, cssW - 2, cssH - 2, 14);
  ctx.stroke();

  ctx.restore();
  return series;
}
