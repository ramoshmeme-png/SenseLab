/**
 * Interactive 4-Step Bilingual Audio-Visual Step Reader & External YouTube Loader (ui/lesson.js)
 * - Waits cleanly for EVERY word of the current step to finish speaking (`onEnd` callback)
 *   before advancing after a calm 1.2s pause — NEVER cuts off mid-sentence!
 * - Uses calm, clear educational narration pace (rate: 0.90) with experiment-specific live values.
 */

import { state } from './state.js';
import { uiText } from './i18n.js';
import { speakText, stopAllAudio, isTtsMuted } from '../engine/sensory.js';

let lessonStepTimer = null;
let lessonSafetyTimer = null;
let lessonRunId = 0;

export function stopAutoLesson() {
  lessonRunId += 1;
  state.lessonRunning = false;
  clearTimeout(lessonStepTimer);
  clearTimeout(lessonSafetyTimer);
  const st = document.getElementById('lessonStage');
  const btn = document.getElementById('autoLessonBtn');
  if (st) st.style.display = 'none';
  if (btn) btn.textContent = uiText[state.lang].autoLessonStart;
}

export function toggleAutoLesson(applyPreset) {
  if (state.lessonRunning) {
    stopAutoLesson();
    stopAllAudio();
    return;
  }
  const exp = state.currentExp;
  if (!exp) return;

  lessonRunId += 1;
  const myRunId = lessonRunId;
  state.lessonRunning = true;
  const st = document.getElementById('lessonStage');
  const btn = document.getElementById('autoLessonBtn');
  if (st) st.style.display = 'block';
  if (btn) btn.textContent = uiText[state.lang].autoLessonStop;

  const v1Meta = exp.variables?.[0];
  const v1NameAr = v1Meta?.labelAr || 'المتغير الأول';
  const v1NameEn = v1Meta?.labelEn || 'the primary variable';

  const steps = [
    {
      mode: 'low',
      pct: 25,
      buildText(isAr, ev) {
        return isAr
          ? `الخطوة الأولى: أهلاً بك في تجربة ${exp.ar}. نبدأ بقيمة منخفضة لـ ${v1NameAr}. الناتج الآن ${ev?.output || ''}، والحالة ${ev?.state || ''}.`
          : `Step 1: Welcome to ${exp.en}. Starting at a low value of ${v1NameEn}. Current reading is ${ev?.output || ''}, state is ${ev?.state || ''}.`;
      }
    },
    {
      mode: 'mid',
      pct: 55,
      buildText(isAr, ev) {
        return isAr
          ? `الخطوة الثانية: ننتقل الآن إلى الحالة المتوازنة أو المثالية في المجسّم التفاعلي. لاحظ تغيّر الناتج إلى ${ev?.output || ''}، والحالة ${ev?.state || ''}.`
          : `Step 2: Moving to the balanced optimal setting in the 3D lab model. Notice the reading changed to ${ev?.output || ''}, state is ${ev?.state || ''}.`;
      }
    },
    {
      mode: 'high',
      pct: 82,
      buildText(isAr, ev) {
        return isAr
          ? `الخطوة الثالثة: نرفع ${v1NameAr} إلى القيمة المرتفعة لمقارنة الاستجابة العلمية. الناتج وصل إلى ${ev?.output || ''}، والحالة ${ev?.state || ''}.`
          : `Step 3: Raising ${v1NameEn} to the high setting to compare the scientific response. Output reached ${ev?.output || ''}, state is ${ev?.state || ''}.`;
      }
    },
    {
      mode: 'mid',
      pct: 100,
      buildText(isAr) {
        return isAr
          ? `الخطوة الرابعة والأخيرة: أحسنت! يمكنك الآن اختبار فهمك في سؤال التحدي بالأسفل، أو تعديل المتغيرات بنفسك وحفظ قراءاتك بزر إكس.`
          : `Step 4: Great job! You can now test your understanding with the Challenge Question below, or adjust the variables yourself and save readings with Cross.`;
      }
    }
  ];

  let idx = 0;

  function scheduleNext() {
    clearTimeout(lessonSafetyTimer);
    if (!state.lessonRunning || myRunId !== lessonRunId) return;
    if (idx >= steps.length) {
      state.lessonRunning = false;
      if (btn) btn.textContent = uiText[state.lang].autoLessonReplay;
      return;
    }
    lessonStepTimer = setTimeout(runStep, 1200);
  }

  function runStep() {
    clearTimeout(lessonStepTimer);
    clearTimeout(lessonSafetyTimer);
    if (!state.lessonRunning || myRunId !== lessonRunId) return;
    if (idx >= steps.length) {
      state.lessonRunning = false;
      if (btn) btn.textContent = uiText[state.lang].autoLessonReplay;
      return;
    }

    const sp = steps[idx];
    const stepNum = idx + 1;
    idx += 1;

    applyPreset(sp.mode, false);
    const isAr = state.lang === 'ar';
    const text = sp.buildText(isAr, state.currentEval);

    const badge = document.getElementById('lessonStepBadge');
    const cap = document.getElementById('lessonCaption');
    const prog = document.getElementById('lessonProgress');
    if (badge) badge.textContent = isAr ? `الخطوة ${stepNum} / 4` : `Step ${stepNum} / 4`;
    if (cap) cap.textContent = text;
    if (prog) prog.style.width = `${sp.pct}%`;

    // If audio is muted or SpeechSynthesis unavailable, show caption calmly for 6s then advance
    if (isTtsMuted() || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      lessonStepTimer = setTimeout(scheduleNext, 6000);
      return;
    }

    // Safety guard (28s) ONLY in case the browser stalls without firing onend
    let advanced = false;
    const onFinished = () => {
      if (advanced || !state.lessonRunning || myRunId !== lessonRunId) return;
      advanced = true;
      scheduleNext();
    };
    lessonSafetyTimer = setTimeout(onFinished, 28000);

    // Wait for ALL speech chunks of this step to finish speaking 100% cleanly at calm rate 0.90!
    speakText(text, state.lang, { rate: 0.90, onEnd: onFinished });
  }

  runStep();
}

export function loadExternalVideo() {
  const input = document.getElementById('videoUrlInput');
  const frame = document.getElementById('videoFrame');
  if (!input || !frame) return;
  const raw = input.value.trim();
  if (!raw) return;

  let embed = raw;
  if (raw.includes('watch?v=')) embed = raw.replace('watch?v=', 'embed/');
  else if (raw.includes('shorts/')) embed = raw.replace('shorts/', 'embed/');
  else if (raw.includes('youtu.be/')) embed = raw.replace('youtu.be/', 'www.youtube.com/embed/');

  frame.src = embed;
  frame.style.display = 'block';
}
