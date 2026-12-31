/**
 * Spatial Web Audio Engine (engine/audioEngine.js)
 * - Web Audio API PannerNode for stereo left/right spatial positioning.
 * - Automatic Audio Ducking: lowers sound effects by 70% (gain = 0.30)
 *   whenever speakText() is actively speaking, then restores smoothly.
 */

let audioCtx = null;
let sfxMasterGain = null;
let isDucked = false;
let speechEpoch = 0;
const stopAudioListeners = new Set();

const NORMAL_SFX_GAIN = 1.0;
const DUCKED_SFX_GAIN = 0.30; // 70% attenuation while TTS is active

export function getSpeechEpoch() {
  return speechEpoch;
}

export function bumpSpeechEpoch() {
  speechEpoch += 1;
  return speechEpoch;
}

export function onStopAllAudio(cb) {
  if (typeof cb === 'function') stopAudioListeners.add(cb);
  return () => stopAudioListeners.delete(cb);
}

/**
 * Single unified audio/TTS kill switch (Single-Voice Lock).
 * Cancels Web Speech API, increments speechEpoch to invalidate pending timers/queues,
 * pauses any active lesson <audio>/<video> elements, and restores SFX ducking.
 */
let activeSonifyRaf = null;
let activeSonifyOsc = null;
let activeSonifyGain = null;

export function stopGraphSonification() {
  if (activeSonifyRaf !== null) {
    cancelAnimationFrame(activeSonifyRaf);
    activeSonifyRaf = null;
  }
  if (activeSonifyOsc) {
    try { activeSonifyOsc.stop(); } catch (_) {}
    try { activeSonifyOsc.disconnect(); } catch (_) {}
    activeSonifyOsc = null;
  }
  if (activeSonifyGain) {
    try { activeSonifyGain.disconnect(); } catch (_) {}
    activeSonifyGain = null;
  }
}

export function stopAllAudio() {
  stopGraphSonification();
  speechEpoch += 1;
  setSpeechDucking(false);

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }

  if (typeof document !== 'undefined') {
    document.querySelectorAll('audio, video').forEach((media) => {
      try {
        if (!media.paused) media.pause();
      } catch (_) {}
    });
  }

  stopAudioListeners.forEach((cb) => {
    try { cb(speechEpoch); } catch (_) {}
  });

  return speechEpoch;
}

