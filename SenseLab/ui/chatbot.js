/**
 * Floating Draggable AI Scientist Assistant ("ذكية Zakiya" & "ذكي Zaki") (ui/chatbot.js)
 * - Collapsed by default as a compact (~60px) draggable glowing circular avatar bubble
 *   above the bottom telemetry bar (`bottom: 58px`, bottom-left in RTL / bottom-right in LTR).
 * - Expanded floating Dark Sci-Fi Glass drawer (`340–360px` wide, `max-height: 60vh`):
 *     * Synced character avatar + quick Zakiya/Zaki switcher
 *     * Mute/Speak toggle (`🔊`/`🔇`), Clear Chat (`🗑️`), Minimize (`×`)
 *     * Closes cleanly on `×`, `Esc`, `O` Circle, or `△` Triangle toggle
 *     * Honest Arabic voice warning banner if 0 Arabic voices are installed
 * - Per-experiment AND per-language scoped chat history (`expId::lang`) so stale messages
 *   never leak when switching experiments or toggling AR/EN.
 * - Active working Gemini model `gemini-2.5-flash` (+ fallback chain on 404/503) via
 *   Settings API key (`localStorage`) or `worker.js` proxy.
 * - Natural replies for greetings ("hi", "مرحبا"); honest offline/no-key notice (NEVER dumps formulas!).
 * - Strict RTL/LTR per-bubble direction & <span dir="ltr" style="unicode-bidi: isolate;"> for formulas.
 * - Voice input (`🎤` / `R3`) calls `stopAllAudio()` first, uses `ar-JO` (fallback `ar-SA`) / `en-US`,
 *   puts transcript into input & auto-sends.
 */

import { AVATARS } from '../data/assets.js';
import { state } from './state.js';
import { uiText } from './i18n.js';
import {
  speakText,
  stopAllAudio,
  announceAssertive,
  isTtsMuted,
  setTtsMuted,
  updateArabicVoiceBannerVisibility
} from '../engine/sensory.js';

export const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-flash-latest', 'gemini-3.0-flash', 'gemini-2.5-flash'];
const CACHE_STORAGE_KEY = 'senselab_gemini_cache_v4';
const WORKING_MODEL_KEY = 'senselab_working_gemini_model';
const MAX_CACHE_ITEMS = 60;

let discoveredModelId = (typeof localStorage !== 'undefined' && localStorage.getItem(WORKING_MODEL_KEY)) || null;

async function discoverActiveGeminiModel(key) {
  if (discoveredModelId) return discoveredModelId;
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
      headers: { 'x-goog-api-key': key }
    });
    if (!r.ok) return null;
    const data = await r.json();
    const models = (data?.models || []).filter((m) =>
      Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent')
    );
    const preferred =
      models.find((m) => /gemini-3\.5-flash-lite/i.test(m.name)) ||
      models.find((m) => /gemini-3.*flash(?!-image|-tts)/i.test(m.name)) ||
      models.find((m) => /gemini-flash-latest/i.test(m.name)) ||
      models.find((m) => /gemini-.*flash(?!-image|-tts)/i.test(m.name)) ||
      models.find((m) => /gemini/i.test(m.name));
    if (preferred?.name) {
      discoveredModelId = preferred.name.replace(/^models\//, '');
      return discoveredModelId;
    }
  } catch (_) {}
  return null;
}

/**
 * Diagnostic helper used by Settings modal "Test Gemini Connection" button.
 */
export async function testGeminiConnection() {
  refreshRemoteConfig();
  if (!geminiKey && !workerUrl) {
    return { ok: false, detail: state.lang === 'ar' ? 'لا يوجد مفتاح API محفوظ.' : 'No API key saved.' };
  }
  const result = await streamGeminiPrompt('Say OK in 2 words.', {
    lang: state.lang,
    systemInstruction: 'Reply briefly with OK.'
  });
  if (result.text) {
    return { ok: true, detail: `✅ Connected (${result.model || GEMINI_MODEL}): "${result.text}"` };
  }
  return {
    ok: false,
    detail: `❌ ${result.error || 'Failed'}${result.serverDetail ? ' — ' + result.serverDetail : ''}`
  };
}

let geminiKey = localStorage.getItem('senselab_gemini_key') || '';
let workerUrl = localStorage.getItem('senselab_worker_url') || '';
let chatOpen = false;
let activeRecognition = null;
let dragInitialized = false;

