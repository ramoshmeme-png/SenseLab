/**
 * Wired USB PS4 / DualShock 4 & Third-Party Compatible Gamepad Engine (engine/gamepad.js)
 * Rebuilt cleanly from scratch:
 * - Single requestAnimationFrame polling loop (cancels any prior loop ID on re-init).
 * - Defensive reading for both standard (`mapping === 'standard'`) and non-standard USB controllers.
 * - Safe rumble wrapper with capability check + try/catch (never throws on non-rumble pads).
 * - Strict rising-edge triggering (`pressed && !wasPressed`) + per-button cooldowns
 *   (250ms minimum; 400ms for Save Reading X and Experiment Switching L1/R1) -> zero duplicate saves!
 * - Analog stick deadzone = 0.22; Right Stick slider movement throttled cleanly (90ms/tick).
 * - D-Pad / Left Stick focus navigation with initial tap + 400ms hold-repeat.
 * - Live controller telemetry snapshot for the Settings modal Live Controller Tester.
 *
 * Conflict-Free PS4 Button Map:
 * - D-Pad (12..15) / Left Stick (axes 0,1): Move focus between interactive controls / navigate
 * - Right Stick (axis 2, Left/Right): Adjust active experiment slider smoothly
 * - X (Cross, 0): Activate focused button — OR save exactly 1 reading to Lab Notebook when slider/canvas focused
 * - O (Circle, 1): Close floating AI Assistant / Settings modal if open; otherwise apply Optimal preset / back
 * - Square (2): Read current result & vibrate (Read Result & Vibrate)
 * - Triangle (3): Toggle Floating AI Assistant popup (open / close)
 * - L1 (4) / R1 (5): Previous / Next experiment (strictly 1 step per press, 400ms cooldown)
 * - L2 (6) / R2 (7): Switch active slider variable (cycle experiment sliders)
 * - Share (8): Toggle language (AR / EN)
 * - Options (9): Toggle Lab Notebook open / closed
 * - L3 (10): Focus & Read Challenge Question
 * - R3 (11): Toggle Microphone voice input (laptop mic or wired headset)
 */

import { speakText, triggerRumble } from './sensory.js';
import { playNavTick } from './audioEngine.js';

export const STICK_DEADZONE = 0.22;

const DEFAULT_COOLDOWN_MS = 250;
const HEAVY_COOLDOWN_MS = 400; // X (Save Reading) & L1/R1 (Experiment Switch)
const SLIDER_TICK_MS = 90;
const NAV_HOLD_DELAY_MS = 400;
const NAV_HOLD_REPEAT_MS = 180;

let activeHandlers = null;
let rafId = null;
let listenersBound = false;
let activeSliderIndex = 0; // 0 => #slider1, 1 => #slider2

// Per-gamepad previous button states for strict rising-edge detection
const prevButtonsByPad = new Map();
// Per-logical-button last fired timestamp
const lastFiredByBtn = new Map();
// Hold-repeat tracking for D-Pad / Left Stick navigation
const navHoldState = { dir: null, startedAt: 0, lastRepeatAt: 0 };
let lastSliderTickAt = 0;
let lastConnectedPadId = null;
let latestSnapshot = {
  connected: false,
  index: -1,
  id: '',
  mapping: '',
  buttons: new Array(16).fill(false),
  axes: [0, 0, 0, 0],
  rumbleSupported: false
};
const testerSubscribers = new Set();

function isButtonDown(btn) {
  if (!btn) return false;
  if (typeof btn === 'number') return btn > 0.5;
  return Boolean(btn.pressed) || (typeof btn.value === 'number' && btn.value > 0.5);
}

/**
 * Safely normalize raw gamepad buttons & axes across both `standard` and common
 * third-party / non-standard USB PS4 controllers without ever throwing.
 */
