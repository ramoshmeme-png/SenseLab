/**
 * Accessible Challenge Question (سؤال التحدي) module.
 * Renders tailored bilingual questions for every experiment with immediate
 * visual, screen-reader (aria-live), speech, and haptic feedback.
 */

import { state } from './state.js';
import { uiText } from './i18n.js';
import { formatBidiHtml } from './chatbot.js';
import { speakText, playSensoryEffect, triggerRumble, announceAssertive } from '../engine/sensory.js';

export function renderChallenge(exp, onSolved = null) {
  const titleEl = document.getElementById('mqTitle');
  const qEl = document.getElementById('mqQuestion');
  const optsEl = document.getElementById('mqOptions');
  const fbEl = document.getElementById('mqFeedback');
  const speakBtn = document.getElementById('mqSpeakBtn');

  if (!exp || !exp.challenge || !titleEl || !qEl || !optsEl || !fbEl) return;

  const isAr = state.lang === 'ar';
  const t = uiText[state.lang];
  const ch = exp.challenge;

  titleEl.textContent = t.challengeTitle;
  if (speakBtn) speakBtn.textContent = t.challengeSpeakBtn;
  qEl.setAttribute('dir', isAr ? 'rtl' : 'ltr');
  qEl.innerHTML = formatBidiHtml(isAr ? ch.qAr : ch.qEn, state.lang);
  fbEl.textContent = '';
  fbEl.className = 'challenge-feedback';
  optsEl.innerHTML = '';

  const options = isAr ? ch.oAr : ch.oEn;
  options.forEach((txt, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'master-quiz-opt';
    btn.setAttribute('dir', isAr ? 'rtl' : 'ltr');
    btn.innerHTML = formatBidiHtml(`${idx + 1}. ${txt}`, state.lang);
    btn.setAttribute('aria-pressed', 'false');

    btn.addEventListener('click', () => {
      optsEl.querySelectorAll('.master-quiz-opt').forEach(b => {
        b.classList.remove('ok', 'bad');
        b.setAttribute('aria-pressed', 'false');
      });

      const ok = idx === ch.ans;
      btn.classList.add(ok ? 'ok' : 'bad');
      btn.setAttribute('aria-pressed', 'true');

      const explain = isAr ? ch.explainAr : ch.explainEn;
      const msg = ok
        ? `${t.challengeOk} ${explain}`
        : t.challengeBad;

      fbEl.setAttribute('dir', isAr ? 'rtl' : 'ltr');
      fbEl.innerHTML = formatBidiHtml(msg, state.lang);
      fbEl.className = `challenge-feedback ${ok ? 'ok' : 'bad'}`;

      if (ok) {
        playSensoryEffect('chime', 0.8, 0);
        triggerRumble('jolt', 0.65);
        if (typeof onSolved === 'function') onSolved(exp);
      } else {
        playSensoryEffect('alert', 0.6, 0);
        triggerRumble('jolt', 0.45);
        announceAssertive(msg);
      }
      speakText(msg, state.lang);
    });

    btn.addEventListener('focus', () => {
      if (state.blindMode) speakText(`${idx + 1}. ${txt}`, state.lang);
    });

    optsEl.appendChild(btn);
  });
}

export function speakChallenge() {
  const exp = state.currentExp;
  if (!exp || !exp.challenge) return;
  const isAr = state.lang === 'ar';
  const ch = exp.challenge;
  const qText = isAr ? ch.qAr : ch.qEn;
  const opts = (isAr ? ch.oAr : ch.oEn).map((o, i) => `${i + 1}: ${o}`).join('. ');
  const full = isAr
    ? `سؤال التحدي: ${qText}. الخيارات: ${opts}`
    : `Challenge Question: ${qText}. Options: ${opts}`;
  speakText(full, state.lang);
}