// Per-experiment AND per-language scoped chat logs: Map<`${expId}::${lang}`, Array<{sender, text, lang}>>
const scopedThreads = new Map();

export function refreshRemoteConfig() {
  geminiKey = (localStorage.getItem('senselab_gemini_key') || '').trim();
  workerUrl = (localStorage.getItem('senselab_worker_url') || '').trim();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Safely isolate Latin math/chemical equations & scientific units inside RTL Arabic text
 * using <span dir="ltr" style="unicode-bidi: isolate;">...</span> so formulas never scramble.
 */
export function formatBidiHtml(text, lang = 'ar') {
  const safe = escapeHtml(text);
  if (lang !== 'ar') return safe;

  const formulaRegex = /(?<![A-Za-z0-9_])(?:(?:pH|pOH|Kc|KE|PE|Rf|SN|Mw|VSEPR|PCR|DNA|RNA|ATP|PPE|EXP-\d+)(?:\s*[=≈<>≤≥+\-×÷/]\s*[-+0-9A-Za-z.²³⁰¹⁴⁵⁶⁷⁸⁹⁺⁻()\/÷×·]+)?|[A-Za-z][A-Za-z0-9_]*\s*[=≈<>≤≥]\s*[-+0-9A-Za-z.²³⁰¹⁴⁵⁶⁷⁸⁹⁺⁻()\/÷×·√\s]*[0-9A-Za-z)²³⁰¹⁴⁵⁶⁷⁸⁹⁺⁻]|(?:H⁺|OH⁻|Na⁺|Cl⁻|Ca²⁺|Mg²⁺|NaOH|HCl|NaCl|CO₂|H₂O|O₂|N₂|C₆H₁₂O₆|CH₄|NH₃)|-?\d+(?:\.\d+)?\s*(?:°C|mL|L|mol|M|mM|g\/cm³|g|kg|m\/s²|m\/s|N·m|N\/m|N|V|A|W|Ω|Hz|kPa|MPa|kJ|eV|mV|μF|μC|μN|mT|nm|ppm|km\/s|km|AU|M☉|kyr|bpm|atm|K|%))(?![A-Za-z0-9_])/g;

  return safe.replace(formulaRegex, (match) => `<span dir="ltr" style="unicode-bidi: isolate;">${match}</span>`);
}

function loadResponseCache() {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (_) {
    return {};
  }
}

function saveResponseCache(cache) {
  try {
    const keys = Object.keys(cache);
    if (keys.length > MAX_CACHE_ITEMS) {
      keys.sort((a, b) => (cache[a]?.ts || 0) - (cache[b]?.ts || 0));
      keys.slice(0, keys.length - MAX_CACHE_ITEMS).forEach((k) => delete cache[k]);
    }
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(cache));
  } catch (_) {}
}

export function getCachedGeminiReply(cacheKey) {
  const cache = loadResponseCache();
  return cache[cacheKey]?.reply || null;
}

export function setCachedGeminiReply(cacheKey, reply) {
  if (!cacheKey || !reply) return;
  const cache = loadResponseCache();
  cache[cacheKey] = { reply, ts: Date.now() };
  saveResponseCache(cache);
}

function getSelectedCharacterNames(lang) {
  const isGirl = (document.getElementById('charSelect')?.value || 'girl') === 'girl';
  if (lang === 'ar') {
    return isGirl ? { name: 'ذكية', role: 'مساعدتكِ العلمية' } : { name: 'ذكي', role: 'مساعدك العلمي' };
  }
  return isGirl ? { name: 'Zakiya', role: 'your SenseLab science assistant' } : { name: 'Zaki', role: 'your SenseLab science assistant' };
}

function getCurrentThreadKey(exp = state.currentExp, lang = state.lang) {
  return `${exp?.id || 'global'}::${lang}`;
}

function buildWelcomeText(exp, lang) {
  const char = getSelectedCharacterNames(lang);
  if (!exp) return uiText[lang].welcome;
  return lang === 'ar'
    ? `مرحباً! أنا ${char.name}. نحن الآن في تجربة "${exp.ar}" — اسألني أي سؤال عنها أو عن القيم التي تجرّبها.`
    : `Hi! I'm ${char.name}. We're exploring "${exp.en}" — ask me anything about this experiment or your live readings.`;
}