function readNormalizedPad(gp) {
  const rawBtns = gp && gp.buttons ? gp.buttons : [];
  const rawAxes = gp && gp.axes ? gp.axes : [];
  const isStandard = gp && gp.mapping === 'standard';

  const getRawBtn = (idx) => (idx >= 0 && idx < rawBtns.length ? isButtonDown(rawBtns[idx]) : false);
  const getRawAxis = (idx) => {
    if (idx < 0 || idx >= rawAxes.length) return 0;
    const v = Number(rawAxes[idx]);
    return Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0;
  };

  const buttons = new Array(16).fill(false);

  if (isStandard || rawBtns.length >= 16) {
    for (let i = 0; i < 16; i++) {
      buttons[i] = getRawBtn(i);
    }
  } else {
    // Common non-standard USB DualShock 4 HID mapping fallback:
    // 0:Square, 1:Cross, 2:Circle, 3:Triangle, 4:L1, 5:R1, 6:L2, 7:R2, 8:Share, 9:Options, 10:L3, 11:R3
    buttons[0] = getRawBtn(1); // Cross
    buttons[1] = getRawBtn(2); // Circle
    buttons[2] = getRawBtn(0); // Square
    buttons[3] = getRawBtn(3); // Triangle
    for (let i = 4; i <= 11; i++) {
      buttons[i] = getRawBtn(i);
    }
    // Check D-pad POV hat on axis 9 if buttons 12..15 are absent
    if (rawAxes.length > 9) {
      const hat = getRawAxis(9);
      if (hat <= 1.05 && hat >= -1.05) {
        // Standard HID hat values: -1.0 Up, -0.43 Right, 0.14 Down, 0.71 Left
        if (Math.abs(hat - (-1.0)) < 0.2) buttons[12] = true;
        else if (Math.abs(hat - (-0.43)) < 0.2) buttons[15] = true;
        else if (Math.abs(hat - 0.14) < 0.2) buttons[13] = true;
        else if (Math.abs(hat - 0.71) < 0.2) buttons[14] = true;
      }
    }
  }

  const lx = getRawAxis(0);
  const ly = getRawAxis(1);
  // Some third-party PS4 pads map Right Stick X to axis 2 and Y to axis 5 (or 3)
  const rx = getRawAxis(2);
  const ry = rawAxes.length > 3 ? getRawAxis(3) : 0;

  return {
    buttons,
    axes: [lx, ly, rx, ry],
    rumbleSupported: Boolean(gp && gp.vibrationActuator && typeof gp.vibrationActuator.playEffect === 'function')
  };
}

/**
 * Capability-checked, try/catch-guarded rumble call for wired USB PS4 & compatible pads.
 */
export function safeGamepadRumble(gp, strongMagnitude = 0.4, weakMagnitude = 0.4, duration = 120) {
  try {
    if (!gp || !gp.vibrationActuator || typeof gp.vibrationActuator.playEffect !== 'function') {
      return false;
    }
    const res = gp.vibrationActuator.playEffect('dual-rumble', {
      duration: Math.max(25, Math.min(500, Math.round(Number(duration) || 120))),
      strongMagnitude: Math.max(0, Math.min(1, Number(strongMagnitude) || 0)),
      weakMagnitude: Math.max(0, Math.min(1, Number(weakMagnitude) || 0))
    });
    if (res && typeof res.catch === 'function') {
      res.catch(() => {});
    }
    return true;
  } catch (_) {
    return false;
  }
}

export function getControllerSnapshot() {
  return latestSnapshot;
}

export function subscribeControllerTester(fn) {
  if (typeof fn === 'function') testerSubscribers.add(fn);
  return () => testerSubscribers.delete(fn);
}

function notifyTesterSubscribers() {
  testerSubscribers.forEach((fn) => {
    try { fn(latestSnapshot); } catch (_) {}
  });
}

function updateControllerBadge(connected, lang) {
  const badge = document.getElementById('gpStatus');
  if (!badge) return;
  const isAr = lang === 'ar';
  badge.classList.toggle('connected', Boolean(connected));
  if (connected) {
    badge.dataset.connected = '1';
    badge.textContent = isAr ? '🎮 يد التحكم متصلة' : '🎮 Controller Connected';
  } else {
    delete badge.dataset.connected;
    badge.textContent = isAr ? '🎮 يد التحكم جاهزة' : '🎮 Controller Ready';
  }
}

