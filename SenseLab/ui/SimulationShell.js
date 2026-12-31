/**
 * Reusable 2-Column World-Class 3D Dark Glassmorphism Interactive Lab Card (ui/SimulationShell.js)
 * - Outer Dark Glassmorphism card with Cyan Neon Glow Border (Zero chart clutter!)
 * - Top Bilingual Active Title Bar + Code + Reset + "Help Me Understand" + Read & Vibrate + Progress
 * - 2-Column Wide 4K 3D Stage:
 *     1) Left (Main 58%): Cinematic 4K 3D Scientific Apparatus Viewport (#simCanvas) + 3 Luminous Telemetry Badges
 *     2) Right (Controls 42%): Live Glowing Range Sliders (true scientific variables + SI units) + Presets + Live Causal Observation Card
 * - Lower Workspace: Bidi-safe Formula Bar + Challenge Question + Audio-Visual Step Reader + Collapsible Lab Notebook
 */

import { state } from './state.js';
import { ENGINE_TYPE_LABELS } from './i18n.js';
import { streamGeminiPrompt, getCachedGeminiReply, formatBidiHtml } from './chatbot.js';
import { speakText, stopAllAudio, playSensoryEffect, triggerRumble, announceAssertive } from '../engine/sensory.js';

const NOTEBOOK_STORAGE_KEY = 'senselab_lab_notebook_v2';
const REQUIRED_VARIABLE_TRIALS = 3;

const SHELL_TEXT = {
  ar: {
    activePrefix: 'التجربة النشطة:',
    resetBtn: '↺ إعادة ضبط',
    helpBtn: '💡 ساعدني أفهم',
    closeExpBtn: '✕ إغلاق',
    obsTitle: '🔬 الملاحظة العلمية الحية',
    helpLoading: '⏳ جاري التحليل العلمي...',
    helpTitle: '💡 شرح ذكي لقيمك الحالية',
    varsProgress: (n, req) => `جرّب المتغيرات: ${Math.min(n, req)}/${req}`,
    challengeProgress: (done) => (done ? 'سؤال التحدي: ✓ مكتمل' : 'سؤال التحدي: بانتظار الإجابة'),
    notebookTitle: '📓 دفتر القياسات',
    notebookSave: '➕ حفظ قراءة (X)',
    notebookExport: '📄 تصدير',
    notebookClear: '🗑️ مسح',
    exportSuccess: 'تم تصدير تقرير المختبر العلمي بنجاح.',
    exportEmpty: 'احفظ قراءة واحدة على الأقل قبل تصدير التقرير.',
    notebookEmpty: 'لا توجد قياسات محفوظة لهذه التجربة بعد. اضغط "حفظ قراءة" أو زر X في يد التحكم.',
    colTrial: '#',
    colOutput: 'الناتج',
    colState: 'الحالة',
    savedToast: (n) => `تم حفظ القراءة رقم ${n} في دفتر القياسات.`,
    resetToast: 'تمت إعادة ضبط المتغيرات إلى القيم الافتراضية.',
    aiOfflineHint: 'للحصول على شرح ذكي مباشر من Gemini، أضف مفتاح API في الإعدادات ⚙️ بالأعلى.'
  },
  en: {
    activePrefix: 'Active:',
    resetBtn: '↺ Reset',
    helpBtn: '💡 Help Me Understand',
    closeExpBtn: '✕ Close',
    obsTitle: '🔬 Live Scientific Observation',
    helpLoading: '⏳ Analyzing your live values...',
    helpTitle: '💡 Smart Explanation for Your Live Values',
    varsProgress: (n, req) => `Try Variables: ${Math.min(n, req)}/${req}`,
    challengeProgress: (done) => (done ? 'Challenge Question: ✓ Done' : 'Challenge Question: Pending'),
    notebookTitle: '📓 Lab Notebook',
    notebookSave: '➕ Save Reading (X)',
    notebookExport: '📄 Export',
    notebookClear: '🗑️ Clear',
    exportSuccess: 'Lab report exported successfully.',
    exportEmpty: 'Save at least one reading before exporting your lab report.',
    notebookEmpty: 'No saved readings for this experiment yet. Click "Save Reading (X)" or press Cross (X).',
    colTrial: '#',
    colOutput: 'Output',
    colState: 'State',
    savedToast: (n) => `Saved reading #${n} to Lab Notebook.`,
    resetToast: 'Variables reset to default values.',
    aiOfflineHint: 'Add your Gemini API key in Settings ⚙️ above for live Gemini coaching.'
  }
};