function buildSystemInstruction(lang) {
  const char = getSelectedCharacterNames(lang);
  const exp = state.currentExp;
  const evalRes = state.currentEval;
  const expContext = exp
    ? (lang === 'ar'
      ? `التجربة المفتوحة حالياً هي "${exp.ar}" (${exp.engineType})، المعادلة: ${exp.formula.ar}، والناتج الحالي: ${evalRes?.output || ''} (${evalRes?.state || ''}).`
      : `Current active experiment: "${exp.en}" (${exp.engineType}), formula: ${exp.formula.en}, live output: ${evalRes?.output || ''} (${evalRes?.state || ''}).`)
    : '';

  if (lang === 'ar') {
    return `أنت ${char.name}، ${char.role} في مختبر SenseLab الحسي التفاعلي.
قواعد صارمة:
1. أجب دائماً باللغة العربية الفصحى المبسّطة فقط (ممنوع الرد بالإنجليزية).
2. إذا ألقى الطالب التحية (مثل مرحباً، أهلاً، السلام عليكم، كيف حالك)، ردّ بتحية دافئة ومختصرة في جملة أو جملتين فقط ولا تسرد معادلة التجربة إلا إذا سألك عنها.
3. أجب باختصار في 2 إلى 3 جمل واضحة كنص عادي مناسب للقراءة الصوتية بدون رموز ماركداون أو نجوم أو لاتكس.
${expContext}`;
  }

  return `You are ${char.name}, ${char.role} in SenseLab Interactive Sensory Lab.
Strict rules:
1. ALWAYS respond strictly in clear English only (never reply in Arabic).
2. If the user says a casual greeting (like "hi", "hello", "hey", "how are you"), reply warmly and concisely in 1-2 sentences — do NOT dump the experiment formula unless they ask about it.
3. Keep answers to 2-3 clear plain-text sentences suitable for speech synthesis with no markdown, asterisks, or LaTeX.
${expContext}`;
}

/**
 * Shared streaming helper for Gemini (`gemini-2.5-flash` with fallback & optional Worker proxy).
 */
