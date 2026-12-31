/**
 * SenseLab Main Application Entry Module
 * Universal Interactive Sensory Science Lab (354 Experiments)
 * - Dark Sci-Fi Glass UI + Animated Space-Lab Background (#bgCanvas)
 * - Spatial Audio (PannerNode + 70% Audio Ducking)
 * - Scientific PlayStation Haptics + 0.25 Analog Stick Deadzone
 * - WCAG 2.2 AAA (assertive alerts, polite readings, focus trap, dynamic lang/dir)
 * - Gemini 2.5 Flash streaming + localStorage cache
 * - Full PWA Offline Support (Cache-First Service Worker)
 * - Strict Zakiya/Zaki Character & Language Voice Sync
 */

import { departments, EXPERIMENTS, RAW_354, ENGINE_SPECS } from '../data/experiments.js';
import { getPresetValues } from '../engine/formulas.js';
import * as audioEngine from '../engine/audioEngine.js';
import * as hapticPatterns from '../engine/hapticPatterns.js';
import {
  speakText,
  stopAllAudio,
  playTone,
  triggerRumble,
  triggerExperimentSensory,
  announceAssertive,
  sanitizeArabicSpeech,
  getDetectedArabicVoices,
  updateArabicVoiceBannerVisibility
} from '../engine/sensory.js';
import { createRenderer, drawLoop } from '../engine/renderer.js';
import { startGamepadLoop, pollGamepad, pollGamepadFrame, STICK_DEADZONE } from '../engine/gamepad.js';

import { state } from './state.js';
import { uiText, deptMeta, SHOWCASE_LIST } from './i18n.js';
import { initBgCanvas } from './bgCanvas.js';
import { SimulationShell } from './SimulationShell.js';
import { renderChallenge, speakChallenge } from './challenge.js';
import { stopAutoLesson, toggleAutoLesson, loadExternalVideo } from './lesson.js';
import {
  renderCharacter,
  initFloatingAiWidget,
  isChatOpen,
  toggleChat,
  clearCurrentChatThread,
  addChatMsg,
  resetChatForContext,
  sendChat,
  startVoiceInput,
  GEMINI_MODEL,
  getCachedGeminiReply,
  setCachedGeminiReply,
  formatBidiHtml
} from './chatbot.js';
import {
  initSettingsModal,
  openSettingsModal,
  closeSettingsModal,
  isSettingsModalOpen,
  applySettingsModalLanguage
} from './settingsModal.js';

let shell = null;
let bgController = null;
let sliderSpeakTimer = null;
let lastAssertiveKey = '';

function applyDocumentLangDir(lang) {
  const isAr = lang === 'ar';
  document.documentElement.lang = lang;
  document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  document.title = uiText[lang].pageTitle;
  const skip = document.querySelector('.skip-link');
  if (skip) {
    skip.textContent = isAr ? 'تخطي إلى المحتوى الرئيسي' : 'Skip to main content';
  }
}

function getSliderValues() {
  const s1 = document.getElementById('slider1');
  const s2 = document.getElementById('slider2');
  const s3 = document.getElementById('slider3');
  const g3 = document.getElementById('sliderGroup3');
  const has3 = Boolean(s3 && g3 && !g3.hidden);
  return {
    v1: parseFloat(s1?.value ?? '0') || 0,
    v2: parseFloat(s2?.value ?? '1') || 0,
    v3: has3 ? (parseFloat(s3.value) || 0) : undefined
  };
}

function computeSpatialPan(exp, v1, v2) {
  if (!exp) return 0;
  if (exp.engine === 'forces_motion') {
    const net = v1 - v2;
    return Math.max(-0.9, Math.min(0.9, net / 250));
  }
  const var1 = exp.variables[0];
  const ratio = Math.min(1, Math.max(0, (v1 - var1.min) / ((var1.max - var1.min) || 1)));
  return Number(((ratio * 2 - 1) * 0.85).toFixed(2));
}

function isScientificWarning(exp, v1, v2, result) {
  if (!exp || !result) return false;
  if (exp.engine === 'safety' && v2 < 80) return true;
  if ((exp.engine === 'mitosis' || exp.engine === 'enzyme') && v1 > 46) return true;
  if (exp.engine === 'plates' && result.milestone) return true;
  if (exp.engine === 'ohm' && result.milestone) return true;
  if (exp.engine === 'eco' && result.milestone) return true;
  return false;
}