function loadNotebookStore() {
  try {
    const raw = localStorage.getItem(NOTEBOOK_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (_) {
    return {};
  }
}

function saveNotebookStore(store) {
  try {
    localStorage.setItem(NOTEBOOK_STORAGE_KEY, JSON.stringify(store));
  } catch (_) {}
}

function setSliderTrackProgress(inputEl) {
  if (!inputEl) return;
  const min = parseFloat(inputEl.min);
  const max = parseFloat(inputEl.max);
  const val = parseFloat(inputEl.value);
  const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 50;
  inputEl.style.setProperty('--pct', `${pct.toFixed(1)}%`);
}

export class SimulationShell {
  constructor(container, callbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.notebookOpen = true;
    this.notebookStore = loadNotebookStore();
    this.expProgress = new Map();
    this.lastSaveTs = 0;

    this.renderSkeleton();
    this.bindEvents();
  }

  getProgressRecord(expId) {
    if (!this.expProgress.has(expId)) {
      this.expProgress.set(expId, { tries: 0, lastKey: '', challengeSolved: false });
    }
    return this.expProgress.get(expId);
  }

  renderSkeleton() {
    this.container.classList.add('sim-glass-hero-card');
    this.container.innerHTML = `
      <!-- 1. Top Bilingual Header Bar (Matches Design Reference) -->
      <div class="sim-shell-topbar" role="region" aria-label="شريط أدوات التجربة">
        <div class="sim-topbar-main">
          <div class="sim-identity">
            <span class="sim-exp-code" id="shellExpCode" dir="ltr">EXP-040</span>
            <span class="engine-type-badge" id="engineTypeBadge" aria-live="polite">—</span>
            <h2 class="sim-shell-title sim-bilingual-title" id="simTitle">—</h2>
          </div>
          <div class="sim-topbar-actions">
            <button type="button" class="btn btn-light" id="shellResetBtn">↺ إعادة ضبط</button>
            <button type="button" class="btn btn-gold" id="shellHelpBtn">💡 ساعدني أفهم</button>
            <button type="button" class="btn btn-burgundy" id="runBtn">▶️ قراءة النتيجة والاهتزاز</button>
            <button type="button" class="btn btn-light" id="shellCloseExpBtn" title="العودة للرئيسية">✕ إغلاق</button>
          </div>
        </div>

        <!-- Compact Progress Strip -->
        <div class="sim-progress-strip">
          <div class="sim-progress-labels">
            <span class="sim-step-pill" id="shellVarCounter">جرّب المتغيرات: 0/3</span>
            <span class="sim-step-pill" id="shellChallengeStatus">سؤال التحدي: بانتظار الإجابة</span>
            <strong class="sim-progress-pct" id="shellProgressPct" dir="ltr">0%</strong>
          </div>
          <div class="sim-progress-track" role="progressbar" id="shellProgressBar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
            <div class="sim-progress-fill" id="shellProgressFill" style="width:0%"></div>
          </div>
        </div>

        <!-- AI "Help Me Understand" Live Drawer -->
        <div class="shell-help-panel" id="shellHelpPanel" hidden role="region" aria-live="polite">
          <div class="shell-help-header">
            <strong id="shellHelpTitle">💡 شرح ذكي لقيمك الحالية</strong>
            <button type="button" class="btn btn-light" id="shellHelpCloseBtn" style="padding:4px 9px;" aria-label="إغلاق الشرح">✖</button>
          </div>
          <p id="shellHelpBody" class="shell-help-body"></p>
        </div>
      </div>

      <!-- 2. WORLD-CLASS 2-COLUMN 4K 3D LAB STAGE (Wide Interactive 3D Model + Scientific Controls) -->
      <div class="sim-2col-stage" dir="ltr">
        <!-- LEFT MAIN STAGE: Wide 4K 3D Scientific Apparatus Viewport + 3 Luminous Telemetry Badges -->
        <div class="sim-stage-col">
          <div class="sim-3d-viewport">
            <canvas id="simCanvas" dir="ltr" width="560" height="380" role="img" aria-label="مجسم ثلاثي الأبعاد تفاعلي عالي الدقة لجهاز التجربة العلمية"></canvas>
          </div>
          <div class="sim-status-badges" aria-live="polite">
            <span class="sim-stat-badge" id="m1Val" dir="ltr">pH: 7.00</span>
            <span class="sim-stat-badge" id="statusBadgeVar1" dir="ltr">Volume: 25.0 mL</span>
            <span class="sim-stat-badge state-badge" id="m3Val" data-tone="optimal">Neutralized</span>
            <span id="m2Val" class="sr-only">440 Hz</span>
          </div>
        </div>

        <!-- RIGHT CONTROL PANEL: Live Glowing Range Sliders + Presets + Live Causal Observation -->
        <div class="sim-sliders-col">
          <div class="slider-group glow-slider-card glow-s1" id="sliderGroup1">
            <div class="glow-slider-head">
              <label for="slider1" id="s1Label" class="glow-slider-label">—</label>
              <div class="glow-slider-right">
                <span id="s1Val" class="glow-slider-val" dir="ltr">—</span>
                <span class="live-pill">Live</span>
              </div>
            </div>
            <input type="range" id="slider1" class="glow-range glow-range-1" min="0" max="50" value="25" step="0.5" />
            <div class="slider-bounds" dir="ltr"><span id="s1Min">0</span><span id="s1Max">50</span></div>
          </div>

          <div class="slider-group glow-slider-card glow-s2" id="sliderGroup2">
            <div class="glow-slider-head">
              <label for="slider2" id="s2Label" class="glow-slider-label">—</label>
              <div class="glow-slider-right">
                <span id="s2Val" class="glow-slider-val" dir="ltr">—</span>
                <span class="live-pill">Live</span>
              </div>
            </div>
            <input type="range" id="slider2" class="glow-range glow-range-2" min="0.05" max="0.20" value="0.10" step="0.01" />
            <div class="slider-bounds" dir="ltr"><span id="s2Min">0.05</span><span id="s2Max">0.20</span></div>
          </div>

          <div class="slider-group glow-slider-card glow-s3" id="sliderGroup3" hidden>
            <div class="glow-slider-head">
              <label for="slider3" id="s3Label" class="glow-slider-label">—</label>
              <div class="glow-slider-right">
                <span id="s3Val" class="glow-slider-val" dir="ltr">—</span>
                <span class="live-pill">Live</span>
              </div>
            </div>
            <input type="range" id="slider3" class="glow-range glow-range-3" min="5" max="60" value="25" step="1" />
            <div class="slider-bounds" dir="ltr"><span id="s3Min">5</span><span id="s3Max">60</span></div>
          </div>

          <div class="preset-row sim-presets-compact">
            <button type="button" class="btn btn-light" id="btnLow">قيمة منخفضة</button>
            <button type="button" class="btn btn-gold" id="btnMid">قيمة متوسطة</button>
            <button type="button" class="btn btn-light" id="btnHigh">قيمة مرتفعة</button>
          </div>

          <div class="live-observation-card" id="liveObservationCard" dir="rtl" aria-live="polite">
            <strong id="liveObservationTitle">🔬 الملاحظة العلمية الحية</strong>
            <p id="liveObservationBody">—</p>
          </div>
        </div>
      </div>

      <!-- Bidi-Safe Scientific Law & Formula Bar -->
      <div class="formula-bar" id="formulaBar" aria-live="polite">—</div>

      <!-- 3. Lower Workspace Grid: Challenge & Audio-Visual Lesson + Collapsible Lab Notebook -->
      <div class="sim-lower-grid">
        <div class="sim-lower-left">
          <div class="challenge-box" id="challengeBox" role="region" aria-labelledby="mqTitle">
            <div class="challenge-header">
              <h3 id="mqTitle">🎯 سؤال التحدي</h3>
              <button type="button" class="btn btn-light" id="mqSpeakBtn">🔊 استمع للسؤال</button>
            </div>
            <p class="challenge-question" id="mqQuestion">—</p>
            <div class="challenge-options" id="mqOptions" role="group" aria-label="خيارات سؤال التحدي"></div>
            <div class="challenge-feedback" id="mqFeedback" aria-live="polite"></div>
          </div>

          <div class="video-wrapper">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <strong id="videoTitle">🎬 الشرح المرئي والصوتي للتجربة</strong>
              <button type="button" class="btn btn-burgundy" id="autoLessonBtn">▶️ تشغيل الفيديو التفاعلي بالصوت</button>
            </div>
            <div id="lessonStage" style="display:none; margin-top:10px; padding:12px; background:#070d19; color:#f8fafc; border-radius:12px; border:1.5px solid #38bdf8;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <span id="lessonStepBadge" style="background:#38bdf8; color:#070d19; padding:2px 10px; border-radius:999px; font-weight:800; font-size:0.76rem;">الخطوة 1 / 4</span>
                <span id="lessonPlayingDot" style="color:#34d399; font-size:0.78rem; font-weight:700;">● شرح صوتي حيّ</span>
              </div>
              <p id="lessonCaption" style="margin:6px 0 8px; font-size:0.88rem; line-height:1.6;"></p>
              <div style="height:6px; background:#334155; border-radius:999px; overflow:hidden;">
                <div id="lessonProgress" style="height:100%; width:0%; background:linear-gradient(90deg, #38bdf8, #a855f7); transition:width 0.4s;"></div>
              </div>
            </div>
            <details style="margin-top:10px;">
              <summary id="videoSummary" style="cursor:pointer; font-size:0.8rem; color:var(--text-muted); font-weight:700;">+ إضافة رابط يوتيوب خارجي (اختياري)</summary>
              <div style="display:flex; gap:6px; margin-top:8px;">
                <input type="text" id="videoUrlInput" placeholder="الصق رابط الفيديو هنا..." style="flex:1;" />
                <button type="button" class="btn btn-light" id="videoBtn">عرض</button>
              </div>
              <iframe id="videoFrame" class="video-frame" style="display:none;" title="فيديو الشرح العلمي" allowfullscreen></iframe>
            </details>
          </div>
        </div>

        <aside class="sim-lower-right" aria-label="دفتر القياسات">
          <section class="notebook-box" aria-labelledby="notebookToggleBtn">
            <div class="notebook-header">
              <button type="button" class="notebook-toggle" id="notebookToggleBtn" aria-expanded="true" aria-controls="notebookBody">
                <span id="notebookTitleText">📓 دفتر القياسات</span>
                <span class="notebook-count-pill" id="notebookCountPill">0</span>
                <span class="notebook-chevron" id="notebookChevron" aria-hidden="true">▴</span>
              </button>
              <div class="notebook-actions">
                <button type="button" class="btn btn-gold" id="notebookSaveBtn">➕ حفظ قراءة (X)</button>
                <button type="button" class="btn btn-light" id="notebookExportBtn" title="تصدير تقرير المختبر">📄 تصدير</button>
                <button type="button" class="btn btn-light" id="notebookClearBtn">🗑️ مسح</button>
              </div>
            </div>
            <div class="notebook-body" id="notebookBody">
              <div id="notebookContent" aria-live="polite"></div>
            </div>
          </section>
        </aside>
      </div>
    `;
  }

  bindEvents() {
    document.getElementById('shellResetBtn')?.addEventListener('click', () => this.resetExperiment());
    document.getElementById('shellHelpBtn')?.addEventListener('click', () => this.helpMeUnderstand());
    document.getElementById('shellCloseExpBtn')?.addEventListener('click', () => this.callbacks.onCloseExperiment?.());
    document.getElementById('shellHelpCloseBtn')?.addEventListener('click', () => {
      const panel = document.getElementById('shellHelpPanel');
      if (panel) panel.hidden = true;
    });

    document.getElementById('notebookToggleBtn')?.addEventListener('click', () => this.toggleNotebook());
    document.getElementById('notebookSaveBtn')?.addEventListener('click', () => this.saveCurrentReading(true));
    document.getElementById('notebookExportBtn')?.addEventListener('click', () => this.exportLabReport());
    document.getElementById('notebookClearBtn')?.addEventListener('click', () => this.clearNotebookForCurrent());
  }

  toggleNotebook(forceState = null) {
    this.notebookOpen = forceState !== null ? Boolean(forceState) : !this.notebookOpen;
    const body = document.getElementById('notebookBody');
    const btn = document.getElementById('notebookToggleBtn');
    const chev = document.getElementById('notebookChevron');
    if (body) body.hidden = !this.notebookOpen;
    btn?.setAttribute('aria-expanded', String(this.notebookOpen));
    if (chev) chev.textContent = this.notebookOpen ? '▴' : '▾';
  }

  loadExperiment(exp) {
    if (!exp) return;
    const isAr = state.lang === 'ar';
    const codeEl = document.getElementById('shellExpCode');
    const titleEl = document.getElementById('simTitle');
    const badgeEl = document.getElementById('engineTypeBadge');
    const formulaBar = document.getElementById('formulaBar');
    const helpPanel = document.getElementById('shellHelpPanel');

    const paddedNum = String(exp.num).padStart(3, '0');
    if (codeEl) codeEl.textContent = `EXP-${paddedNum}`;
    if (titleEl) {
      titleEl.innerHTML = isAr
        ? `<span class="title-primary">${exp.icon} التجربة النشطة: ${exp.ar}</span> <span class="title-sep">|</span> <span class="title-secondary" dir="ltr">Active: ${exp.en}</span>`
        : `<span class="title-primary">${exp.icon} Active: ${exp.en}</span> <span class="title-sep">|</span> <span class="title-secondary" dir="rtl">${exp.ar}</span>`;
    }
    if (badgeEl) {
      const meta = ENGINE_TYPE_LABELS[exp.engineType] || ENGINE_TYPE_LABELS.physics;
      badgeEl.textContent = `${meta.icon} ${isAr ? meta.ar : meta.en}`;
      badgeEl.setAttribute('data-engine-type', exp.engineType);
    }
    if (formulaBar) {
      formulaBar.style.borderInlineStartColor = exp.c1 || 'var(--accent-cyan)';
      formulaBar.setAttribute('dir', isAr ? 'rtl' : 'ltr');
      formulaBar.innerHTML = formatBidiHtml(isAr ? exp.formula.ar : exp.formula.en, state.lang);
    }
    if (helpPanel) helpPanel.hidden = true;

    // Configure 2 or 3 true scientific variables
    const vars = exp.variables || [];
    for (let i = 0; i < 3; i++) {
      const idx = i + 1;
      const group = document.getElementById(`sliderGroup${idx}`);
      const lbl = document.getElementById(`s${idx}Label`);
      const minEl = document.getElementById(`s${idx}Min`);
      const maxEl = document.getElementById(`s${idx}Max`);
      const input = document.getElementById(`slider${idx}`);
      const vMeta = vars[i];

      if (!vMeta) {
        if (group) group.hidden = true;
        continue;
      }
      if (group) group.hidden = false;
      if (lbl) {
        lbl.innerHTML = `<span dir="ltr">${vMeta.labelEn}</span> <span class="lbl-slash">/</span> <span dir="rtl">${vMeta.labelAr}</span>`;
      }
      if (input) {
        input.min = String(vMeta.min);
        input.max = String(vMeta.max);
        input.step = String(vMeta.step);
        input.value = String(vMeta.default);
        input.setAttribute('aria-label', isAr ? vMeta.labelAr : vMeta.labelEn);
        setSliderTrackProgress(input);
      }
      const u = isAr ? (vMeta.unitAr || vMeta.unit || '') : (vMeta.unitEn || vMeta.unit || '');
      if (minEl) minEl.textContent = `${vMeta.min} ${u}`.trim();
      if (maxEl) maxEl.textContent = `${vMeta.max} ${u}`.trim();
    }

    this.applyLanguage();
    this.renderProgress(exp);
    this.renderNotebook(exp);
  }

  updateLiveVisuals(exp, v1, v2, evalRes, v3 = undefined) {
    if (!exp || !evalRes) return;

    // Update glowing track fill progress on all active sliders
    setSliderTrackProgress(document.getElementById('slider1'));
    setSliderTrackProgress(document.getElementById('slider2'));
    setSliderTrackProgress(document.getElementById('slider3'));

    // Update the 3 Luminous Status Badges beneath the Live Interactive Chart
    const var1 = exp.variables?.[0];
    const isAr = state.lang === 'ar';
    const bVar1 = document.getElementById('statusBadgeVar1');
    if (bVar1 && var1) {
      const shortName = isAr ? var1.labelAr.split('(')[0].trim() : var1.labelEn.split('(')[0].trim();
      const unit = isAr ? (var1.unitAr || var1.unit || '') : (var1.unitEn || var1.unit || '');
      bVar1.setAttribute('dir', isAr ? 'rtl' : 'ltr');
      bVar1.innerHTML = `${shortName}: <span dir="ltr" style="unicode-bidi:isolate;">${v1} ${unit}</span>`;
    }

    const m3 = document.getElementById('m3Val');
    if (m3) {
      m3.setAttribute('data-tone', evalRes.stateTone || (evalRes.milestone ? 'optimal' : 'info'));
    }

    // Update Live Causal Scientific Observation Card
    const obsCard = document.getElementById('liveObservationCard');
    const obsBody = document.getElementById('liveObservationBody');
    if (obsCard) obsCard.setAttribute('dir', isAr ? 'rtl' : 'ltr');
    if (obsBody) {
      obsBody.innerHTML = formatBidiHtml(evalRes.summary || `${evalRes.output} — ${evalRes.state}`, state.lang);
    }
  }

  recordVariableTrial(exp, v1, v2, v3 = '') {
    if (!exp) return;
    const rec = this.getProgressRecord(exp.id);
    const key = `${v1}|${v2}|${v3}`;
    if (key !== rec.lastKey) {
      rec.lastKey = key;
      if (rec.tries < REQUIRED_VARIABLE_TRIALS) {
        rec.tries += 1;
        this.renderProgress(exp);
      }
    }
  }

  markChallengeSolved(exp) {
    if (!exp) return;
    const rec = this.getProgressRecord(exp.id);
    if (!rec.challengeSolved) {
      rec.challengeSolved = true;
      this.renderProgress(exp);
    }
  }

  renderProgress(exp) {
    if (!exp) return;
    const rec = this.getProgressRecord(exp.id);
    const t = SHELL_TEXT[state.lang];
    const varPct = Math.min(1, rec.tries / REQUIRED_VARIABLE_TRIALS) * 50;
    const chPct = rec.challengeSolved ? 50 : 0;
    const totalPct = Math.round(varPct + chPct);

    const varEl = document.getElementById('shellVarCounter');
    const chEl = document.getElementById('shellChallengeStatus');
    const pctEl = document.getElementById('shellProgressPct');
    const fillEl = document.getElementById('shellProgressFill');
    const barEl = document.getElementById('shellProgressBar');

    if (varEl) {
      varEl.textContent = t.varsProgress(rec.tries, REQUIRED_VARIABLE_TRIALS);
      varEl.classList.toggle('done', rec.tries >= REQUIRED_VARIABLE_TRIALS);
    }
    if (chEl) {
      chEl.textContent = t.challengeProgress(rec.challengeSolved);
      chEl.classList.toggle('done', rec.challengeSolved);
    }
    if (pctEl) pctEl.textContent = `${totalPct}%`;
    if (fillEl) fillEl.style.width = `${totalPct}%`;
    if (barEl) barEl.setAttribute('aria-valuenow', String(totalPct));
  }

  resetExperiment() {
    const exp = state.currentExp;
    if (!exp) return;
    (exp.variables || []).forEach((vMeta, idx) => {
      const el = document.getElementById(`slider${idx + 1}`);
      if (el) {
        el.value = String(vMeta.default);
        setSliderTrackProgress(el);
      }
    });

    this.callbacks.onValuesReset?.();
    triggerRumble('soft', 0.45);
    speakText(SHELL_TEXT[state.lang].resetToast, state.lang);
  }

  saveCurrentReading(openDrawer = false) {
    const now = performance.now();
    if (now - this.lastSaveTs < 320) return null;
    this.lastSaveTs = now;

    const exp = state.currentExp;
    const evalRes = state.currentEval;
    if (!exp || !evalRes) return null;

    const isAr = state.lang === 'ar';
    const v1 = document.getElementById('slider1')?.value ?? String(exp.variables[0].default);
    const v2 = document.getElementById('slider2')?.value ?? String(exp.variables[1].default);
    const v3Meta = exp.variables[2];
    const v3 = v3Meta ? (document.getElementById('slider3')?.value ?? String(v3Meta.default)) : null;

    if (!Array.isArray(this.notebookStore[exp.id])) {
      this.notebookStore[exp.id] = [];
    }

    const entry = {
      trial: this.notebookStore[exp.id].length + 1,
      v1: `${v1} ${isAr ? exp.variables[0].unitAr : exp.variables[0].unitEn}`.trim(),
      v2: `${v2} ${isAr ? exp.variables[1].unitAr : exp.variables[1].unitEn}`.trim(),
      v3: v3Meta ? `${v3} ${isAr ? v3Meta.unitAr : v3Meta.unitEn}`.trim() : null,
      output: evalRes.output,
      state: evalRes.state
    };

    this.notebookStore[exp.id].push(entry);
    saveNotebookStore(this.notebookStore);
    this.renderNotebook(exp);

    if (openDrawer) this.toggleNotebook(true);
    playSensoryEffect('chime', 0.6);
    triggerRumble('soft', 0.55);

    const toast = SHELL_TEXT[state.lang].savedToast(entry.trial);
    if (openDrawer) speakText(`${toast} ${evalRes.summary}`, state.lang);
    return entry;
  }

  clearNotebookForCurrent() {
    const exp = state.currentExp;
    if (!exp) return;
    this.notebookStore[exp.id] = [];
    saveNotebookStore(this.notebookStore);
    this.renderNotebook(exp);
  }

  /**
   * Export an accessible UTF-8 bilingual Lab Report so a blind student can submit work independently.
   */
  exportLabReport() {
    const exp = state.currentExp;
    if (!exp) return;
    const entries = this.notebookStore[exp.id] || [];
    const t = SHELL_TEXT[state.lang];
    const isAr = state.lang === 'ar';

    if (!entries.length) {
      speakText(t.exportEmpty, state.lang);
      return;
    }

    const code = `EXP-${String(exp.num).padStart(3, '0')}`;
    const rec = this.getProgressRecord(exp.id);
    const lines = [
      `SenseLab — Interactive Sensory Science Lab Report`,
      `=================================================`,
      `Experiment Code: ${code}`,
      `Arabic Title:    ${exp.ar}`,
      `English Title:   ${exp.en}`,
      `Formula:         ${exp.formula.en}`,
      `Date:            ${new Date().toLocaleString()}`,
      `Challenge Quiz:  ${rec.challengeSolved ? 'Completed (Correct)' : 'Pending'}`,
      ``,
      `Saved Lab Notebook Readings (${entries.length}):`,
      `-------------------------------------------------`
    ];

    entries.forEach((e) => {
      const v3Part = e.v3 ? ` | ${exp.variables[2]?.labelEn || 'V3'}: ${e.v3}` : '';
      lines.push(
        `#${e.trial} | ${exp.variables[0].labelEn}: ${e.v1} | ${exp.variables[1].labelEn}: ${e.v2}${v3Part} => ${e.output} (${e.state})`
      );
    });

    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SenseLab_${code}_Report.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    playSensoryEffect('chime', 0.7);
    triggerRumble('soft', 0.5);
    speakText(isAr ? `${t.exportSuccess} عدد القياسات ${entries.length}.` : `${t.exportSuccess} ${entries.length} readings saved.`, state.lang);
  }

  renderNotebook(exp) {
    if (!exp) return;
    const entries = this.notebookStore[exp.id] || [];
    const t = SHELL_TEXT[state.lang];
    const isAr = state.lang === 'ar';
    const countEl = document.getElementById('notebookCountPill');
    const contentEl = document.getElementById('notebookContent');

    if (countEl) countEl.textContent = String(entries.length);
    if (!contentEl) return;

    if (!entries.length) {
      contentEl.innerHTML = `<p class="notebook-empty">${t.notebookEmpty}</p>`;
      return;
    }

    const hasV3 = Boolean(exp.variables?.[2]);
    const v1Head = isAr ? exp.variables[0].labelAr : exp.variables[0].labelEn;
    const v2Head = isAr ? exp.variables[1].labelAr : exp.variables[1].labelEn;
    const v3Head = hasV3 ? (isAr ? exp.variables[2].labelAr : exp.variables[2].labelEn) : '';

    const rows = entries.map((e) => `
      <tr>
        <td dir="ltr">${e.trial}</td>
        <td dir="ltr">${e.v1}</td>
        <td dir="ltr">${e.v2}</td>
        ${hasV3 ? `<td dir="ltr">${e.v3 || '—'}</td>` : ''}
        <td dir="ltr"><strong>${e.output}</strong></td>
        <td>${e.state}</td>
      </tr>
    `).join('');

    contentEl.innerHTML = `
      <div class="notebook-table-wrap">
        <table class="notebook-table">
          <thead>
            <tr>
              <th>${t.colTrial}</th>
              <th>${v1Head}</th>
              <th>${v2Head}</th>
              ${hasV3 ? `<th>${v3Head}</th>` : ''}
              <th>${t.colOutput}</th>
              <th>${t.colState}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  async helpMeUnderstand() {
    const exp = state.currentExp;
    const evalRes = state.currentEval;
    if (!exp || !evalRes) return;

    const panel = document.getElementById('shellHelpPanel');
    const body = document.getElementById('shellHelpBody');
    const title = document.getElementById('shellHelpTitle');
    const isAr = state.lang === 'ar';
    const t = SHELL_TEXT[state.lang];

    if (title) title.textContent = t.helpTitle;
    if (panel) panel.hidden = false;
    if (body) {
      body.setAttribute('dir', isAr ? 'rtl' : 'ltr');
      body.textContent = t.helpLoading;
    }

    const v1 = document.getElementById('slider1')?.value ?? exp.variables[0].default;
    const v2 = document.getElementById('slider2')?.value ?? exp.variables[1].default;
    const v3Meta = exp.variables[2];
    const v3 = v3Meta ? (document.getElementById('slider3')?.value ?? v3Meta.default) : '';
    const v1Name = isAr ? exp.variables[0].labelAr : exp.variables[0].labelEn;
    const v2Name = isAr ? exp.variables[1].labelAr : exp.variables[1].labelEn;
    const v1Unit = isAr ? exp.variables[0].unitAr : exp.variables[0].unitEn;
    const v2Unit = isAr ? exp.variables[1].unitAr : exp.variables[1].unitEn;
    const v3Desc = v3Meta
      ? (isAr ? ` و ${v3Meta.labelAr} = ${v3} ${v3Meta.unitAr}` : ` and ${v3Meta.labelEn} = ${v3} ${v3Meta.unitEn}`)
      : '';

    const cacheKey = `help::${state.lang}::${exp.id}::${v1}::${v2}::${v3}`;
    const prompt = isAr
      ? `اشرح للطالب باللغة العربية فقط في 3 جمل واضحة لماذا أعطت تجربة "${exp.ar}" الناتج "${evalRes.output}" والحالة "${evalRes.state}" عندما كان ${v1Name} = ${v1} ${v1Unit} و ${v2Name} = ${v2} ${v2Unit}${v3Desc}.`
      : `Explain in English only in 3 clear sentences why "${exp.en}" produced output "${evalRes.output}" (${evalRes.state}) when ${v1Name} = ${v1} ${v1Unit} and ${v2Name} = ${v2} ${v2Unit}${v3Desc}.`;

    const cached = getCachedGeminiReply(cacheKey);
    if (cached) {
      if (body) body.innerHTML = formatBidiHtml(cached, state.lang);
      speakText(cached, state.lang);
      return;
    }

    let streamedText = '';
    const isOffline = navigator.onLine === false;

    if (!isOffline) {
      stopAllAudio();
      const res = await streamGeminiPrompt(prompt, {
        lang: state.lang,
        cacheKey,
        onToken: (_delta, full) => {
          if (body) body.innerHTML = formatBidiHtml(full, state.lang);
        },
        onSentence: (sentence) => {
          speakText(sentence, state.lang, { queue: true });
        }
      });
      streamedText = res.text;
    }

    if (!streamedText) {
      const explanation = isAr
        ? `في تجربة "${exp.ar}"، عندما ضبطت ${v1Name} على ${v1} ${v1Unit} و${v2Name} على ${v2} ${v2Unit}${v3Desc}، كان الناتج ${evalRes.output} (${evalRes.state}). ${exp.challenge.explainAr} ${t.aiOfflineHint}`
        : `In "${exp.en}", with ${v1Name} = ${v1} ${v1Unit} and ${v2Name} = ${v2} ${v2Unit}${v3Desc}, the live result is ${evalRes.output} (${evalRes.state}). ${exp.challenge.explainEn} ${t.aiOfflineHint}`;
      if (body) body.innerHTML = formatBidiHtml(explanation, state.lang);
      if (isOffline) announceAssertive(explanation);
      speakText(explanation, state.lang);
    }
  }

  applyLanguage() {
    const t = SHELL_TEXT[state.lang];
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setText('shellResetBtn', t.resetBtn);
    setText('shellHelpBtn', t.helpBtn);
    setText('shellCloseExpBtn', t.closeExpBtn);
    setText('liveObservationTitle', t.obsTitle);
    setText('shellHelpTitle', t.helpTitle);
    setText('notebookTitleText', t.notebookTitle);
    setText('notebookSaveBtn', t.notebookSave);
    setText('notebookExportBtn', t.notebookExport);
    setText('notebookClearBtn', t.notebookClear);

    if (state.currentExp) {
      this.renderProgress(state.currentExp);
      this.renderNotebook(state.currentExp);
    }
  }
}