export async function streamGeminiPrompt(prompt, { lang = 'ar', cacheKey = null, systemInstruction = null, onToken = null, onSentence = null } = {}) {
  if (cacheKey) {
    const cached = getCachedGeminiReply(cacheKey);
    if (cached) {
      onToken?.(cached, cached);
      onSentence?.(cached);
      return { text: cached, fromCache: true, offline: false, status: 200, error: null };
    }
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { text: '', fromCache: false, offline: true, status: 0, error: 'offline' };
  }

  refreshRemoteConfig();
  if (!geminiKey && !workerUrl) {
    return { text: '', fromCache: false, offline: false, status: 0, error: 'no_api_key' };
  }

  const sysText = systemInstruction || buildSystemInstruction(lang);
  // Fast low-latency config: disable unnecessary thinking tokens & keep spoken replies crisp
  const fastRequestBody = JSON.stringify({
    systemInstruction: { parts: [{ text: sysText }] },
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      maxOutputTokens: 180,
      temperature: 0.45,
      thinkingConfig: { thinkingBudget: 0 }
    }
  });
  const compatRequestBody = JSON.stringify({
    systemInstruction: { parts: [{ text: sysText }] },
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { maxOutputTokens: 180, temperature: 0.45 }
  });

  const endpoints = [];
  if (workerUrl) {
    endpoints.push({
      label: 'worker',
      url: `${workerUrl.replace(/\/+$/, '')}/stream`,
      headers: { 'Content-Type': 'application/json' },
      body: compatRequestBody
    });
  } else {
    // Go straight to the last known working model first (zero wasted 404 round-trips!)
    const modelOrder = discoveredModelId
      ? [discoveredModelId, ...GEMINI_FALLBACK_MODELS.filter((m) => m !== discoveredModelId)]
      : GEMINI_FALLBACK_MODELS;
    modelOrder.forEach((m) => {
      endpoints.push({
        label: m,
        url: `https://generativelanguage.googleapis.com/v1beta/models/${m}:streamGenerateContent?alt=sse`,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiKey },
        body: fastRequestBody,
        compatBody: compatRequestBody
      });
    });
  }

  let res = null;
  let usedModel = GEMINI_MODEL;
  let lastStatus = 0;
  let lastError = null;
  let lastServerDetail = '';

  const tryEndpoint = async (ep) => {
    try {
      let r = await fetch(ep.url, {
        method: 'POST',
        headers: ep.headers,
        body: ep.body
      });
      // If a specific model doesn't accept thinkingConfig (HTTP 400), immediately retry cleanly without it
      if (r.status === 400 && ep.compatBody && ep.compatBody !== ep.body) {
        r = await fetch(ep.url, {
          method: 'POST',
          headers: ep.headers,
          body: ep.compatBody
        });
      }
      lastStatus = r.status;
      if (r.ok) {
        usedModel = ep.label;
        if (ep.label && ep.label !== 'worker') {
          discoveredModelId = ep.label;
          try { localStorage.setItem(WORKING_MODEL_KEY, ep.label); } catch (_) {}
        }
        return r;
      }
      const errTxt = await r.text().catch(() => '');
      try {
        const parsed = JSON.parse(errTxt);
        const msg = parsed?.error?.message || (Array.isArray(parsed) ? parsed[0]?.error?.message : '') || errTxt.slice(0, 180);
        lastServerDetail = String(msg).replace(/key=[^&\s]+/gi, 'key=***').slice(0, 180);
      } catch (_) {
        lastServerDetail = errTxt.replace(/key=[^&\s]+/gi, 'key=***').slice(0, 180);
      }
      lastError = `HTTP ${r.status}`;
      return null;
    } catch (e) {
      lastError = e?.message || 'network_error';
      return null;
    }
  };

  for (const ep of endpoints) {
    res = await tryEndpoint(ep);
    if (res) break;
    if (lastStatus && lastStatus !== 404 && lastStatus !== 503) {
      break;
    }
  }

  // Dynamically discover active Gemini model from /v1beta/models if all hardcoded IDs returned 404
  if (!res && !workerUrl && lastStatus === 404) {
    discoveredModelId = null;
    const dynamicModel = await discoverActiveGeminiModel(geminiKey);
    if (dynamicModel && !GEMINI_FALLBACK_MODELS.includes(dynamicModel)) {
      res = await tryEndpoint({
        label: dynamicModel,
        url: `https://generativelanguage.googleapis.com/v1beta/models/${dynamicModel}:streamGenerateContent?alt=sse`,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiKey },
        body: fastRequestBody,
        compatBody: compatRequestBody
      });
    }
  }

  if (!res || !res.ok) {
    if (lastServerDetail) {
      console.warn('Gemini API error detail:', lastError, lastServerDetail);
    }
    return {
      text: '',
      fromCache: false,
      offline: false,
      status: lastStatus,
      error: lastError || 'request_failed',
      serverDetail: lastServerDetail,
      model: usedModel
    };
  }

  if (!res.body || typeof res.body.getReader !== 'function') {
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const clean = raw.replace(/[#*$_`]/g, '').replace(/\n+/g, ' ').trim();
    if (clean) {
      onToken?.(clean, clean);
      onSentence?.(clean);
      if (cacheKey) setCachedGeminiReply(cacheKey, clean);
    }
    return { text: clean, fromCache: false, offline: false, status: 200, error: null };
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let sseBuffer = '';
  let fullText = '';
  let sentenceBuf = '';

  let firstSentenceEmitted = false;
  const emitReadySentences = (flushAll = false) => {
    // Emit the very first phrase early on comma/colon once >= 24 chars so speech starts almost instantly
    const boundaryRe = !firstSentenceEmitted && sentenceBuf.length >= 24
      ? /[^.!؟?،,؛:\n]+[.!؟?،,؛:\n]+/g
      : /[^.!؟?\n]+[.!؟?\n]+/g;
    let match;
    let lastEnd = 0;
    while ((match = boundaryRe.exec(sentenceBuf)) !== null) {
      const sentence = match[0].replace(/[#*$_`]/g, '').replace(/\s+/g, ' ').trim();
      lastEnd = boundaryRe.lastIndex;
      if (sentence) {
        firstSentenceEmitted = true;
        onSentence?.(sentence);
      }
    }
    if (lastEnd > 0) sentenceBuf = sentenceBuf.slice(lastEnd);
    if (flushAll) {
      const rem = sentenceBuf.replace(/[#*$_`]/g, '').replace(/\s+/g, ' ').trim();
      sentenceBuf = '';
      if (rem) onSentence?.(rem);
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    sseBuffer += decoder.decode(value, { stream: true });
    const lines = sseBuffer.split(/\r?\n/);
    sseBuffer = lines.pop() || '';

    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr || jsonStr === '[DONE]') continue;
      try {
        const chunk = JSON.parse(jsonStr);
        const delta = chunk?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        if (delta) {
          const cleanDelta = delta.replace(/[#*$_`]/g, '');
          fullText += cleanDelta;
          sentenceBuf += cleanDelta;
          onToken?.(cleanDelta, fullText.replace(/\s+/g, ' ').trim());
          emitReadySentences(false);
        }
      } catch (_) {}
    }
  }

  emitReadySentences(true);
  const finalClean = fullText.replace(/\s+/g, ' ').trim();
  if (finalClean && cacheKey) {
    setCachedGeminiReply(cacheKey, finalClean);
  }
  return { text: finalClean, fromCache: false, offline: false, status: 200, error: null, model: usedModel };
}

/**
 * Sync Zakiya & Zaki Base64 portraits across topbar pills, floating FAB, and floating drawer header.
 */
export function renderCharacter() {
  const sel = document.getElementById('charSelect');
  const nameEl = document.getElementById('chatName');
  const ch = sel ? sel.value : 'girl';
  const isGirl = ch === 'girl';
  const t = uiText[state.lang];

  if (nameEl) {
    nameEl.textContent = isGirl ? t.chatGirl : t.chatBoy;
  }

  const imgPairs = [
    ['pillImgZakiya', AVATARS.girl],
    ['pillImgZaki', AVATARS.boy],
    ['botAvatar', isGirl ? AVATARS.girl : AVATARS.boy],
    ['chatHeaderAvatar', isGirl ? AVATARS.girl : AVATARS.boy]
  ];
  imgPairs.forEach(([id, src]) => {
    const el = document.getElementById(id);
    if (el && el.getAttribute('src') !== src) el.src = src;
  });

  const botAv = document.getElementById('botAvatar');
  if (botAv) botAv.alt = isGirl ? t.optGirl : t.optBoy;

  const pickZakiya = document.getElementById('pickZakiyaBtn');
  const pickZaki = document.getElementById('pickZakiBtn');
  pickZakiya?.classList.toggle('active', isGirl);
  pickZaki?.classList.toggle('active', !isGirl);
  pickZakiya?.setAttribute('aria-pressed', String(isGirl));
  pickZaki?.setAttribute('aria-pressed', String(!isGirl));

  const chatPickZakiya = document.getElementById('chatPickZakiyaBtn');
  const chatPickZaki = document.getElementById('chatPickZakiBtn');
  chatPickZakiya?.classList.toggle('active', isGirl);
  chatPickZaki?.classList.toggle('active', !isGirl);
  chatPickZakiya?.setAttribute('aria-pressed', String(isGirl));
  chatPickZaki?.setAttribute('aria-pressed', String(!isGirl));

  const tooltip = document.getElementById('floatingAiTooltip');
  if (tooltip) {
    tooltip.textContent = state.lang === 'ar' ? 'اسألني! 👋' : 'Ask me! 👋';
  }
}

export function isChatOpen() {
  return chatOpen;
}

export function toggleChat(forceOpen = null) {
  const next = forceOpen !== null ? Boolean(forceOpen) : !chatOpen;
  chatOpen = next;

  const panel = document.getElementById('chatPanel');
  const fab = document.getElementById('floatingAiFab');
  if (panel) {
    panel.hidden = !chatOpen;
    panel.classList.toggle('open', chatOpen);
  }
  if (fab) {
    fab.setAttribute('aria-expanded', String(chatOpen));
    fab.classList.toggle('drawer-open', chatOpen);
  }

  if (chatOpen) {
    updateArabicVoiceBannerVisibility();
    const box = document.getElementById('chatMessages');
    if (box) box.scrollTop = box.scrollHeight;
    document.getElementById('chatInput')?.focus();
  } else {
    fab?.focus();
  }
}

/**
 * Enable smooth Pointer-Event dragging on the collapsed floating FAB bubble
 * while keeping it clamped inside viewport bounds and safely ABOVE the bottom controller bar.
 */
export function initFloatingAiWidget() {
  if (dragInitialized) return;
  dragInitialized = true;

  const root = document.getElementById('floatingAiRoot');
  const fab = document.getElementById('floatingAiFab');
  const panel = document.getElementById('chatPanel');
  if (!root || !fab || !panel) return;

  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let origLeft = 0;
  let origTop = 0;

  fab.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    const rect = fab.getBoundingClientRect();
    origLeft = rect.left;
    origTop = rect.top;
    try { fab.setPointerCapture(e.pointerId); } catch (_) {}
  });

  fab.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!moved && Math.hypot(dx, dy) < 6) return;
    moved = true;

    const fabW = fab.offsetWidth || 60;
    const fabH = fab.offsetHeight || 60;
    const bottomReserve = 62; // Keep strictly above slim bottom telemetry bar
    const topReserve = 82;
    const maxLeft = Math.max(12, window.innerWidth - fabW - 12);
    const maxTop = Math.max(topReserve, window.innerHeight - fabH - bottomReserve);
    const nextLeft = Math.min(maxLeft, Math.max(12, origLeft + dx));
    const nextTop = Math.min(maxTop, Math.max(topReserve, origTop + dy));

    fab.style.position = 'fixed';
    fab.style.left = `${nextLeft}px`;
    fab.style.top = `${nextTop}px`;
    fab.style.right = 'auto';
    fab.style.bottom = 'auto';
    fab.classList.add('is-dragged');
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    try { fab.releasePointerCapture(e.pointerId); } catch (_) {}
    if (moved) {
      fab.dataset.justDragged = '1';
      setTimeout(() => { delete fab.dataset.justDragged; }, 80);
    }
  };
  fab.addEventListener('pointerup', endDrag);
  fab.addEventListener('pointercancel', endDrag);

  fab.addEventListener('click', () => {
    if (fab.dataset.justDragged) return;
    toggleChat();
  });

  document.getElementById('chatCloseBtn')?.addEventListener('click', () => toggleChat(false));
  document.getElementById('chatClearBtn')?.addEventListener('click', () => clearCurrentChatThread());
  document.getElementById('chatMuteBtn')?.addEventListener('click', () => {
    setTtsMuted(!isTtsMuted());
  });

  // Escape & Tab focus trapping inside expanded floating chat drawer
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      toggleChat(false);
      return;
    }
    if (e.key !== 'Tab' || !chatOpen) return;
    const focusables = Array.from(
      panel.querySelectorAll('button:not([disabled]), input:not([disabled]), [tabindex="0"]')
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
}

function renderBubbleDom(text, sender, activeLang) {
  const box = document.getElementById('chatMessages');
  if (!box) return null;

  const div = document.createElement('div');
  div.className = `msg ${sender}`;
  div.setAttribute('dir', activeLang === 'ar' ? 'rtl' : 'ltr');
  div.innerHTML = formatBidiHtml(text, activeLang);

  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

/**
 * Append a message to the current scoped thread (experiment + language) and render it.
 */
export function addChatMsg(text, sender, forceLang = null, { record = true } = {}) {
  const activeLang = forceLang || state.lang;
  if (record) {
    const key = getCurrentThreadKey(state.currentExp, activeLang);
    if (!scopedThreads.has(key)) scopedThreads.set(key, []);
    scopedThreads.get(key).push({ sender, text, lang: activeLang });
  }
  return renderBubbleDom(text, sender, activeLang);
}

/**
 * Clear the active experiment+language thread and display a fresh greeting.
 */
export function clearCurrentChatThread(exp = state.currentExp, lang = state.lang) {
  const key = getCurrentThreadKey(exp, lang);
  const welcome = buildWelcomeText(exp, lang);
  scopedThreads.set(key, [{ sender: 'bot', text: welcome, lang }]);

  const box = document.getElementById('chatMessages');
  if (box) {
    box.innerHTML = '';
    renderBubbleDom(welcome, 'bot', lang);
  }
}

/**
 * Switch/reset chat cleanly when changing experiments or toggling AR/EN language
 * so stale messages from other labs or the other language NEVER leak.
 */
export function resetChatForContext(exp = state.currentExp, lang = state.lang) {
  const key = getCurrentThreadKey(exp, lang);
  const box = document.getElementById('chatMessages');
  if (!box) return;

  if (!scopedThreads.has(key)) {
    const welcome = buildWelcomeText(exp, lang);
    scopedThreads.set(key, [{ sender: 'bot', text: welcome, lang }]);
  }

  box.innerHTML = '';
  const items = scopedThreads.get(key) || [];
  items.forEach((m) => renderBubbleDom(m.text, m.sender, m.lang));
  updateArabicVoiceBannerVisibility();
}

/**
 * Match casual greetings & conversational messages so we answer naturally (NEVER dump formulas!).
 */
function matchConversationalReply(q, lang) {
  const norm = q.trim().toLowerCase().replace(/[!?؟.,،]+$/g, '').trim();
  const char = getSelectedCharacterNames(lang);

  const isGreeting = /^(hi|hello|hey|yo|hola|good morning|good afternoon|good evening|how are you|what's up|sup|مرحبا|مرحباً|اهلا|أهلا|أهلاً|هلا|السلام عليكم|سلام|صباح الخير|مساء الخير|كيف حالك|كيفك|شو أخبارك)$/.test(norm);
  if (isGreeting) {
    return lang === 'ar'
      ? `مرحباً بك! أنا ${char.name}، ${char.role} في SenseLab. كيف أساعدك في المختبر اليوم؟`
      : `Hi there! I'm ${char.name}, ${char.role}. How can I help you in the lab today?`;
  }

  const isThanks = /^(thanks|thank you|thx|ty|شكرا|شكراً|يسلمو|ممتاز|احسنت|أحسنت)$/.test(norm);
  if (isThanks) {
    return lang === 'ar'
      ? `العفو! يسعدني دائماً مساعدتك في استكشاف التجارب العلمية.`
      : `You're welcome! I'm always happy to help you explore science.`;
  }

  const isWho = /^(who are you|what is your name|من أنت|من انت|ما اسمك|مين انت)$/.test(norm);
  if (isWho) {
    return lang === 'ar'
      ? `أنا ${char.name}، ${char.role} في مختبر SenseLab الحسي التفاعلي. أشرح لك التجارب الـ 143 بالصوت المكاني والاهتزاز.`
      : `I'm ${char.name}, ${char.role}. I help explain all 143 interactive curriculum experiments with Spatial Audio and haptics.`;
  }

  return null;
}

/**
 * Honest localized warning when Gemini is genuinely unreachable or no API key is configured.
 */
function getHonestOfflineWarning(lang, reason = 'no_api_key', serverDetail = '') {
  const isAr = lang === 'ar';
  if (reason === 'offline') {
    return isAr
      ? 'المساعد غير متصل بالإنترنت حالياً — جميع التجارب الـ 143 تعمل محلياً، وسيعود الذكاء الاصطناعي فور عودة الاتصال.'
      : 'AI offline — no internet connection. All 143 experiments still work locally, and AI will resume once online.';
  }
  if (reason === 'no_api_key') {
    return isAr
      ? 'المساعد غير متصل — أضف أو تحقق من مفتاح Gemini API في الإعدادات ⚙️ بالأعلى لتفعيل الإجابات الذكية المباشرة.'
      : 'AI offline — add or check your Gemini API key in Settings ⚙️ above to enable live AI answers.';
  }
  const detailSuffix = serverDetail ? ` — ${serverDetail}` : '';
  return isAr
    ? `تعذّر الاتصال بـ Gemini (${reason}${detailSuffix}). تحقّق من المفتاح في الإعدادات ⚙️ واضغط "اختبر الاتصال".`
    : `Gemini connection error (${reason}${detailSuffix}). Check your key in Settings ⚙️ and click "Test Connection".`;
}

export async function sendChat() {
  const input = document.getElementById('chatInput');
  if (!input) return;
  const q = input.value.trim();
  if (!q) return;

  const activeLang = state.lang;
  addChatMsg(q, 'user', activeLang);
  input.value = '';

  if (q.length < 2) {
    const clarify = activeLang === 'ar'
      ? 'يرجى كتابة سؤال واضح.'
      : 'Please type a clear question.';
    addChatMsg(clarify, 'bot', activeLang);
    speakText(clarify, activeLang);
    return;
  }

  // 1) Check cache scoped by language + active experiment + normalized query
  const expScope = state.currentExp?.id || 'global';
  const cacheKey = `chat::${activeLang}::${expScope}::${q.toLowerCase().replace(/\s+/g, ' ')}`;
  const cached = getCachedGeminiReply(cacheKey);
  if (cached) {
    addChatMsg(cached, 'bot', activeLang);
    speakText(cached, activeLang);
    return;
  }

  // 2) If Gemini API key or Worker proxy is configured & online, stream from Gemini 2.5 Flash!
  refreshRemoteConfig();
  const hasRemoteConfig = Boolean(geminiKey || workerUrl);

  if (hasRemoteConfig && navigator.onLine !== false) {
    const botBubble = addChatMsg('...', 'bot', activeLang, { record: false });
    const box = document.getElementById('chatMessages');
    stopAllAudio();

    const result = await streamGeminiPrompt(q, {
      lang: activeLang,
      cacheKey,
      onToken: (_delta, full) => {
        if (botBubble) botBubble.innerHTML = formatBidiHtml(full, activeLang);
        if (box) box.scrollTop = box.scrollHeight;
      },
      onSentence: (sentence) => {
        speakText(sentence, activeLang, { queue: true });
      }
    });

    if (result.text) {
      if (botBubble) botBubble.innerHTML = formatBidiHtml(result.text, activeLang);
      const key = getCurrentThreadKey(state.currentExp, activeLang);
      if (!scopedThreads.has(key)) scopedThreads.set(key, []);
      scopedThreads.get(key).push({ sender: 'bot', text: result.text, lang: activeLang });
      return;
    }

    botBubble?.remove();
    const greetFallback = matchConversationalReply(q, activeLang);
    if (greetFallback) {
      addChatMsg(greetFallback, 'bot', activeLang);
      speakText(greetFallback, activeLang);
      return;
    }
    const errWarn = getHonestOfflineWarning(activeLang, result.error || 'request_failed', result.serverDetail || '');
    addChatMsg(errWarn, 'bot', activeLang);
    announceAssertive(errWarn);
    speakText(errWarn, activeLang);
    return;
  }

  // 3) No API key or offline: answer natural greetings warmly; never dump experiment formulas!
  const conversational = matchConversationalReply(q, activeLang);
  if (conversational) {
    addChatMsg(conversational, 'bot', activeLang);
    speakText(conversational, activeLang);
    return;
  }

  const reason = navigator.onLine === false ? 'offline' : 'no_api_key';
  const honestWarn = getHonestOfflineWarning(activeLang, reason);
  addChatMsg(honestWarn, 'bot', activeLang);
  announceAssertive(honestWarn);
  speakText(honestWarn, activeLang);
}

/**
 * Toggle Microphone voice input (laptop mic or wired headset).
 * Calls stopAllAudio() before listening, uses ar-JO (fallback ar-SA) in AR / en-US in EN,
 * puts transcript into #chatInput and auto-sends.
 */
export function startVoiceInput() {
  const voiceBtn = document.getElementById('voiceBtn');

  if (activeRecognition) {
    try { activeRecognition.stop(); } catch (_) {}
    activeRecognition = null;
    voiceBtn?.classList.remove('mic-listening');
    return;
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    const msg = state.lang === 'ar'
      ? 'المتصفح لا يدعم الإدخال الصوتي عبر الميكروفون.'
      : 'Voice input is not supported in this browser.';
    announceAssertive(msg);
    addChatMsg(msg, 'bot', state.lang);
    speakText(msg, state.lang);
    return;
  }

  // Always silence any active TTS/audio before opening the microphone
  stopAllAudio();
  if (!chatOpen) toggleChat(true);

  const launchRecognition = (recLang, allowFallback) => {
    const rec = new SR();
    activeRecognition = rec;
    rec.lang = recLang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    voiceBtn?.classList.add('mic-listening');

    rec.onresult = (e) => {
      const transcript = e?.results?.[0]?.[0]?.transcript?.trim() || '';
      activeRecognition = null;
      voiceBtn?.classList.remove('mic-listening');
      if (transcript) {
        const input = document.getElementById('chatInput');
        if (input) {
          input.value = transcript;
          sendChat();
        }
      }
    };

    rec.onerror = (e) => {
      activeRecognition = null;
      voiceBtn?.classList.remove('mic-listening');
      if (allowFallback && state.lang === 'ar' && (e?.error === 'language-not-supported' || e?.error === 'service-not-allowed')) {
        launchRecognition('ar-SA', false);
      }
    };

    rec.onend = () => {
      activeRecognition = null;
      voiceBtn?.classList.remove('mic-listening');
    };

    try {
      rec.start();
    } catch (_) {
      activeRecognition = null;
      voiceBtn?.classList.remove('mic-listening');
    }
  };

  launchRecognition(state.lang === 'ar' ? 'ar-JO' : 'en-US', true);
}
