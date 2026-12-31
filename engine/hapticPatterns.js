/**
 * Scientific PlayStation & Mobile Haptic Patterns (engine/hapticPatterns.js)
 * Distinct dual-rumble patterns tailored to physical phenomena:
 * - 'boiling' / 'bubbles': rapid rhythmic light-to-medium pulses (boiling, O2 bubbles, effervescence)
 * - 'rising': escalating 3-stage ramp (heat, voltage, current, biological growth)
 * - 'jolt': sharp high-impact reaction/alert impulse (equivalence, threshold, warnings, strong quake)
 * - 'soft': gentle tactile detent for UI and slider ticks
 */

let activeTimers = [];

function clearPendingPulses() {
  activeTimers.forEach(id => clearTimeout(id));
  activeTimers = [];
}

function getActiveGamepad() {
  if (!navigator.getGamepads) return null;
  const pads = navigator.getGamepads();
  for (let i = 0; i < pads.length; i++) {
    if (pads[i] && pads[i].connected) return pads[i];
  }
  return null;
}

export function triggerCustomRumble(strongMag, weakMag, dur = 160) {
  const s = Math.min(1, Math.max(0, Number(strongMag) || 0));
  const w = Math.min(1, Math.max(0, Number(weakMag) || 0));
  const duration = Math.max(25, Math.min(600, Math.round(Number(dur) || 120)));

  if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
    try { navigator.vibrate(duration); } catch (_) {}
  }

  const gp = getActiveGamepad();
  if (gp && gp.vibrationActuator && typeof gp.vibrationActuator.playEffect === 'function') {
    try {
      const p = gp.vibrationActuator.playEffect('dual-rumble', {
        duration,
        strongMagnitude: s,
        weakMagnitude: w
      });
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {}
  }
}

export const HAPTIC_PATTERNS = {
  boiling: (intensity = 0.6) => {
    const n = Math.max(0.25, Math.min(1, intensity));
    return {
      vibrate: [45, 50, 45, 50, 60],
      steps: [
        { delay: 0, dur: 50, strong: 0.12 * n, weak: 0.55 * n },
        { delay: 95, dur: 50, strong: 0.18 * n, weak: 0.72 * n },
        { delay: 190, dur: 65, strong: 0.24 * n, weak: 0.85 * n }
      ]
    };
  },
  bubbles: (intensity = 0.55) => HAPTIC_PATTERNS.boiling(intensity),

  rising: (intensity = 0.7) => {
    const n = Math.max(0.3, Math.min(1, intensity));
    return {
      vibrate: [60, 35, 80, 35, 110],
      steps: [
        { delay: 0, dur: 70, strong: 0.22 * n, weak: 0.25 * n },
        { delay: 95, dur: 85, strong: 0.52 * n, weak: 0.48 * n },
        { delay: 205, dur: 115, strong: 0.88 * n, weak: 0.72 * n }
      ]
    };
  },

  jolt: (intensity = 0.9) => {
    const n = Math.max(0.5, Math.min(1, intensity));
    return {
      vibrate: [130, 40, 75],
      steps: [
        { delay: 0, dur: 135, strong: 0.96 * n, weak: 0.82 * n },
        { delay: 170, dur: 75, strong: 0.45 * n, weak: 0.55 * n }
      ]
    };
  },

  soft: (intensity = 0.35) => {
    const n = Math.max(0.15, Math.min(1, intensity));
    return {
      vibrate: [55],
      steps: [
        { delay: 0, dur: 65, strong: 0.22 * n, weak: 0.32 * n }
      ]
    };
  }
};

/**
 * Execute a named scientific haptic pattern or boolean strong/soft fallback.
 * @param {string|boolean} pattern 'boiling' | 'bubbles' | 'rising' | 'jolt' | 'soft' | boolean
 * @param {number} intensity Normalized intensity 0..1
 */
export function triggerRumble(pattern = false, intensity = 0.65) {
  const key = typeof pattern === 'string'
    ? (HAPTIC_PATTERNS[pattern] ? pattern : 'soft')
    : (pattern ? 'jolt' : 'soft');

  const spec = HAPTIC_PATTERNS[key](intensity);
  clearPendingPulses();

  if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
    try { navigator.vibrate(spec.vibrate); } catch (_) {}
  }

  const gp = getActiveGamepad();
  if (gp && gp.vibrationActuator && typeof gp.vibrationActuator.playEffect === 'function') {
    spec.steps.forEach(step => {
      const tid = setTimeout(() => {
        try {
          const p = gp.vibrationActuator.playEffect('dual-rumble', {
            duration: step.dur,
            strongMagnitude: Math.min(1, Math.max(0, step.strong)),
            weakMagnitude: Math.min(1, Math.max(0, step.weak))
          });
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
      }, step.delay);
      activeTimers.push(tid);
    });
  }
  return key;
}

/**
 * Select the most scientifically appropriate haptic pattern for an experiment evaluation.
 */
export function resolveScientificPattern(exp, evalResult) {
  if (!exp || !evalResult) return 'soft';
  if (evalResult.milestone || evalResult.isAlert) return 'jolt';

  const eng = exp.engine || '';
  const type = exp.engineType || '';

  if (eng === 'photo' || eng === 'states' || eng === 'solubility' || eng === 'titration' || eng === 'mitosis' || eng === 'micro') {
    return 'boiling';
  }
  if (eng === 'plates' || eng === 'collision' || eng === 'safety' || eng === 'neuron') {
    return 'jolt';
  }
  if (eng === 'ohm' || eng === 'capacitor' || eng === 'magnetism' || eng === 'thermo' || eng === 'gas' || eng === 'enzyme' || eng === 'climate' || eng === 'renewable' || type === 'circuit' || type === 'growth') {
    return 'rising';
  }
  return 'soft';
}
