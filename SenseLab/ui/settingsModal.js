/**
 * Accessible Settings Modal (ui/settingsModal.js)
 * - Gemini API Key & Optional Cloudflare Worker URL (persisted in localStorage)
 * - Arabic Voice Inspector: lists all detected ar-* voices (name + lang) & honest warning if 0 installed
 * - Live PS4 / USB Controller Tester: live gamepad id, mapping, highlighted button grid (0..15), & stick axes
 */

import { state } from './state.js';
import { GEMINI_MODEL, refreshRemoteConfig, testGeminiConnection } from './chatbot.js';
import {
  ensureVoicesLoaded,
  getDetectedArabicVoices,
  pickNaturalVoice,
  isNaturalHumanVoice,
  setPreferredVoiceName,
  getVoiceStyle,
  setVoiceStyle,
  NO_ARABIC_VOICE_BANNER,
  speakText,
  onVoicesUpdated
} from '../engine/sensory.js';
import {
  getControllerSnapshot,
  subscribeControllerTester,
  safeGamepadRumble
} from '../engine/gamepad.js';

const PS4_BUTTON_LABELS = [
  { idx: 0, label: '✕ Cross' },
  { idx: 1, label: '○ Circle' },
  { idx: 2, label: '□ Square' },
  { idx: 3, label: '△ Triangle' },
  { idx: 4, label: 'L1' },
  { idx: 5, label: 'R1' },
  { idx: 6, label: 'L2' },
  { idx: 7, label: 'R2' },
  { idx: 8, label: 'Share' },
  { idx: 9, label: 'Options' },
  { idx: 10, label: 'L3' },
  { idx: 11, label: 'R3' },
  { idx: 12, label: '↑ Up' },
  { idx: 13, label: '↓ Down' },
  { idx: 14, label: '← Left' },
  { idx: 15, label: '→ Right' }
];

let unsubscribeTester = null;
let lastFocusedBeforeModal = null;

export function isSettingsModalOpen() {
  const modal = document.getElementById('settingsModal');
  return Boolean(modal && !modal.hidden);
}