function updateActionButtons() {
  const exp = state.currentExp;
  if (!exp) return;
  const p = exp.presets;
  const b1 = document.getElementById('btnLow');
  const b2 = document.getElementById('btnMid');
  const b3 = document.getElementById('btnHigh');
  const isAr = state.lang === 'ar';

  if (p && b1 && b2 && b3) {
    b1.textContent = isAr ? p.lAr : p.lEn;
    b2.textContent = isAr ? p.mAr : p.mEn;
    b3.textContent = isAr ? p.hAr : p.hEn;
  }
}

function updateSim() {
  const exp = state.currentExp;
  if (!exp) return null;

  const isAr = state.lang === 'ar';
  const { v1, v2, v3 } = getSliderValues();
  const var1 = exp.variables[0];
  const var2 = exp.variables[1];
  const var3 = exp.variables[2];

  const s1ValEl = document.getElementById('s1Val');
  const s2ValEl = document.getElementById('s2Val');
  const s3ValEl = document.getElementById('s3Val');
  if (s1ValEl && var1) s1ValEl.textContent = `${v1} ${isAr ? var1.unitAr : var1.unitEn}`;
  if (s2ValEl && var2) s2ValEl.textContent = `${v2} ${isAr ? var2.unitAr : var2.unitEn}`;
  if (s3ValEl && var3 && v3 !== undefined) s3ValEl.textContent = `${v3} ${isAr ? var3.unitAr : var3.unitEn}`;

  const result = exp.formula.evaluate(v1, v2, state.lang, v3);
  result.isAlert = isScientificWarning(exp, v1, v2, result);
  state.currentEval = result;

  const m1 = document.getElementById('m1Val');
  const m2 = document.getElementById('m2Val');
  const m3 = document.getElementById('m3Val');
  if (m1) m1.textContent = result.output;
  if (m2) m2.textContent = `${result.freq} Hz`;
  if (m3) m3.textContent = result.state;

  const politeEl = document.getElementById('a11yPoliteStatus');
  if (politeEl) politeEl.textContent = result.summary;

  if (result.isAlert) {
    const alertKey = `${exp.id}:${result.state}`;
    if (alertKey !== lastAssertiveKey) {
      lastAssertiveKey = alertKey;
      const warnPrefix = isAr ? 'تحذير علمي: ' : 'Scientific alert: ';
      announceAssertive(`${warnPrefix}${result.summary}`);
    }
  } else {
    lastAssertiveKey = '';
  }

  shell?.updateLiveVisuals(exp, v1, v2, result, v3);

  if (result.milestone || result.isAlert) {
    triggerRumble('jolt', result.sensoryIntensity ?? 0.85);
  }
  return result;
}

function syncAriaLiveCoordination() {
  const politeEl = document.getElementById('a11yPoliteStatus');
  const assertiveEl = document.getElementById('a11yAssertiveAlert');
  const chatLog = document.getElementById('chatMessages');
  if (state.blindMode) {
    // Blind Audio Mode ON: silence aria-live so Windows Narrator/NVDA does not speak over SenseLab's voice
    politeEl?.setAttribute('aria-live', 'off');
    assertiveEl?.setAttribute('aria-live', 'off');
    chatLog?.setAttribute('aria-live', 'off');
  } else {
    // Blind Audio Mode OFF: restore polite/assertive aria-live regions
    politeEl?.setAttribute('aria-live', 'polite');
    assertiveEl?.setAttribute('aria-live', 'assertive');
    chatLog?.setAttribute('aria-live', 'polite');
  }
}

function handleSliderChange(opts = null) {
  const fromController = Boolean(opts && opts.fromController);
  const result = updateSim();
  if (!result || !state.currentExp) return;

  const { v1, v2, v3 } = getSliderValues();
  const pan = computeSpatialPan(state.currentExp, v1, v2);
  shell?.recordVariableTrial(state.currentExp, v1, v2, v3);

  playTone(result.freq, 0.16, pan);
  triggerExperimentSensory(result, state.currentExp, pan);

  clearTimeout(sliderSpeakTimer);
  // Auto-speak slider changes when Blind Audio Mode is ON or controlled via PS4 controller (debounced 350ms)
  if (!state.blindMode && !fromController) return;

  sliderSpeakTimer = setTimeout(() => {
    const exp = state.currentExp;
    if (!exp || !state.currentEval || (!state.blindMode && !fromController)) return;
    const isAr = state.lang === 'ar';
    const v1Meta = exp.variables[0];
    const v1Val = document.getElementById('slider1')?.value || '';
    const label1 = isAr ? v1Meta.labelAr : v1Meta.labelEn;
    const unit1 = isAr ? v1Meta.unitAr : v1Meta.unitEn;
    speakText(`${label1}: ${v1Val} ${unit1}. ${state.currentEval.summary}`, state.lang);
  }, 350);
}