export function ensureAudioCtx() {
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
    sfxMasterGain = audioCtx.createGain();
    sfxMasterGain.gain.value = isDucked ? DUCKED_SFX_GAIN : NORMAL_SFX_GAIN;
    sfxMasterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Enable or disable 70% Audio Ducking on all sound effects while TTS speaks.
 */
export function setSpeechDucking(active) {
  isDucked = Boolean(active);
  if (!audioCtx || !sfxMasterGain) return;
  const now = audioCtx.currentTime;
  const target = isDucked ? DUCKED_SFX_GAIN : NORMAL_SFX_GAIN;
  try {
    sfxMasterGain.gain.cancelScheduledValues(now);
    sfxMasterGain.gain.setTargetAtTime(target, now, 0.04);
  } catch (_) {
    sfxMasterGain.gain.value = target;
  }
}

export function isDuckingActive() {
  return isDucked;
}

export function getMasterSfxGainValue() {
  return isDucked ? DUCKED_SFX_GAIN : NORMAL_SFX_GAIN;
}

/**
 * Create a Web Audio API PannerNode positioned in stereo space (-1 left .. +1 right).
 */
export function createSpatialPanner(ctx, pan = 0) {
  const clamped = Math.max(-1, Math.min(1, Number(pan) || 0));
  if (typeof ctx.createPanner === 'function') {
    const panner = ctx.createPanner();
    panner.panningModel = 'equalpower';
    panner.distanceModel = 'inverse';
    panner.refDistance = 1;
    panner.maxDistance = 10;
    panner.rolloffFactor = 1;
    const x = clamped * 2.5;
    const z = -Math.sqrt(Math.max(0.05, 1 - clamped * clamped * 0.5));
    if (panner.positionX && typeof panner.positionX.setValueAtTime === 'function') {
      panner.positionX.setValueAtTime(x, ctx.currentTime);
      panner.positionY.setValueAtTime(0, ctx.currentTime);
      panner.positionZ.setValueAtTime(z, ctx.currentTime);
    } else if (typeof panner.setPosition === 'function') {
      panner.setPosition(x, 0, z);
    }
    return panner;
  }
  return null;
}

export function updateSpatialMeterUI(pan = 0, duration = 0.35) {
  const clamped = Math.max(-1, Math.min(1, Number(pan) || 0));
  const readout = document.getElementById('spatialPanReadout');
  const meter = document.getElementById('spatialAudioMeter');
  if (readout) {
    if (clamped < -0.15) readout.textContent = `L ${Math.round(Math.abs(clamped) * 100)}%`;
    else if (clamped > 0.15) readout.textContent = `R ${Math.round(clamped * 100)}%`;
    else readout.textContent = 'CENTER';
  }
  if (meter && !isDucked) {
    meter.classList.add('active');
    setTimeout(() => {
      if (!isDucked) meter.classList.remove('active');
    }, Math.max(180, duration * 1000));
  }
}

/**
 * Play a spatially panned pure tone through PannerNode + duckable master SFX bus.
 * @param {number} freq Frequency in Hz
 * @param {number} duration Duration in seconds
 * @param {number} pan Stereo pan from -1 (left) to +1 (right), default 0 (center)
 */
export function playTone(freq, duration = 0.35, pan = 0) {
  updateSpatialMeterUI(pan, duration);
  try {
    const ctx = ensureAudioCtx();
    if (!ctx || !sfxMasterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const envGain = ctx.createGain();
    const panner = createSpatialPanner(ctx, pan);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(Math.max(80, Math.min(1800, Number(freq) || 440)), now);

    envGain.gain.setValueAtTime(0.18, now);
    envGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(envGain);
    if (panner) {
      envGain.connect(panner);
      panner.connect(sfxMasterGain);
    } else {
      envGain.connect(sfxMasterGain);
    }

    const vis = document.getElementById('audioVis');
    if (vis && !isDucked) {
      vis.classList.add('active');
      setTimeout(() => {
        if (!isDucked) vis.classList.remove('active');
      }, duration * 1000);
    }

    osc.start(now);
    osc.stop(now + duration + 0.01);
  } catch (_) {}
}

/**
 * Play distinct spatially panned scientific sensory effects routed through ducking bus.
 */
export function playSensoryEffect(type, intensity = 0.5, pan = 0) {
  updateSpatialMeterUI(pan, 0.28);
  try {
    const ctx = ensureAudioCtx();
    if (!ctx || !sfxMasterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const envGain = ctx.createGain();
    const panner = createSpatialPanner(ctx, pan);

    osc.connect(envGain);
    if (panner) {
      envGain.connect(panner);
      panner.connect(sfxMasterGain);
    } else {
      envGain.connect(sfxMasterGain);
    }

    const norm = Math.max(0, Math.min(1, Number(intensity) || 0.5));

    if (type === 'drop') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
      envGain.gain.setValueAtTime(0.16, now);
      envGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.095);
    } else if (type === 'chime') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.14);
      envGain.gain.setValueAtTime(0.2, now);
      envGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.start(now);
      osc.stop(now + 0.44);
    } else if (type === 'bubble') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520 + norm * 260, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.06);
      envGain.gain.setValueAtTime(0.12, now);
      envGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.075);
    } else if (type === 'seismic') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(55 + norm * 45, now);
      envGain.gain.setValueAtTime(0.14 + norm * 0.1, now);
      envGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.30);
    } else if (type === 'hum') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140 + norm * 380, now);
      envGain.gain.setValueAtTime(0.14, now);
      envGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.20);
    } else if (type === 'alert') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(310, now + 0.11);
      envGain.gain.setValueAtTime(0.14, now);
      envGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
    } else {
      playTone(300 + norm * 400, 0.16, pan);
    }
  } catch (_) {}
}

/**
 * Crisp subtle directional navigation tick for blind D-Pad / keyboard focus movement.
 */