function getFocusableElements() {
  const modal = document.getElementById('settingsModal');
  const root = modal && !modal.hidden ? modal : document;
  const candidates = Array.from(
    root.querySelectorAll('button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex="0"]')
  );
  return candidates.filter((el) => {
    if (el.classList.contains('sr-only')) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

/**
 * Generate a clear, concise spoken description for any focused interactive element
 * so a blind student can navigate 100% of SenseLab eyes-closed via PS4 controller.
 */
export function describeFocusedElement(el, lang = 'ar') {
  if (!el) return '';
  const isAr = lang === 'ar';

  if (el.tagName === 'INPUT' && el.type === 'range') {
    const label = el.getAttribute('aria-label') || el.id;
    const idx = el.id.replace('slider', '');
    const valText = document.getElementById(`s${idx}Val`)?.textContent?.trim() || el.value;
    return isAr
      ? `منزلق ${label}، القيمة الحالية ${valText}. حرّك العصا اليمنى للتعديل.`
      : `${label} slider, current value ${valText}. Use Right Stick to adjust.`;
  }

  if (el.classList.contains('dept-card')) {
    const title = el.querySelector('.dept-title')?.textContent?.trim() || '';
    const count = el.querySelector('.dept-count-num')?.textContent?.trim() || '';
    return isAr
      ? `قسم ${title}، ${count}. اضغط إكس للدخول.`
      : `${title} department, ${count}. Press Cross to enter.`;
  }

  if (el.classList.contains('exp-chip')) {
    const text = el.textContent?.trim() || '';
    return isAr
      ? `تجربة ${text}. اضغط إكس لفتح المختبر.`
      : `Experiment ${text}. Press Cross to open.`;
  }

  if (el.classList.contains('master-quiz-opt')) {
    const text = el.textContent?.trim() || '';
    return isAr
      ? `خيار التحدي ${text}. اضغط إكس للاختيار.`
      : `Challenge option ${text}. Press Cross to select.`;
  }

  const aria = el.getAttribute('aria-label');
  const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
  const label = aria || txt || el.title || '';
  if (!label) return '';
  return isAr ? `${label}. اضغط إكس.` : `${label}. Press Cross.`;
}

function moveFocusByDirection(dir, lang = 'ar') {
  const items = getFocusableElements();
  if (!items.length) return;
  const active = document.activeElement;
  let idx = items.indexOf(active);
  const step = (dir === 'right' || dir === 'down') ? 1 : -1;
  if (idx === -1) {
    idx = step > 0 ? 0 : items.length - 1;
  } else {
    idx = (idx + step + items.length) % items.length;
  }
  const target = items[idx];
  if (target) {
    target.focus({ preventScroll: false });
    try { target.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
    const pan = (dir === 'left' || dir === 'up') ? -0.45 : 0.45;
    playNavTick(pan);
    const spokenDesc = describeFocusedElement(target, lang);
    if (spokenDesc) speakText(spokenDesc, lang);
  }
}

function getAvailableSliders() {
  const list = [];
  for (let i = 1; i <= 3; i++) {
    const el = document.getElementById(`slider${i}`);
    const grp = document.getElementById(`sliderGroup${i}`);
    if (el && (!grp || !grp.hidden)) list.push(el);
  }
  return list;
}

function getActiveSliderElement() {
  const sliders = getAvailableSliders();
  if (!sliders.length) return null;
  if (activeSliderIndex >= sliders.length) activeSliderIndex = 0;
  return sliders[activeSliderIndex];
}

function highlightActiveSlider() {
  for (let i = 0; i < 3; i++) {
    const el = document.getElementById(`slider${i + 1}`);
    el?.closest('.slider-group')?.classList.toggle('gp-active-slider', activeSliderIndex === i);
  }
}

function canFireButton(btnKey, cooldownMs, now) {
  const last = lastFiredByBtn.get(btnKey) || 0;
  if (now - last < cooldownMs) return false;
  lastFiredByBtn.set(btnKey, now);
  return true;
}

/**
 * Core single-frame polling step. Also exported for unit/E2E verification.
 */
export function pollGamepadFrame() {
  try {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp = null;
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) {
        gp = pads[i];
        break;
      }
    }

    const lang = activeHandlers ? activeHandlers.getLang() : 'ar';
    const isAr = lang === 'ar';

    if (!gp) {
      if (latestSnapshot.connected) {
        latestSnapshot = {
          connected: false,
          index: -1,
          id: '',
          mapping: '',
          buttons: new Array(16).fill(false),
          axes: [0, 0, 0, 0],
          rumbleSupported: false
        };
        lastConnectedPadId = null;
        updateControllerBadge(false, lang);
        notifyTesterSubscribers();
      }
      return;
    }

    const norm = readNormalizedPad(gp);
    latestSnapshot = {
      connected: true,
      index: gp.index ?? 0,
      id: String(gp.id || 'USB PS4 Controller'),
      mapping: String(gp.mapping || 'non-standard'),
      buttons: norm.buttons,
      axes: norm.axes,
      rumbleSupported: norm.rumbleSupported
    };
    notifyTesterSubscribers();

    if (lastConnectedPadId !== latestSnapshot.id) {
      lastConnectedPadId = latestSnapshot.id;
      updateControllerBadge(true, lang);
    }

    if (!activeHandlers) return;

    const now = performance.now();
    const padKey = gp.index ?? 0;
    const prev = prevButtonsByPad.get(padKey) || new Array(16).fill(false);
    const cur = norm.buttons;
    const currentExp = activeHandlers.getCurrentExp();

    const risingEdge = (idx, cooldownMs = DEFAULT_COOLDOWN_MS) => {
      if (!cur[idx] || prev[idx]) return false;
      return canFireButton(`b_${idx}`, cooldownMs, now);
    };

    // 1) D-Pad (12..15) OR Left Stick (axes 0, 1) -> Focus Navigation (tap + controlled hold repeat after 400ms)
    const [lx, ly, rx] = norm.axes;
    let navDir = null;
    if (cur[12] || ly < -STICK_DEADZONE) navDir = 'up';
    else if (cur[13] || ly > STICK_DEADZONE) navDir = 'down';
    else if (cur[14] || lx < -STICK_DEADZONE) navDir = 'left';
    else if (cur[15] || lx > STICK_DEADZONE) navDir = 'right';

    if (navDir) {
      if (navHoldState.dir !== navDir) {
        navHoldState.dir = navDir;
        navHoldState.startedAt = now;
        navHoldState.lastRepeatAt = now;
        moveFocusByDirection(navDir, lang);
        safeGamepadRumble(gp, 0.12, 0.18, 45);
      } else if (now - navHoldState.startedAt >= NAV_HOLD_DELAY_MS && now - navHoldState.lastRepeatAt >= NAV_HOLD_REPEAT_MS) {
        navHoldState.lastRepeatAt = now;
        moveFocusByDirection(navDir, lang);
      }
    } else {
      navHoldState.dir = null;
      navHoldState.startedAt = 0;
      navHoldState.lastRepeatAt = 0;
    }

    // 2) Right Stick (Left/Right, axis 2) -> Smoothly adjust active experiment slider (throttled 90ms)
    if (currentExp && Math.abs(rx) > STICK_DEADZONE && now - lastSliderTickAt >= SLIDER_TICK_MS) {
      const slider = getActiveSliderElement();
      if (slider) {
        const min = parseFloat(slider.min);
        const max = parseFloat(slider.max);
        const step = parseFloat(slider.step) || 1;
        const dir = rx > 0 ? 1 : -1;
        const mult = Math.abs(rx) > 0.78 ? 2 : 1;
        const curVal = parseFloat(slider.value);
        const nextVal = Math.min(max, Math.max(min, +(curVal + dir * step * mult).toFixed(4)));
        if (nextVal !== curVal) {
          lastSliderTickAt = now;
          slider.value = String(nextVal);
          highlightActiveSlider();
          activeHandlers.onSliderChange({ fromController: true });
        }
      }
    }

    // 3) Discrete Buttons (Strict Rising-Edge + Per-Button Cooldown — Zero Duplicates)

    // X (Cross, 0) — 400ms cooldown: Activate focused button OR save EXACTLY 1 reading to Lab Notebook
    if (risingEdge(0, HEAVY_COOLDOWN_MS)) {
      const activeEl = document.activeElement;
      const isInteractiveButton = activeEl && (
        activeEl.tagName === 'BUTTON' ||
        activeEl.tagName === 'A' ||
        activeEl.getAttribute('role') === 'tab' ||
        activeEl.getAttribute('role') === 'option'
      );

      if (isInteractiveButton && activeEl.id !== 'notebookSaveBtn') {
        activeEl.click();
        safeGamepadRumble(gp, 0.2, 0.28, 55);
      } else if (currentExp) {
        activeHandlers.onSaveSingleReading?.();
        safeGamepadRumble(gp, 0.28, 0.42, 75);
      }
    }

    // O (Circle, 1) — Context-aware: Close modal or floating AI Assistant if open; otherwise Optimal preset / back
    if (risingEdge(1, DEFAULT_COOLDOWN_MS)) {
      if (activeHandlers.isSettingsOpen?.()) {
        activeHandlers.closeSettings?.();
        safeGamepadRumble(gp, 0.15, 0.22, 50);
      } else if (activeHandlers.isChatOpen?.()) {
        activeHandlers.closeChat?.();
        safeGamepadRumble(gp, 0.15, 0.22, 50);
      } else if (currentExp) {
        activeHandlers.presetSim?.('mid');
        triggerRumble('jolt', 0.65);
      }
    }

    // Square (2): Read current result & vibrate inside lab — OR "Where Am I?" on Home Screen
    if (risingEdge(2, DEFAULT_COOLDOWN_MS)) {
      if (currentExp) {
        activeHandlers.runFullSensory?.();
      } else {
        activeHandlers.speakWhereAmI?.();
      }
    }

    // Triangle (3): Toggle Floating AI Assistant popup (open / close)
    if (risingEdge(3, DEFAULT_COOLDOWN_MS)) {
      activeHandlers.toggleChat?.();
      safeGamepadRumble(gp, 0.18, 0.28, 55);
    }

    // L1 + R1 Chord together -> Audio Graph Sonification ("Hear Graph")!
    const bothBumpers = cur[4] && cur[5] && (!prev[4] || !prev[5]);
    if (bothBumpers && canFireButton('b_sonify', HEAVY_COOLDOWN_MS, now)) {
      if (currentExp) {
        activeHandlers.sonifyGraph?.();
        safeGamepadRumble(gp, 0.25, 0.35, 70);
      }
    } else if (risingEdge(4, HEAVY_COOLDOWN_MS)) {
      const moved = activeHandlers.stepExperiment?.(-1);
      if (moved) safeGamepadRumble(gp, 0.22, 0.3, 60);
    } else if (risingEdge(5, HEAVY_COOLDOWN_MS)) {
      const moved = activeHandlers.stepExperiment?.(1);
      if (moved) safeGamepadRumble(gp, 0.22, 0.3, 60);
    }

    // L2 (6) / R2 (7): Cycle active slider variable across all active sliders (2 or 3)
    const pressedL2 = risingEdge(6, DEFAULT_COOLDOWN_MS);
    const pressedR2 = risingEdge(7, DEFAULT_COOLDOWN_MS);
    if (pressedL2 || pressedR2) {
      if (currentExp) {
        const count = Math.max(1, getAvailableSliders().length);
        const delta = pressedR2 ? 1 : -1;
        activeSliderIndex = (activeSliderIndex + delta + count) % count;
        const slider = getActiveSliderElement();
        highlightActiveSlider();
        slider?.focus({ preventScroll: false });
        const meta = currentExp.variables?.[activeSliderIndex];
        if (meta) {
          const lbl = isAr ? meta.labelAr : meta.labelEn;
          speakText(
            isAr ? `المتغير النشط الآن: ${lbl}` : `Active variable: ${lbl}`,
            lang
          );
        }
        safeGamepadRumble(gp, 0.16, 0.25, 50);
      }
    }

    // Share (8): Toggle language (AR / EN)
    if (risingEdge(8, HEAVY_COOLDOWN_MS)) {
      activeHandlers.toggleLang?.();
      safeGamepadRumble(gp, 0.18, 0.25, 55);
    }

    // Options (9): Toggle Lab Notebook open / closed
    if (risingEdge(9, DEFAULT_COOLDOWN_MS)) {
      activeHandlers.toggleNotebook?.();
      safeGamepadRumble(gp, 0.18, 0.25, 55);
    }

    // L3 (10): Focus & Read Challenge Question
    if (risingEdge(10, DEFAULT_COOLDOWN_MS)) {
      if (currentExp) {
        const qBtn = document.getElementById('mqSpeakBtn');
        qBtn?.focus({ preventScroll: false });
        activeHandlers.speakChallenge?.();
      }
    }

    // R3 (11): Toggle Microphone voice input (laptop mic or wired headset)
    if (risingEdge(11, HEAVY_COOLDOWN_MS)) {
      activeHandlers.toggleVoiceInput?.();
      safeGamepadRumble(gp, 0.2, 0.35, 65);
    }

    // Persist button snapshot for next frame's rising-edge comparison
    prevButtonsByPad.set(padKey, cur.slice());
  } catch (err) {
    // Defensive guard so non-standard controllers never crash the app
    console.warn('Controller poll recovered:', err);
  }
}

export function pollGamepad() {
  pollGamepadFrame();
  rafId = requestAnimationFrame(pollGamepad);
}

export function stopGamepadLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function handleGamepadConnected(e) {
  const lang = activeHandlers ? activeHandlers.getLang() : 'ar';
  updateControllerBadge(true, lang);
  const gp = e?.gamepad;
  if (gp) {
    prevButtonsByPad.set(gp.index ?? 0, new Array(16).fill(false));
    safeGamepadRumble(gp, 0.3, 0.4, 90);
  }
  speakText(
    lang === 'ar'
      ? 'تم توصيل يد البلايستيشن. التوجيه الصوتي التلقائي مفعّل الآن. استخدم الأسهم للتنقل، وإكس للاختيار أو حفظ القراءة، ومربع لمعرفة أين أنت، ومثلث للمساعد الصوتي.'
      : 'Controller connected. Automatic spoken guidance is active. Use D-Pad to navigate, Cross to select or save, Square for status, and Triangle for AI Assistant.',
    lang
  );
}

function handleGamepadDisconnected(e) {
  const padIdx = e?.gamepad?.index;
  if (typeof padIdx === 'number') {
    prevButtonsByPad.delete(padIdx);
  }
  const lang = activeHandlers ? activeHandlers.getLang() : 'ar';
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const anyLeft = Array.from(pads).some((p) => p && p.connected);
  if (!anyLeft) {
    lastConnectedPadId = null;
    updateControllerBadge(false, lang);
  }
}

export function startGamepadLoop(handlers) {
  // Always cancel any prior RAF loop so ONLY ONE loop ever runs
  stopGamepadLoop();
  activeHandlers = handlers;
  prevButtonsByPad.clear();
  lastFiredByBtn.clear();

  if (!listenersBound) {
    listenersBound = true;
    window.addEventListener('gamepadconnected', handleGamepadConnected);
    window.addEventListener('gamepaddisconnected', handleGamepadDisconnected);
  }

  rafId = requestAnimationFrame(pollGamepad);
}