/**
 * Spoken "Where Am I?" orientation summary for blind students (W key or Square on Home).
 */
function speakWhereAmI() {
  const isAr = state.lang === 'ar';
  const exp = state.currentExp;
  if (!exp) {
    const msg = isAr
      ? 'أنتِ الآن في الصفحة الرئيسية لمختبر سينس لاب الحسي التفاعلي. يوجد 4 أقسام علمية: الكيمياء، الفيزياء، علم الأحياء، وعلوم الأرض. استخدمي الأسهم للتنقل وإكس للدخول، أو مثلث للمساعد الذكي.'
      : 'You are on the SenseLab Home Screen with 4 departments: Chemistry, Physics, Biology, and Earth Science. Use D-Pad to navigate, Cross to enter, or Triangle for AI Assistant.';
    speakText(msg, state.lang);
    return;
  }

  const { v1, v2, v3 } = getSliderValues();
  const res = state.currentEval || updateSim();
  const v1Meta = exp.variables[0];
  const v2Meta = exp.variables[1];
  const v3Meta = exp.variables[2];
  const varsText = isAr
    ? `${v1Meta.labelAr} ${v1} ${v1Meta.unitAr}، ${v2Meta.labelAr} ${v2} ${v2Meta.unitAr}${v3Meta && v3 !== undefined ? `، ${v3Meta.labelAr} ${v3} ${v3Meta.unitAr}` : ''}`
    : `${v1Meta.labelEn} ${v1} ${v1Meta.unitEn}, ${v2Meta.labelEn} ${v2} ${v2Meta.unitEn}${v3Meta && v3 !== undefined ? `, ${v3Meta.labelEn} ${v3} ${v3Meta.unitEn}` : ''}`;

  const msg = isAr
    ? `أنتِ الآن داخل تجربة ${exp.ar}. القيم الحالية: ${varsText}. ${res?.summary || ''} اضغطي إكس لحفظ القراءة أو مربع لقراءة النتيجة والاهتزاز.`
    : `You are inside ${exp.en}. Current values: ${varsText}. ${res?.summary || ''} Press Cross to save a reading or Square to hear the result.`;
  speakText(msg, state.lang);
}

function runFullSensory() {
  if (!state.currentExp) return;
  const result = state.currentEval || updateSim();
  if (!result) return;
  const { v1, v2 } = getSliderValues();
  const pan = computeSpatialPan(state.currentExp, v1, v2);
  playTone(result.freq, 0.45, pan);
  const pattern = hapticPatterns.resolveScientificPattern(state.currentExp, result);
  triggerRumble(pattern, result.sensoryIntensity ?? 0.75);
  speakText(result.summary, state.lang);
}

function presetSim(mode, speakConfirmation = true) {
  const exp = state.currentExp;
  if (!exp) return;

  const s1 = document.getElementById('slider1');
  const s2 = document.getElementById('slider2');
  const currentV2 = parseFloat(s2?.value ?? String(exp.variables[1].default));
  const { v1, v2 } = getPresetValues(exp, mode, currentV2);

  if (s1) s1.value = String(v1);
  if (s2) s2.value = String(v2);

  const result = updateSim();
  if (!result) return;

  const pan = computeSpatialPan(exp, v1, v2);
  shell?.recordVariableTrial(exp, v1, v2);
  playTone(result.freq, 0.35, pan);
  const pattern = hapticPatterns.resolveScientificPattern(exp, result);
  triggerRumble(pattern, result.sensoryIntensity ?? 0.75);

  if (speakConfirmation) {
    const msg = state.lang === 'ar'
      ? `تم التنفيذ. الناتج العلمي ${result.output}. الحالة العلمية: ${result.state}.`
      : `Applied. Result is ${result.output}. State: ${result.state}.`;
    speakText(msg, state.lang);
  }
}