function syncVoiceStyleButtons() {
  const cur = getVoiceStyle();
  document.querySelectorAll('.voice-style-btn').forEach((btn) => {
    const active = btn.dataset.style === cur;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function renderVoiceInspector() {
  syncVoiceStyleButtons();
  const container = document.getElementById('settingsVoicesList');
  const summaryEl = document.getElementById('settingsVoicesSummary');
  if (!container) return;

  const isAr = state.lang === 'ar';
  const arVoices = getDetectedArabicVoices();
  const isFemale = (document.getElementById('charSelect')?.value || 'girl') === 'girl';
  const { voice: picked } = pickNaturalVoice(true, isFemale);

  if (!arVoices.length) {
    if (summaryEl) {
      summaryEl.textContent = isAr ? 'الأصوات العربية المكتشفة: 0' : 'Detected Arabic (ar-*) voices: 0';
    }
    container.innerHTML = `<div class="settings-voice-warning" role="alert">⚠️ ${NO_ARABIC_VOICE_BANNER}</div>`;
    return;
  }

  if (summaryEl) {
    const charLabel = isFemale ? (isAr ? 'ذكية' : 'Zakiya') : (isAr ? 'ذكي' : 'Zaki');
    summaryEl.textContent = isAr
      ? `الأصوات العربية المكتشفة: ${arVoices.length} · الصوت النشط لـ "${charLabel}": ${picked?.name || arVoices[0].name} (اضغط على أي صوت بشري ✨ لاختياره وسماعه فوراً)`
      : `Detected Arabic voices: ${arVoices.length} · Active for "${charLabel}": ${picked?.name || arVoices[0].name} (Click any ✨ Natural human voice to select & preview)`;
  }

  // Sort human Online (Natural) neural voices first!
  const sortedVoices = [...arVoices].sort((a, b) => {
    const natA = isNaturalHumanVoice(a.voice) ? 1 : 0;
    const natB = isNaturalHumanVoice(b.voice) ? 1 : 0;
    if (natB !== natA) return natB - natA;
    return a.lang.localeCompare(b.lang);
  });

  container.innerHTML = '';
  sortedVoices.forEach((v) => {
    const isSelected = picked && v.name === picked.name && v.lang.toLowerCase() === (picked.lang || '').replace('_', '-').toLowerCase();
    const isHuman = isNaturalHumanVoice(v.voice);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `voice-chip ${isSelected ? 'active' : ''} ${isHuman ? 'human-natural' : ''}`;
    btn.setAttribute('dir', 'ltr');
    btn.setAttribute('aria-pressed', String(Boolean(isSelected)));
    btn.innerHTML = `
      ${isHuman ? '<span class="voice-natural-tag">✨ بشري</span>' : ''}
      <span class="voice-chip-name">${v.name}</span>
      <span class="voice-chip-lang">${v.lang}${isSelected ? ' ✓' : ''}</span>
    `;
    btn.addEventListener('click', () => {
      setPreferredVoiceName(true, isFemale, v.name);
      renderVoiceInspector();
      const sample = isFemale
        ? 'مرحباً، أنا ذكية! هذا صوتي البشري الطبيعي في مختبر سينس لاب.'
        : 'مرحباً، أنا ذكي! هذا صوتي البشري الطبيعي في مختبر سينس لاب.';
      speakText(sample, 'ar');
    });
    container.appendChild(btn);
  });
}

function renderControllerTester(snap) {
  const metaEl = document.getElementById('testerPadMeta');
  const btnGrid = document.getElementById('testerBtnGrid');
  const axesEl = document.getElementById('testerAxes');
  if (!metaEl || !btnGrid || !axesEl) return;

  const isAr = state.lang === 'ar';

  if (!snap || !snap.connected) {
    metaEl.textContent = isAr
      ? 'لم يتم اكتشاف يد تحكم بعد — وصّل يد PS4 عبر USB واضغط أي زر لبدء الاختبار.'
      : 'No controller detected yet — plug in your USB PS4 controller and press any button to test.';
    metaEl.classList.remove('connected');
  } else {
    const rumbleLabel = snap.rumbleSupported
      ? (isAr ? 'الاهتزاز مدعوم' : 'Rumble supported')
      : (isAr ? 'بدون اهتزاز' : 'No rumble');
    metaEl.textContent = `${snap.id}  |  mapping: ${snap.mapping}  |  ${rumbleLabel}`;
    metaEl.classList.add('connected');
  }

  // Update button highlights without rebuilding DOM on every animation frame
  const pills = btnGrid.querySelectorAll('.tester-btn-pill');
  if (pills.length === PS4_BUTTON_LABELS.length) {
    for (let i = 0; i < pills.length; i++) {
      pills[i].classList.toggle('pressed', Boolean(snap?.buttons?.[i]));
    }
  }

  const axes = snap?.axes || [0, 0, 0, 0];
  const axisNames = ['LX', 'LY', 'RX', 'RY'];
  const fills = axesEl.querySelectorAll('.tester-axis-row');
  if (fills.length === 4) {
    for (let i = 0; i < 4; i++) {
      const val = Number(axes[i]) || 0;
      const pct = Math.round(((val + 1) / 2) * 100);
      const bar = fills[i].querySelector('.tester-axis-dot');
      const num = fills[i].querySelector('.tester-axis-val');
      if (bar) bar.style.left = `${pct}%`;
      if (num) num.textContent = `${axisNames[i]} ${val.toFixed(2)}`;
    }
  }
}

function buildStaticTesterMarkup() {
  const btnGrid = document.getElementById('testerBtnGrid');
  const axesEl = document.getElementById('testerAxes');
  if (btnGrid && !btnGrid.children.length) {
    btnGrid.innerHTML = PS4_BUTTON_LABELS.map(
      (b) => `<div class="tester-btn-pill" data-btn-idx="${b.idx}" dir="ltr"><span>${b.label}</span><small>${b.idx}</small></div>`
    ).join('');
  }
  if (axesEl && !axesEl.children.length) {
    axesEl.innerHTML = ['LX', 'LY', 'RX', 'RY']
      .map(
        (name) => `<div class="tester-axis-row" dir="ltr">
          <span class="tester-axis-val">${name} 0.00</span>
          <div class="tester-axis-track"><div class="tester-axis-dot" style="left:50%"></div></div>
        </div>`
      )
      .join('');
  }
}

export function applySettingsModalLanguage() {
  const isAr = state.lang === 'ar';
  const setText = (id, ar, en) => {
    const el = document.getElementById(id);
    if (el) el.textContent = isAr ? ar : en;
  };
  setText('settingsModalTitle', '⚙️ إعدادات SenseLab والاختبار الحيّ', '⚙️ SenseLab Settings & Live Diagnostics');
  setText('settingsAiHeading', `🤖 اتصال الذكاء الاصطناعي (${GEMINI_MODEL})`, `🤖 AI Connection (${GEMINI_MODEL})`);
  setText('settingsApiKeyLabel', 'مفتاح Gemini API (يُحفظ محلياً في المتصفح):', 'Gemini API Key (saved locally in browser):');
  setText('settingsWorkerLabel', 'رابط بروكسي Cloudflare Worker (اختياري):', 'Cloudflare Worker Proxy URL (optional):');
  setText('settingsSaveAiBtn', '💾 حفظ الإعدادات', '💾 Save Settings');
  setText('settingsTestAiBtn', '🧪 اختبر الاتصال', '🧪 Test Connection');
  setText('settingsClearAiBtn', '🗑️ مسح المفتاح', '🗑️ Clear Key');
  setText('settingsVoiceHeading', '🔊 الأصوات العربية المثبّتة في المتصفح (ar-*)', '🔊 Installed Arabic Browser Voices (ar-*)');
  setText('settingsTestVoiceBtn', '▶️ اختبر الصوت العربي', '▶️ Test Arabic Voice');
  setText('settingsTesterHeading', '🎮 مختبر يد التحكم المباشر (USB PS4 / DualShock 4)', '🎮 Live Controller Tester (USB PS4 / DualShock 4)');
  setText('settingsTestRumbleBtn', '📳 اختبر الاهتزاز', '📳 Test Rumble');

  renderVoiceInspector();
  renderControllerTester(getControllerSnapshot());
}

export function openSettingsModal() {
  const modal = document.getElementById('settingsModal');
  if (!modal) return;
  lastFocusedBeforeModal = document.activeElement;

  const keyInput = document.getElementById('settingsApiKeyInput');
  const workerInput = document.getElementById('settingsWorkerUrlInput');
  if (keyInput) keyInput.value = localStorage.getItem('senselab_gemini_key') || '';
  if (workerInput) workerInput.value = localStorage.getItem('senselab_worker_url') || '';

  buildStaticTesterMarkup();
  applySettingsModalLanguage();

  modal.hidden = false;
  ensureVoicesLoaded().then(() => renderVoiceInspector());

  if (unsubscribeTester) unsubscribeTester();
  renderControllerTester(getControllerSnapshot());
  unsubscribeTester = subscribeControllerTester(renderControllerTester);

  document.getElementById('settingsCloseBtn')?.focus();
}

export function closeSettingsModal() {
  const modal = document.getElementById('settingsModal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  if (unsubscribeTester) {
    unsubscribeTester();
    unsubscribeTester = null;
  }
  if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
    lastFocusedBeforeModal.focus();
  }
}

export function initSettingsModal() {
  const modal = document.getElementById('settingsModal');
  if (!modal) return;

  document.getElementById('settingsCloseBtn')?.addEventListener('click', closeSettingsModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeSettingsModal();
  });

  document.getElementById('settingsSaveAiBtn')?.addEventListener('click', () => {
    const keyVal = (document.getElementById('settingsApiKeyInput')?.value || '').trim();
    const workerVal = (document.getElementById('settingsWorkerUrlInput')?.value || '').trim();
    localStorage.setItem('senselab_gemini_key', keyVal);
    localStorage.setItem('senselab_worker_url', workerVal);
    refreshRemoteConfig();

    const status = document.getElementById('settingsAiStatus');
    const isAr = state.lang === 'ar';
    const msg = keyVal || workerVal
      ? (isAr ? '✅ تم حفظ إعدادات Gemini API بنجاح.' : '✅ Gemini API settings saved.')
      : (isAr ? 'تم مسح مفتاح API.' : 'API key cleared.');
    if (status) status.textContent = msg;
    speakText(msg, state.lang);
  });

  document.getElementById('settingsTestAiBtn')?.addEventListener('click', async () => {
    const status = document.getElementById('settingsAiStatus');
    const keyVal = (document.getElementById('settingsApiKeyInput')?.value || '').trim();
    const workerVal = (document.getElementById('settingsWorkerUrlInput')?.value || '').trim();
    if (keyVal) localStorage.setItem('senselab_gemini_key', keyVal);
    if (workerVal) localStorage.setItem('senselab_worker_url', workerVal);
    refreshRemoteConfig();
    if (status) status.textContent = state.lang === 'ar' ? '⏳ جاري اختبار الاتصال بـ Gemini...' : '⏳ Testing Gemini connection...';
    const res = await testGeminiConnection();
    if (status) status.textContent = res.detail;
  });

  document.getElementById('settingsClearAiBtn')?.addEventListener('click', () => {
    localStorage.removeItem('senselab_gemini_key');
    localStorage.removeItem('senselab_worker_url');
    const k = document.getElementById('settingsApiKeyInput');
    const w = document.getElementById('settingsWorkerUrlInput');
    if (k) k.value = '';
    if (w) w.value = '';
    refreshRemoteConfig();
    const status = document.getElementById('settingsAiStatus');
    if (status) {
      status.textContent = state.lang === 'ar' ? 'تم مسح مفتاح Gemini API.' : 'Gemini API key cleared.';
    }
  });

  document.querySelectorAll('.voice-style-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setVoiceStyle(btn.dataset.style || 'youthful');
      syncVoiceStyleButtons();
      const isFemale = (document.getElementById('charSelect')?.value || 'girl') === 'girl';
      const sample = isFemale
        ? 'أهلاً! أنا ذكية، وهذه نبرة صوتي الجديدة في المختبر!'
        : 'أهلاً! أنا ذكي، وهذه نبرة صوتي الجديدة في المختبر!';
      speakText(sample, 'ar');
    });
  });

  document.getElementById('settingsTestVoiceBtn')?.addEventListener('click', () => {
    renderVoiceInspector();
    const isGirl = (document.getElementById('charSelect')?.value || 'girl') === 'girl';
    const sample = isGirl
      ? 'مرحباً، أنا ذكية. الرقم الهيدروجيني يساوي 7.0 عند التعادل بين أيون الهيدروجين وأيون الهيدروكسيد.'
      : 'مرحباً، أنا ذكي. التيار يساوي الجهد تقسيم المقاومة في قانون أوم.';
    speakText(sample, 'ar');
  });

  document.getElementById('settingsTestRumbleBtn')?.addEventListener('click', () => {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = Array.from(pads).find((p) => p && p.connected);
    const ok = safeGamepadRumble(gp, 0.5, 0.7, 220);
    const status = document.getElementById('settingsRumbleStatus');
    if (status) {
      status.textContent = ok
        ? (state.lang === 'ar' ? '✅ تم إرسال نبضة اهتزاز ليد التحكم.' : '✅ Sent rumble pulse to controller.')
        : (state.lang === 'ar' ? 'يد التحكم غير متصلة أو لا تدعم الاهتزاز.' : 'Controller not connected or does not support rumble.');
    }
  });

  // WCAG 2.2 AAA Focus Trap + Escape close inside Settings modal
  modal.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeSettingsModal();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusables = Array.from(
      modal.querySelectorAll('button:not([disabled]), input:not([disabled]), [tabindex="0"]')
    ).filter((el) => el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  onVoicesUpdated(() => {
    if (isSettingsModalOpen()) renderVoiceInspector();
  });
}
