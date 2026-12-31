/**
 * Radiant Futuristic Space-Lab Molecular Background Canvas (#bgCanvas)
 * Glossy Sci-Fi Glass Aesthetic:
 * - Deep cosmic teal-indigo nebula + sweeping iridescent aurora glow waves
 * - Out-of-focus glowing depth bokeh orbs shining through frosted glass cards
 * - Crisp luminous molecular constellation networks with live gliding energy pulses
 * - Twinkling 4-point diamond starlight sparkles for premium glossy depth
 * - Always renders a rich static frame under prefers-reduced-motion (only hides in high-contrast).
 */

export function initBgCanvas(canvasId = 'bgCanvas') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  let width = 0;
  let height = 0;
  let rafId = null;
  let paused = false;
  let globalTick = 0;

  const NODE_COLORS = ['#7dd3fc', '#38bdf8', '#a5b4fc', '#5eead4', '#c084fc', '#ffffff'];
  const nodes = [];
  const bokehOrbs = [];
  const sparkles = [];

  function seedScene() {
    nodes.length = 0;
    bokehOrbs.length = 0;
    sparkles.length = 0;

    // 1. Vibrant Glowing Depth Bokeh Orbs & Aurora Nebulae
    const orbSpecs = [
      { rx: 0.08, ry: 0.18, r: 240, col: 'rgba(14, 165, 233, 0.30)' },
      { rx: 0.15, ry: 0.78, r: 260, col: 'rgba(45, 212, 191, 0.28)' },
      { rx: 0.90, ry: 0.22, r: 250, col: 'rgba(99, 102, 241, 0.28)' },
      { rx: 0.86, ry: 0.80, r: 270, col: 'rgba(168, 85, 247, 0.26)' },
      { rx: 0.50, ry: 0.44, r: 320, col: 'rgba(56, 189, 248, 0.15)' },
      { rx: 0.06, ry: 0.54, r: 72,  col: 'rgba(125, 211, 252, 0.34)' },
      { rx: 0.94, ry: 0.50, r: 76,  col: 'rgba(192, 132, 252, 0.30)' },
      { rx: 0.26, ry: 0.92, r: 84,  col: 'rgba(52, 211, 153, 0.28)' },
      { rx: 0.74, ry: 0.90, r: 78,  col: 'rgba(56, 189, 248, 0.28)' }
    ];
    orbSpecs.forEach((o, i) => {
      bokehOrbs.push({
        x: o.rx * width,
        y: o.ry * height,
        r: o.r,
        col: o.col,
        phase: i * 0.9
      });
    });

    // 2. Luminous Molecular Constellation Nodes (scales cleanly up to 4K 3840x2160)
    const count = Math.min(120, Math.max(52, Math.floor((width * height) / 18000)));
    for (let i = 0; i < count; i++) {
      let x = Math.random() * width;
      let y = Math.random() * height;
      if (i < count * 0.24) {
        x = Math.random() * width * 0.22;
      } else if (i < count * 0.48) {
        x = width * (0.78 + Math.random() * 0.22);
      } else if (i < count * 0.62) {
        y = height * (0.65 + Math.random() * 0.35);
      }

      nodes.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: 2.3 + Math.random() * 3.8,
        color: NODE_COLORS[i % NODE_COLORS.length],
        phase: Math.random() * Math.PI * 2,
        hasOrbit: i % 5 === 0
      });
    }

    // 3. Twinkling 4-Point Diamond Starlight Sparkles (scales cleanly up to 4K)
    const spCount = Math.min(58, Math.max(24, Math.floor(width / 38)));
    for (let i = 0; i < spCount; i++) {
      sparkles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 4 + Math.random() * 7,
        speed: 0.025 + Math.random() * 0.035,
        phase: Math.random() * Math.PI * 2,
        color: i % 3 === 0 ? '#7dd3fc' : (i % 3 === 1 ? '#e0f2fe' : '#d8b4fe')
      });
    }
  }

  function resize() {
    const dpr = Math.max(1.5, Math.min(3, window.devicePixelRatio || 1.5));
    width = window.innerWidth || 1280;
    height = window.innerHeight || 800;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    seedScene();
    drawScene(false);
  }

  function drawFourPointStar(x, y, size, alpha, color) {
    if (alpha <= 0.04) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.quadraticCurveTo(x, y, x + size, y);
    ctx.quadraticCurveTo(x, y, x, y + size);
    ctx.quadraticCurveTo(x, y, x - size, y);
    ctx.quadraticCurveTo(x, y, x, y - size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawScene(advance = true) {
    if (advance) globalTick += 0.012;

    // 1. Deep Luminous Cosmic Space-Lab Gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#09172b');
    grad.addColorStop(0.35, '#122847');
    grad.addColorStop(0.7, '#112241');
    grad.addColorStop(1, '#081326');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // 2. Iridescent Sweeping Aurora Light Ribbon across Deep Space
    ctx.save();
    const auroraY = height * 0.34 + Math.sin(globalTick * 0.7) * 26;
    const auroraGrad = ctx.createLinearGradient(0, auroraY - 120, width, auroraY + 120);
    auroraGrad.addColorStop(0, 'rgba(56, 189, 248, 0.0)');
    auroraGrad.addColorStop(0.25, 'rgba(56, 189, 248, 0.11)');
    auroraGrad.addColorStop(0.55, 'rgba(129, 140, 248, 0.12)');
    auroraGrad.addColorStop(0.8, 'rgba(52, 211, 153, 0.09)');
    auroraGrad.addColorStop(1, 'rgba(168, 85, 247, 0.0)');
    ctx.fillStyle = auroraGrad;
    ctx.beginPath();
    ctx.moveTo(0, auroraY + 60);
    ctx.bezierCurveTo(width * 0.32, auroraY - 110, width * 0.68, auroraY + 130, width, auroraY - 40);
    ctx.lineTo(width, auroraY + 140);
    ctx.bezierCurveTo(width * 0.68, auroraY + 250, width * 0.32, auroraY + 20, 0, auroraY + 180);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3. Subtle Holographic Micro-Grid
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 216, 255, 0.05)';
    ctx.lineWidth = 1;
    const gridStep = 64;
    ctx.beginPath();
    for (let gx = 0; gx < width; gx += gridStep) {
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
    }
    for (let gy = 0; gy < height; gy += gridStep) {
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
    }
    ctx.stroke();
    ctx.restore();

    // 4. Soft Glowing Nebula & Depth Bokeh Orbs
    for (let i = 0; i < bokehOrbs.length; i++) {
      const o = bokehOrbs[i];
      if (advance) o.phase += 0.009;
      const driftX = Math.sin(o.phase) * 10;
      const driftY = Math.cos(o.phase * 0.8) * 8;
      const rg = ctx.createRadialGradient(o.x + driftX, o.y + driftY, 4, o.x + driftX, o.y + driftY, o.r);
      rg.addColorStop(0, o.col);
      rg.addColorStop(1, 'rgba(9, 23, 43, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(o.x + driftX, o.y + driftY, o.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Crisp Luminous Molecular Constellation Bond Lines + Gliding Energy Pulses
    const maxDist = 212;
    let pulseEdgeIdx = 0;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      if (advance) {
        a.x += a.vx;
        a.y += a.vy;
        a.phase += 0.018;
        if (a.x < -30) a.x = width + 30;
        else if (a.x > width + 30) a.x = -30;
        if (a.y < -30) a.y = height + 30;
        else if (a.y > height + 30) a.y = -30;
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < maxDist * maxDist) {
          const ratio = 1 - Math.sqrt(distSq) / maxDist;
          const alpha = ratio * 0.48;
          ctx.strokeStyle = `rgba(176, 232, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.85 + ratio * 1.0;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          // Gliding luminous energy bead along selected constellation edges
          pulseEdgeIdx++;
          if (pulseEdgeIdx % 7 === 0 && ratio > 0.28) {
            const t = (globalTick * 0.85 + pulseEdgeIdx * 0.37) % 1;
            const px = a.x + (b.x - a.x) * t;
            const py = a.y + (b.y - a.y) * t;
            ctx.save();
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 10;
            ctx.globalAlpha = ratio * 0.9;
            ctx.beginPath();
            ctx.arc(px, py, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }
    }

    // 6. Glowing Constellation Spheres & Atomic Rings
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const pulse = 0.78 + Math.sin(a.phase) * 0.22;

      if (a.hasOrbit) {
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.phase * 0.35);
        ctx.strokeStyle = 'rgba(148, 226, 255, 0.32)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, a.r * 5.5, a.r * 2.2, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const halo = ctx.createRadialGradient(a.x, a.y, 0.5, a.x, a.y, a.r * 6.0);
      halo.addColorStop(0, a.color);
      halo.addColorStop(0.35, 'rgba(56, 189, 248, 0.32)');
      halo.addColorStop(1, 'rgba(9, 23, 43, 0)');
      ctx.globalAlpha = 0.72 * pulse;
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r * 6.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.96 * pulse;
      ctx.fillStyle = a.color;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(a.x - a.r * 0.24, a.y - a.r * 0.24, a.r * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Twinkling 4-Point Diamond Starlight Sparkles
    for (let i = 0; i < sparkles.length; i++) {
      const s = sparkles[i];
      if (advance) s.phase += s.speed;
      const tw = Math.pow(0.5 + 0.5 * Math.sin(s.phase), 2.2);
      drawFourPointStar(s.x, s.y, s.size * (0.65 + 0.45 * tw), 0.15 + 0.80 * tw, s.color);
    }

    ctx.globalAlpha = 1;
  }

  function renderLoop() {
    if (paused) return;
    drawScene(true);
    rafId = requestAnimationFrame(renderLoop);
  }

  function syncPauseState() {
    const isHighContrast = document.body.classList.contains('high-contrast');
    const isReduced = Boolean(reducedMotionQuery.matches);
    paused = isHighContrast || isReduced;

    if (isHighContrast) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      canvas.style.display = 'none';
      return;
    }

    canvas.style.display = 'block';
    if (isReduced) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      drawScene(false);
    } else if (rafId === null) {
      rafId = requestAnimationFrame(renderLoop);
    }
  }

  resize();
  window.addEventListener('resize', resize);

  const observer = new MutationObserver(() => syncPauseState());
  observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', syncPauseState);
  }

  syncPauseState();

  return {
    isPaused: () => paused,
    syncPauseState,
    destroy: () => {
      paused = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
    }
  };
}