export function playNavTick(pan = 0) {
  try {
    const ctx = ensureAudioCtx();
    if (!ctx || !sfxMasterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const panner = createSpatialPanner(ctx, pan);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pan < 0 ? 520 : (pan > 0 ? 640 : 580), now);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(g);
    if (panner) {
      g.connect(panner);
      panner.connect(sfxMasterGain);
    } else {
      g.connect(sfxMasterGain);
    }
    osc.start(now);
    osc.stop(now + 0.05);
  } catch (_) {}
}

/**
 * Spatial Audio Graph Sonification:
 * Sweeps across the true mathematical curve (Left -> Right stereo pan) while pitch tracks Y-value.
 * Fires a harmonic chime + haptic callback right as the sweep crosses the current operating point!
 */
export function playGraphSonification(series, { durationMs = 2200, onProgress = null, onCurrentCross = null, onDone = null } = {}) {
  if (!series || !Array.isArray(series.points) || series.points.length < 2) {
    onDone?.();
    return;
  }

  const epoch = stopAllAudio();
  const pts = series.points;
  const minY = Number.isFinite(series.minY) ? series.minY : 0;
  const maxY = Number.isFinite(series.maxY) && series.maxY > minY ? series.maxY : minY + 1;
  const minX = Number.isFinite(series.minX) ? series.minX : pts[0].x;
  const maxX = Number.isFinite(series.maxX) && series.maxX > minX ? series.maxX : minX + 1;
  const curFrac = Math.max(0, Math.min(1, (series.currentX - minX) / (maxX - minX)));

  let ctx = null;
  let osc = null;
  let gain = null;
  let panner = null;

  try {
    ctx = ensureAudioCtx();
    if (ctx && sfxMasterGain) {
      osc = ctx.createOscillator();
      gain = ctx.createGain();
      panner = createSpatialPanner(ctx, -0.9);
      osc.type = 'sine';
      const now = ctx.currentTime;
      const y0Norm = Math.max(0, Math.min(1, (pts[0].y - minY) / (maxY - minY)));
      osc.frequency.setValueAtTime(220 + y0Norm * 660, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.06);

      osc.connect(gain);
      if (panner) {
        gain.connect(panner);
        panner.connect(sfxMasterGain);
      } else {
        gain.connect(sfxMasterGain);
      }
      osc.start(now);
      activeSonifyOsc = osc;
      activeSonifyGain = gain;
    }
  } catch (_) {}

  let startTs = null;
  let crossedCurrent = false;

  const tick = (nowTs) => {
    if (epoch !== getSpeechEpoch()) {
      stopGraphSonification();
      onDone?.();
      return;
    }

    if (startTs === null) startTs = nowTs;
    const elapsed = Math.max(0, nowTs - startTs);
    const t = Math.max(0, Math.min(1, elapsed / durationMs));
    const idx = Math.max(0, Math.min(pts.length - 1, Math.floor(t * (pts.length - 1))));
    const p = pts[idx];
    if (!p) {
      stopGraphSonification();
      onDone?.();
      return;
    }
    const yNorm = Math.max(0, Math.min(1, (p.y - minY) / (maxY - minY)));
    const freq = 220 + yNorm * 660;
    const pan = -0.9 + t * 1.8;

    updateSpatialMeterUI(pan, 0.12);

    if (ctx && osc) {
      try {
        osc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.02);
        if (panner && panner.positionX && typeof panner.positionX.setTargetAtTime === 'function') {
          const xPos = pan * 2.5;
          const zPos = -Math.sqrt(Math.max(0.05, 1 - pan * pan * 0.5));
          panner.positionX.setTargetAtTime(xPos, ctx.currentTime, 0.02);
          panner.positionZ.setTargetAtTime(zPos, ctx.currentTime, 0.02);
        }
      } catch (_) {}
    }

    if (!crossedCurrent && t >= curFrac) {
      crossedCurrent = true;
      playSensoryEffect('chime', 0.65, pan);
      onCurrentCross?.(p, pan);
    }

    onProgress?.(idx, p, t);

    if (t < 1) {
      activeSonifyRaf = requestAnimationFrame(tick);
    } else {
      if (ctx && gain) {
        try {
          gain.gain.setTargetAtTime(0.001, ctx.currentTime, 0.03);
        } catch (_) {}
      }
      setTimeout(() => {
        stopGraphSonification();
        onDone?.();
      }, 90);
    }
  };

  activeSonifyRaf = requestAnimationFrame(tick);
}