function loadExperiment(exp, { silent = false, scroll = true } = {}) {
  stopAutoLesson();
  lastAssertiveKey = '';
  state.currentExp = exp;
  if (!silent) state.completedExps.add(exp.id);

  const progressEl = document.getElementById('progressPill');
  if (progressEl) progressEl.textContent = uiText[state.lang].progress(state.completedExps.size);

  renderExps();

  const simCard = document.getElementById('simCard');
  const isAr = state.lang === 'ar';
  const var1 = exp.variables[0];
  const var2 = exp.variables[1];

  if (simCard) {
    simCard.hidden = false;
    simCard.classList.add('visible');
  }

  shell?.loadExperiment(exp);
  updateActionButtons();
  updateSim();
  renderChallenge(exp, (solvedExp) => shell?.markChallengeSolved(solvedExp));
  // Reset per-experiment chat history so stale messages from previous labs never leak
  resetChatForContext(exp, state.lang);

  if (!silent) {
    const stepText = isAr
      ? `تم فتح تجربة ${exp.ar}. ${exp.formula.ar}. الخطوة الأولى: استخدم المنزلق الأول أو العصا اليسرى لتعديل ${var1.labelAr}. الخطوة الثانية: عدّل ${var2.labelAr}. اضغط إكس لحفظ القراءة وسماع النتيجة، ودائرة لتنفيذ الحالة المثالية.`
      : `Opened ${exp.en}. ${exp.formula.en}. Step 1: adjust ${var1.labelEn}. Step 2: adjust ${var2.labelEn}. Press X to read and save to Lab Notebook, or Circle for optimal state.`;
    speakText(stepText, state.lang);
  }

  if (scroll) {
    simCard?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function selectDepartment(deptKey) {
  state.currentDept = deptKey;
  state.expSearchQuery = '';
  stopAutoLesson();
  renderDepts();
  renderExps();

  const meta = deptMeta.find(d => d.key === deptKey);
  if (state.blindMode && meta) {
    speakText((state.lang === 'ar' ? 'تخصص ' : 'Subject ') + meta[state.lang], state.lang);
  }
}

function renderDepts() {
  const grid = document.getElementById('deptsGrid');
  if (!grid) return;
  grid.innerHTML = '';

  const t = uiText[state.lang];
  const isAr = state.lang === 'ar';

  deptMeta.forEach(d => {
    const count = departments[d.key]?.length || 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `dept-card ${d.cls}` + (d.key === state.currentDept ? ' active' : '');
    btn.setAttribute('aria-label', `${d[state.lang]} (${count} ${t.deptUnit}) - ${t.deptEnter}`);
    btn.setAttribute('aria-pressed', String(d.key === state.currentDept));

    btn.innerHTML = `
      <div class="dept-card-top">
        <div>
          <div class="dept-title">${d.ar}</div>
          <div class="dept-subtitle">${d.en}</div>
        </div>
        <span class="dept-key-badge">${d.num}</span>
      </div>
      <div class="dept-card-mid">
        <div class="dept-count-block">
          <span class="dept-count-num">${count} ${isAr ? 'تجربة' : ''}</span>
          <span class="dept-count-label">Experiments</span>
        </div>
        ${d.svg}
      </div>
      <div class="dept-cta-row">
        <span class="dept-enter-secondary">دخول المختبر</span>
        <span class="dept-enter-cta">Enter Lab</span>
      </div>
    `;

    btn.addEventListener('click', () => selectDepartment(d.key));
    btn.addEventListener('focus', () => {
      if (state.blindMode) speakText(`${d[state.lang]}، ${count} ${t.deptUnit}`, state.lang);
    });
    grid.appendChild(btn);
  });
}

function renderExps() {
  const list = document.getElementById('expList');
  const hint = document.getElementById('deptHint');
  if (!list || !hint) return;
  list.innerHTML = '';

  if (!state.currentDept) {
    list.classList.remove('visible');
    hint.hidden = true;
    return;
  }

  hint.hidden = true;
  list.classList.add('visible');

  const exps = departments[state.currentDept] || [];
  const toolbar = document.createElement('div');
  toolbar.className = 'catalog-toolbar';

  const search = document.createElement('input');
  search.type = 'text';
  search.className = 'catalog-search';
  search.value = state.expSearchQuery;
  search.setAttribute('aria-label', state.lang === 'ar' ? 'ابحث في التجارب' : 'Search experiments');
  search.placeholder = state.lang === 'ar'
    ? `🔍 ابحث في ${exps.length} تجربة...`
    : `🔍 Search ${exps.length} experiments...`;

  const badge = document.createElement('span');
  badge.className = 'catalog-count';
  badge.setAttribute('aria-live', 'polite');

  toolbar.appendChild(search);
  toolbar.appendChild(badge);
  list.appendChild(toolbar);

  const grid = document.createElement('div');
  grid.className = 'catalog-grid';
  list.appendChild(grid);

  const drawGrid = () => {
    grid.innerHTML = '';
    const q = state.expSearchQuery.trim().toLowerCase();
    const filtered = exps.filter(e =>
      !q ||
      e.ar.toLowerCase().includes(q) ||
      e.en.toLowerCase().includes(q) ||
      e.topic.toLowerCase().includes(q) ||
      e.topicEn.toLowerCase().includes(q) ||
      e.engineType.toLowerCase().includes(q) ||
      String(e.num) === q
    );
    badge.textContent = state.lang === 'ar'
      ? `${filtered.length} / ${exps.length} تجربة`
      : `${filtered.length} / ${exps.length} sims`;

    filtered.forEach(exp => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'exp-chip themed' + (state.currentExp && state.currentExp.id === exp.id ? ' active' : '');
      chip.style.setProperty('--chip-color', exp.c1);
      const done = state.completedExps.has(exp.id) ? '<span class="exp-done-mark" aria-hidden="true">✓</span>' : '';
      const flagStar = exp.flagship ? '<span class="exp-flagship-star" title="تجربة رئيسية" aria-hidden="true">★</span>' : '';
      const gradeTag = exp.grade ? `<span class="exp-grade-tag">${state.lang === 'ar' ? `صف ${exp.grade}` : `G${exp.grade}`}</span>` : '';
      chip.innerHTML = `${done}${flagStar}<span>${exp.icon} ${exp[state.lang]}</span>${gradeTag}`;
      chip.addEventListener('click', () => {
        document.querySelectorAll('.exp-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        loadExperiment(exp);
      });
      chip.addEventListener('focus', () => {
        if (state.blindMode) speakText(exp[state.lang], state.lang);
      });
      grid.appendChild(chip);
    });
  };

  search.addEventListener('input', (e) => {
    state.expSearchQuery = e.target.value;
    drawGrid();
  });
  drawGrid();
}

function setupGlobalSearch() {
  const input = document.getElementById('globalSearchInput');
  const resultsBox = document.getElementById('globalSearchResults');
  if (!input || !resultsBox) return;

  const closeResults = () => {
    resultsBox.hidden = true;
    input.setAttribute('aria-expanded', 'false');
  };

  const renderResults = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) {
      closeResults();
      return;
    }

    const matches = EXPERIMENTS.filter(e =>
      e.ar.toLowerCase().includes(q) ||
      e.en.toLowerCase().includes(q) ||
      e.topic.toLowerCase().includes(q) ||
      e.topicEn.toLowerCase().includes(q) ||
      e.engineType.toLowerCase().includes(q) ||
      `صف ${e.grade}`.includes(q) ||
      `g${e.grade}` === q ||
      `exp-${String(e.num).padStart(3, '0')}`.includes(q) ||
      String(e.num) === q
    ).slice(0, 12);

    resultsBox.innerHTML = '';
    if (!matches.length) {
      const empty = document.createElement('div');
      empty.style.padding = '8px 10px';
      empty.style.color = '#94a3b8';
      empty.style.fontSize = '0.82rem';
      empty.textContent = state.lang === 'ar' ? 'لا توجد تجارب مطابقة.' : 'No matching experiments.';
      resultsBox.appendChild(empty);
    } else {
      matches.forEach(exp => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'global-search-item';
        btn.setAttribute('role', 'option');
        const code = `EXP-${String(exp.num).padStart(3, '0')}`;
        const gLbl = state.lang === 'ar' ? `صف ${exp.grade}` : `G${exp.grade}`;
        btn.innerHTML = `<span>${exp.icon} ${exp[state.lang]}</span><span class="global-search-meta">${gLbl} · ${code}</span>`;
        btn.addEventListener('click', () => {
          selectDepartment(exp.dept);
          loadExperiment(exp);
          input.value = '';
          closeResults();
        });
        resultsBox.appendChild(btn);
      });
    }
    resultsBox.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  };

  input.addEventListener('input', renderResults);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeResults();
  });
  document.addEventListener('click', (e) => {
    if (!input.contains(e.target) && !resultsBox.contains(e.target)) {
      closeResults();
    }
  });
}

function selectCharacter(charKey) {
  const sel = document.getElementById('charSelect');
  if (sel) sel.value = charKey;
  renderCharacter();
  const isGirl = charKey === 'girl';
  const greet = state.lang === 'ar'
    ? (isGirl ? 'أهلاً بك، أنا ذكية، مساعدتكِ العلمية.' : 'أهلاً بك، أنا ذكي، مساعدك العلمي.')
    : (isGirl ? 'Hello! I am Zakiya, your science assistant.' : 'Hello! I am Zaki, your science assistant.');
  speakText(greet, state.lang);
}

function openShowcase(idx) {
  state.showcaseIdx = (idx + SHOWCASE_LIST.length) % SHOWCASE_LIST.length;
  const item = SHOWCASE_LIST[state.showcaseIdx];
  selectDepartment(item.dept);
  const target = (departments[item.dept] || []).find(e => e.engine === item.engine) || (departments[item.dept] || [])[0];
  if (target) {
    loadExperiment(target);
  }
}

function toggleBlindMode() {
  state.blindMode = !state.blindMode;
  syncAriaLiveCoordination();
  const btn = document.getElementById('blindModeBtn');
  if (btn) {
    btn.classList.toggle('btn-active-mode', state.blindMode);
    btn.setAttribute('aria-pressed', String(state.blindMode));
    btn.textContent = state.blindMode ? uiText[state.lang].blindOn : uiText[state.lang].blindOff;
  }
  speakText(
    state.blindMode
      ? (state.lang === 'ar'
        ? 'تم تفعيل وضع المكفوفين الصوتي التلقائي. اضغط أرقام واحد إلى أربعة لاختيار التخصص.'
        : 'Blind audio mode enabled. Press keys 1 to 4 to select a subject.')
      : (state.lang === 'ar' ? 'تم إيقاف الوضع الصوتي التلقائي.' : 'Blind audio mode disabled.'),
    state.lang
  );
}

function toggleContrast() {
  const on = document.body.classList.toggle('high-contrast');
  const btn = document.getElementById('contrastBtn');
  btn?.setAttribute('aria-pressed', String(on));
  bgController?.syncPauseState();
  if (state.blindMode) {
    speakText(
      on
        ? (state.lang === 'ar' ? 'تباين عالٍ مفعّل' : 'High contrast on')
        : (state.lang === 'ar' ? 'الوضع العادي' : 'Normal contrast'),
      state.lang
    );
  }
}

function changeFont(delta) {
  state.fontScale = Math.min(1.35, Math.max(0.85, state.fontScale + delta));
  document.documentElement.style.setProperty('--font-scale', state.fontScale.toFixed(2));
}

function toggleShortcuts() {
  const box = document.getElementById('shortcutsBox');
  const btn = document.getElementById('shortcutsBtn');
  if (!box) return;
  const open = box.classList.toggle('open');
  btn?.setAttribute('aria-expanded', String(open));
}

function toggleLang() {
  state.lang = state.lang === 'ar' ? 'en' : 'ar';
  applyDocumentLangDir(state.lang);

  const t = uiText[state.lang];
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText('subTitle', t.subTitle);
  setText('langBtn', t.langBtn);
  setText('blindModeBtn', state.blindMode ? t.blindOn : t.blindOff);
  setText('contrastBtn', t.contrastBtn);
  setText('progressPill', t.progress(state.completedExps.size));
  setText('optGirl', t.optGirl);
  setText('optBoy', t.optBoy);
  setText('heroTitle', t.heroTitle);
  setText('heroSubtitle', t.heroSubtitle);
  setText('badgeExpCount', t.badgeExpCount);
  setText('badgeSpatial', t.badgeSpatial);
  setText('badgeHaptics', t.badgeHaptics);
  setText('deptHeader', t.deptHeader);
  setText('runBtn', t.runBtn);
  setText('m1Label', t.m1Label);
  setText('m3Label', t.m3Label);
  setText('btnLow', t.btnLow);
  setText('btnMid', t.btnMid);
  setText('btnHigh', t.btnHigh);
  setText('videoTitle', t.videoTitle);
  setText('autoLessonBtn', state.lessonRunning ? t.autoLessonStop : t.autoLessonStart);
  setText('videoSummary', t.videoSummary);
  setText('videoBtn', t.videoBtn);
  setText('sendBtn', t.sendBtn);
  setText('hintX', t.hintX);
  setText('hintO', t.hintO);
  setText('hintSq', t.hintSq);
  setText('hintTri', t.hintTri);
  setText('hintDpad', t.hintDpad);
  setText('telemetryStatusText', t.telemetryStatus);

  const scBox = document.getElementById('shortcutsBox');
  if (scBox) scBox.innerHTML = t.shortcutsHtml;

  const gSearch = document.getElementById('globalSearchInput');
  if (gSearch) gSearch.placeholder = t.globalSearchPh;
  const vidIn = document.getElementById('videoUrlInput');
  if (vidIn) vidIn.placeholder = t.videoPh;
  const chatIn = document.getElementById('chatInput');
  if (chatIn) chatIn.placeholder = t.chatPh;

  const gp = document.getElementById('gpStatus');
  if (gp) gp.textContent = gp.classList.contains('connected') ? t.gpConn : t.gpWait;

  setText('showcaseTitle', t.showcaseLabels[0]);
  for (let i = 0; i < 4; i++) {
    setText(`scBtn${i}`, t.showcaseLabels[i + 1]);
  }

  shell?.applyLanguage();
  renderCharacter();
  renderDepts();
  renderExps();

  if (state.currentExp) {
    const exp = state.currentExp;
    const prevVals = getSliderValues();
    shell?.loadExperiment(exp);
    const s1 = document.getElementById('slider1');
    const s2 = document.getElementById('slider2');
    const s3 = document.getElementById('slider3');
    if (s1) s1.value = String(prevVals.v1);
    if (s2) s2.value = String(prevVals.v2);
    if (s3 && prevVals.v3 !== undefined) s3.value = String(prevVals.v3);
    updateActionButtons();
    updateSim();
    renderChallenge(exp, (solvedExp) => shell?.markChallengeSolved(solvedExp));
  }

  // Switch/reset chat cleanly on language toggle so AR & EN messages never mix
  resetChatForContext(state.currentExp, state.lang);
  applySettingsModalLanguage();
  updateArabicVoiceBannerVisibility();

  const isGirl = document.getElementById('charSelect')?.value === 'girl';
  const langMsg = state.lang === 'ar'
    ? (isGirl ? 'تم التبديل إلى اللغة العربية. أهلاً بك، أنا ذكية.' : 'تم التبديل إلى اللغة العربية. أهلاً بك، أنا ذكي.')
    : (isGirl ? 'Switched to English. Hello, I am Zakiya.' : 'Switched to English. Hello, I am Zaki.');
  speakText(langMsg, state.lang);
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    const doRegister = () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    };
    if (document.readyState === 'complete') doRegister();
    else window.addEventListener('load', doRegister, { once: true });
  }

  window.addEventListener('offline', () => {
    const msg = state.lang === 'ar'
      ? `انقطع الاتصال بالإنترنت. جميع التجارب الـ ${EXPERIMENTS.length} تعمل الآن بالكامل في وضع عدم الاتصال.`
      : `Internet connection lost. All ${EXPERIMENTS.length} experiments remain fully available offline.`;
    announceAssertive(msg);
    speakText(msg, state.lang);
  });

  window.addEventListener('online', () => {
    const msg = state.lang === 'ar'
      ? 'عاد الاتصال بالإنترنت. المساعد الذكي السحابي جاهز الآن.'
      : 'Back online. Cloud AI coaching is now available.';
    speakText(msg, state.lang);
  });
}

function bindEvents() {
  document.getElementById('blindModeBtn')?.addEventListener('click', toggleBlindMode);
  document.getElementById('langBtn')?.addEventListener('click', toggleLang);
  document.getElementById('apiKeyBtn')?.addEventListener('click', openSettingsModal);
  document.getElementById('shortcutsBtn')?.addEventListener('click', toggleShortcuts);

  // Character selector pills (topbar + floating drawer header) + hidden <select>
  document.getElementById('pickZakiyaBtn')?.addEventListener('click', () => selectCharacter('girl'));
  document.getElementById('pickZakiBtn')?.addEventListener('click', () => selectCharacter('boy'));
  document.getElementById('chatPickZakiyaBtn')?.addEventListener('click', () => selectCharacter('girl'));
  document.getElementById('chatPickZakiBtn')?.addEventListener('click', () => selectCharacter('boy'));
  document.getElementById('charSelect')?.addEventListener('change', (e) => selectCharacter(e.target.value));

  for (let i = 0; i < 4; i++) {
    document.getElementById(`scBtn${i}`)?.addEventListener('click', () => openShowcase(i));
  }

  document.getElementById('runBtn')?.addEventListener('click', runFullSensory);
  document.getElementById('slider1')?.addEventListener('input', handleSliderChange);
  document.getElementById('slider2')?.addEventListener('input', handleSliderChange);
  document.getElementById('slider3')?.addEventListener('input', handleSliderChange);

  document.getElementById('btnLow')?.addEventListener('click', () => presetSim('low'));
  document.getElementById('btnMid')?.addEventListener('click', () => presetSim('mid'));
  document.getElementById('btnHigh')?.addEventListener('click', () => presetSim('high'));

  document.getElementById('autoLessonBtn')?.addEventListener('click', () => toggleAutoLesson(presetSim));
  document.getElementById('videoBtn')?.addEventListener('click', loadExternalVideo);
  document.getElementById('mqSpeakBtn')?.addEventListener('click', speakChallenge);

  document.getElementById('voiceBtn')?.addEventListener('click', startVoiceInput);
  document.getElementById('sendBtn')?.addEventListener('click', sendChat);
  document.getElementById('chatInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendChat();
  });

  // Re-render 4K chart backing buffer immediately on viewport / DPI resize
  let resizeChartTimer = null;
  window.addEventListener('resize', () => {
    if (!state.currentExp) return;
    clearTimeout(resizeChartTimer);
    resizeChartTimer = setTimeout(() => {
      if (state.currentExp) updateSim();
    }, 120);
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
    if (['1', '2', '3', '4'].includes(e.key)) {
      selectDepartment(deptMeta[parseInt(e.key, 10) - 1].key);
    } else if (e.key.toLowerCase() === 'm') {
      e.preventDefault();
      toggleChat(true);
      startVoiceInput();
    } else if (e.key.toLowerCase() === 'w') {
      e.preventDefault();
      speakWhereAmI();
    } else if (e.code === 'Space' && state.currentExp) {
      e.preventDefault();
      runFullSensory();
    } else if (state.currentExp && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      e.preventDefault();
      const s1 = document.getElementById('slider1');
      if (!s1) return;
      const step = parseFloat(s1.step) || 1;
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      s1.value = String(Math.min(parseFloat(s1.max), Math.max(parseFloat(s1.min), parseFloat(s1.value) + dir * step)));
      handleSliderChange();
    } else if (state.currentExp && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const s2 = document.getElementById('slider2');
      if (!s2) return;
      const step = parseFloat(s2.step) || 1;
      const dir = e.key === 'ArrowUp' ? 1 : -1;
      s2.value = String(Math.min(parseFloat(s2.max), Math.max(parseFloat(s2.min), parseFloat(s2.value) + dir * step)));
      handleSliderChange();
    }
  });
}

function init() {
  applyDocumentLangDir(state.lang);
  bgController = initBgCanvas('bgCanvas');

  const simCard = document.getElementById('simCard');
  if (simCard) {
    shell = new SimulationShell(simCard, {
      onValuesReset: () => updateSim(),
      onCloseExperiment: () => {
        stopAutoLesson();
        stopAllAudio();
        state.currentExp = null;
        state.currentEval = null;
        simCard.hidden = true;
        simCard.classList.remove('visible');
        renderExps();
        resetChatForContext(null, state.lang);
      }
    });
  }

  bindEvents();
  initFloatingAiWidget();
  initSettingsModal();
  syncAriaLiveCoordination();
  setupGlobalSearch();
  renderCharacter();
  renderDepts();
  renderExps();
  registerServiceWorker();
  updateArabicVoiceBannerVisibility();

  const shortcutsBox = document.getElementById('shortcutsBox');
  if (shortcutsBox) shortcutsBox.innerHTML = uiText.ar.shortcutsHtml;

  const canvas = document.getElementById('simCanvas');
  if (canvas) {
    createRenderer(canvas, () => {
      const { v1, v2, v3 } = getSliderValues();
      return {
        currentExp: state.currentExp,
        lang: state.lang,
        v1,
        v2,
        v3,
        currentEval: state.currentEval
      };
    });
  }

  // Keep #simCard hidden on initial boot until the user clicks an experiment!
  resetChatForContext(null, state.lang);

  startGamepadLoop({
    getLang: () => state.lang,
    getConnectedLabel: () => uiText[state.lang].gpConn,
    getCurrentExp: () => state.currentExp,
    onSliderChange: handleSliderChange,
    stepExperiment: (delta) => {
      const list = departments[state.currentDept] || EXPERIMENTS;
      if (!list.length) return false;
      const curIdx = state.currentExp ? list.findIndex(e => e.id === state.currentExp.id) : -1;
      const nextIdx = (curIdx + delta + list.length) % list.length;
      loadExperiment(list[nextIdx]);
      return true;
    },
    onSaveSingleReading: () => {
      shell?.saveCurrentReading(true);
    },
    runFullSensory,
    speakWhereAmI,
    sonifyGraph: () => shell?.sonifyCurrentGraph(),
    presetSim,
    isChatOpen,
    closeChat: () => toggleChat(false),
    toggleChat: () => toggleChat(),
    isSettingsOpen: isSettingsModalOpen,
    closeSettings: closeSettingsModal,
    toggleNotebook: () => shell?.toggleNotebook(),
    toggleVoiceInput: startVoiceInput,
    toggleLang,
    speakChallenge
  });

  window.SenseLab = {
    RAW_354,
    ENGINE_SPECS,
    EXPERIMENTS,
    departments,
    state,
    shell,
    bgController,
    drawLoop,
    loadExperiment,
    audioEngine,
    hapticPatterns,
    pollGamepad,
    pollGamepadFrame,
    STICK_DEADZONE,
    GEMINI_MODEL,
    getCachedGeminiReply,
    setCachedGeminiReply,
    resetChatForContext,
    clearCurrentChatThread,
    toggleChat,
    isChatOpen,
    openSettingsModal,
    closeSettingsModal,
    formatBidiHtml,
    sanitizeArabicSpeech,
    getDetectedArabicVoices,
    stopAllAudio,
    speakText
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
