/**
 * Unified Multi-Sensory & Strict Arabic/English TTS Engine (engine/sensory.js)
 * - Routes 100% of speech across SenseLab through speakText() with Single-Voice Lock (`stopAllAudio()` + `speechEpoch`).
 * - Asynchronously loads voices via `speechSynthesis.getVoices()` + `voiceschanged` with retry fallback.
 * - Strict Arabic voice matching: ONLY voices where `lang.toLowerCase().startsWith('ar')`,
 *   preferring ar-JO > ar-SA > ar-EG > ar-AE > any ar-*, prioritizing Natural/Online voices
 *   and matching gender (ذكية Zakiya female / ذكي Zaki male). Sets `utterance.lang = voice.lang` (fallback 'ar-SA').
 * - ZERO English fallback for Arabic text: if 0 Arabic voices are installed, suppresses TTS and displays
 *   an honest Arabic banner inside the floating AI Assistant & Settings modal.
 * - Arabic Speech Sanitizer converts formulas & symbols (pH, H⁺, OH⁻, NaOH, HCl, I = V / R, etc.)
 *   into natural spoken Arabic before TTS.
 */

import {
  ensureAudioCtx,
  setSpeechDucking,
  isDuckingActive,
  playTone,
  playSensoryEffect,
  stopAllAudio,
  getSpeechEpoch,
  onStopAllAudio
} from './audioEngine.js';

import {
  HAPTIC_PATTERNS,
  triggerRumble,
  triggerCustomRumble,
  resolveScientificPattern
} from './hapticPatterns.js';

export {
  ensureAudioCtx,
  setSpeechDucking,
  isDuckingActive,
  playTone,
  playSensoryEffect,
  stopAllAudio,
  getSpeechEpoch,
  HAPTIC_PATTERNS,
  triggerRumble,
  triggerCustomRumble,
  resolveScientificPattern
};

export const NO_ARABIC_VOICE_BANNER =
  'لا يوجد صوت عربي مثبّت في هذا المتصفح — جرّب فتح SenseLab في Microsoft Edge أو ثبّت حزمة النطق العربي في ويندوز';

let speakTimer = null;
let lastSensoryTime = 0;
let isSpeakingNow = false;
let ttsMuted = false;
let cachedVoices = [];
let voicesReadyPromise = null;
const speechQueue = [];
const voiceUpdateListeners = new Set();

function setSpeakingVisuals(active) {
  isSpeakingNow = Boolean(active);
  setSpeechDucking(isSpeakingNow);
  const vis = document.getElementById('audioVis');
  const visR = document.getElementById('audioVisRight');
  const meter = document.getElementById('spatialAudioMeter');
  const av = document.getElementById('botAvatar');
  const fab = document.getElementById('floatingAiFab');
  if (av) av.classList.toggle('talking', isSpeakingNow);
  if (fab) fab.classList.toggle('talking', isSpeakingNow);
  if (vis) vis.classList.toggle('active', isSpeakingNow);
  if (visR) visR.classList.toggle('active', isSpeakingNow);
  if (meter) meter.classList.toggle('active', isSpeakingNow);
}

// Keep internal queue/visuals synced whenever stopAllAudio() is invoked anywhere
onStopAllAudio(() => {
  speechQueue.length = 0;
  clearTimeout(speakTimer);
  setSpeakingVisuals(false);
});

export function stopAllSpeech() {
  return stopAllAudio();
}

export function isTtsMuted() {
  return ttsMuted;
}

export function setTtsMuted(muted) {
  ttsMuted = Boolean(muted);
  if (ttsMuted) {
    stopAllAudio();
  }
  const btn = document.getElementById('chatMuteBtn');
  if (btn) {
    btn.setAttribute('aria-pressed', String(ttsMuted));
    btn.textContent = ttsMuted ? '🔇' : '🔊';
  }
}

export function getActiveCharacterGender() {
  return (document.getElementById('charSelect')?.value || 'girl') === 'girl' ? 'female' : 'male';
}

export function getActiveLanguage(forceLang = null) {
  if (forceLang === 'ar' || forceLang === 'en') return forceLang;
  const docLang = document.documentElement?.lang;
  if (docLang === 'ar' || docLang === 'en') return docLang;
  return 'ar';
}

function refreshVoiceCache() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const list = window.speechSynthesis.getVoices() || [];
    if (list.length > 0) {
      cachedVoices = list;
    }
  } catch (_) {}
  return cachedVoices;
}

export function onVoicesUpdated(cb) {
  if (typeof cb === 'function') voiceUpdateListeners.add(cb);
  return () => voiceUpdateListeners.delete(cb);
}

function notifyVoicesUpdated() {
  updateArabicVoiceBannerVisibility();
  voiceUpdateListeners.forEach((cb) => {
    try { cb(cachedVoices); } catch (_) {}
  });
}

/**
 * Populate browser voices asynchronously via getVoices() + voiceschanged + retry fallback.
 */
export function ensureVoicesLoaded(timeoutMs = 650) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve([]);
  }
  const existing = refreshVoiceCache();
  if (existing.length > 0) {
    return Promise.resolve(existing);
  }
  if (voicesReadyPromise) return voicesReadyPromise;

  voicesReadyPromise = new Promise((resolve) => {
    let finished = false;
    let retries = 0;

    const finish = () => {
      if (finished) return;
      finished = true;
      voicesReadyPromise = null;
      refreshVoiceCache();
      notifyVoicesUpdated();
      resolve(cachedVoices);
    };

    const onChanged = () => {
      if (refreshVoiceCache().length > 0) {
        window.speechSynthesis.removeEventListener?.('voiceschanged', onChanged);
        finish();
      }
    };

    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', onChanged);
    } catch (_) {}

    const poll = () => {
      if (finished) return;
      if (refreshVoiceCache().length > 0 || retries >= 6) {
        finish();
        return;
      }
      retries += 1;
      setTimeout(poll, Math.round(timeoutMs / 6));
    };
    setTimeout(poll, 80);
  });

  return voicesReadyPromise;
}

// Warm up voices immediately on module load
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoiceCache();
  try {
    window.speechSynthesis.addEventListener?.('voiceschanged', () => {
      refreshVoiceCache();
      notifyVoicesUpdated();
    });
  } catch (_) {}
  ensureVoicesLoaded();
}

export function getDetectedArabicVoices() {
  const voices = refreshVoiceCache();
  return voices
    .filter((v) => (v.lang || '').toLowerCase().replace('_', '-').startsWith('ar'))
    .map((v) => ({
      name: v.name || '',
      lang: (v.lang || '').replace('_', '-'),
      localService: Boolean(v.localService),
      default: Boolean(v.default),
      voice: v
    }));
}

export function updateArabicVoiceBannerVisibility() {
  const banner = document.getElementById('arVoiceWarningBanner');
  if (!banner) return;
  const isAr = getActiveLanguage() === 'ar';
  const arVoices = getDetectedArabicVoices();
  const hasVoicesApi = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const show = isAr && hasVoicesApi && arVoices.length === 0;
  banner.hidden = !show;
  if (show) {
    banner.textContent = `⚠️ ${NO_ARABIC_VOICE_BANNER}`;
  }
}

/**
 * Arabic Speech Sanitizer:
 * Strips emojis/Markdown and converts scientific formulas/symbols into natural spoken Arabic
 * so Arabic TTS reads clearly without skipping words or stumbling on symbols.
 */
export function sanitizeArabicSpeech(text) {
  let out = String(text || '');

  // Strip emojis, decorative pictographs, and Markdown markers
  out = out
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, ' ')
    .replace(/[*#_`~$]+/g, ' ');

  // If text has Arabic + trailing English tagline separated by '|', keep Arabic portion
  if (/[\u0600-\u06FF]/.test(out) && out.includes('|')) {
    const arParts = out.split('|').filter((p) => /[\u0600-\u06FF]/.test(p));
    if (arParts.length) out = arParts.join(' ');
  }

  // Common formulas & equations -> spoken Arabic
  out = out
    .replace(/\bI\s*=\s*V\s*[/÷]\s*R\b/gi, 'التيار يساوي الجهد تقسيم المقاومة')
    .replace(/\bV\s*=\s*I\s*[×*·]\s*R\b/gi, 'الجهد يساوي التيار ضرب المقاومة')
    .replace(/\bP\s*=\s*V\s*[×*·]\s*I\b/gi, 'القدرة تساوي الجهد ضرب التيار')
    .replace(/\bF\s*=\s*m\s*[×*·]\s*a\b/g, 'القوة تساوي الكتلة ضرب التسارع')
    .replace(/\ba\s*=\s*F\s*[/÷]\s*m\b/g, 'التسارع يساوي القوة تقسيم الكتلة')
    .replace(/\bpH\s*=\s*([0-9]+(?:\.[0-9]+)?)/gi, 'الرقم الهيدروجيني $1')
    .replace(/\bpH\b/g, 'الرقم الهيدروجيني')
    .replace(/\bpOH\b/g, 'الرقم الهيدروكسيدي')
    .replace(/H⁺/g, 'أيون الهيدروجين')
    .replace(/OH⁻/g, 'أيون الهيدروكسيد')
    .replace(/Na⁺/g, 'أيون الصوديوم')
    .replace(/Cl⁻/g, 'أيون الكلوريد')
    .replace(/\bNaOH\b/g, 'هيدروكسيد الصوديوم')
    .replace(/\bHCl\b/g, 'حمض الهيدروكلوريك')
    .replace(/\bNaCl\b/g, 'كلوريد الصوديوم')
    .replace(/H₂O|\bH2O\b/g, 'الماء')
    .replace(/CO₂|\bCO2\b/g, 'ثاني أكسيد الكربون')
    .replace(/O₂|\bO2\b/g, 'الأكسجين')
    .replace(/C₆H₁₂O₆/g, 'الجلوكوز')
    .replace(/(\d+(?:\.\d+)?)\s*mL\b/gi, '$1 مليلتر')
    .replace(/(\d+(?:\.\d+)?)\s*°C/g, '$1 درجة مئوية')
    .replace(/(\d+(?:\.\d+)?)\s*Ω/g, '$1 أوم')
    .replace(/(\d+(?:\.\d+)?)\s*Hz\b/gi, '$1 هرتز')
    .replace(/(\d+(?:\.\d+)?)\s*ppm\b/gi, '$1 جزء في المليون')
    .replace(/(\d+(?:\.\d+)?)\s*V\b/g, '$1 فولت')
    .replace(/(\d+(?:\.\d+)?)\s*A\b/g, '$1 أمبير')
    .replace(/(\d+(?:\.\d+)?)\s*W\b/g, '$1 واط')
    .replace(/(\d+(?:\.\d+)?)\s*M\b/g, '$1 مولار')
    .replace(/(\d+(?:\.\d+)?)\s*%/g, '$1 بالمئة')
    .replace(/\bSenseLab\b/gi, 'سينس لاب')
    .replace(/\bGemini\b/gi, 'جيميني')
    .replace(/\bAPI\b/g, 'إيه بي آي')
    .replace(/\s*[→←↔]\s*/g, ' ينتج ')
    .replace(/\s*÷\s*/g, ' تقسيم ')
    .replace(/\s*×\s*/g, ' ضرب ')
    .replace(/\s*=\s*/g, ' يساوي ')
    .replace(/\s+/g, ' ')
    .trim();

  return out;
}

/**
 * Strictly select an installed voice matching the active language and character gender.
 * - When isAr is true: ONLY selects voices where v.lang.toLowerCase().startsWith('ar').
 *   Prefers ar-JO > ar-SA > ar-EG > ar-AE > any ar-*, prioritizing Natural/Online voices
 *   and matching female (ذكية Zakiya) vs male (ذكي Zaki). NEVER falls back to English.
 * - When isAr is false: ONLY selects voices where v.lang.toLowerCase().startsWith('en').
 */
const VOICE_PREF_PREFIX = 'senselab_voice_pref_';
const VOICE_STYLE_KEY = 'senselab_voice_style'; // 'youthful' | 'playful' | 'calm'

export function getVoiceStyle() {
  try {
    const v = localStorage.getItem(VOICE_STYLE_KEY);
    if (v === 'playful' || v === 'calm' || v === 'youthful') return v;
  } catch (_) {}
  return 'youthful';
}

export function setVoiceStyle(style) {
  const next = (style === 'playful' || style === 'calm' || style === 'youthful') ? style : 'youthful';
  try { localStorage.setItem(VOICE_STYLE_KEY, next); } catch (_) {}
  return next;
}

export function getPreferredVoiceName(isAr, isFemale) {
  const key = `${VOICE_PREF_PREFIX}${isAr ? 'ar' : 'en'}_${isFemale ? 'girl' : 'boy'}`;
  try {
    return (localStorage.getItem(key) || '').trim();
  } catch (_) {
    return '';
  }
}

export function setPreferredVoiceName(isAr, isFemale, voiceName) {
  const key = `${VOICE_PREF_PREFIX}${isAr ? 'ar' : 'en'}_${isFemale ? 'girl' : 'boy'}`;
  try {
    if (voiceName) localStorage.setItem(key, String(voiceName).trim());
    else localStorage.removeItem(key);
  } catch (_) {}
}

export function isNaturalHumanVoice(voice) {
  const vn = (voice?.name || '').toLowerCase();
  return ['natural', 'online', 'neural', 'google', 'siri', 'enhanced', 'premium'].some((h) => vn.includes(h));
}

export function pickNaturalVoice(isAr, isFemale) {
  const voices = refreshVoiceCache();
  const langVoices = voices.filter((v) => {
    const vl = (v.lang || '').toLowerCase().replace('_', '-');
    return isAr ? vl.startsWith('ar') : vl.startsWith('en');
  });

  if (!langVoices.length) {
    return { voice: null, matchedGender: false, isNatural: false };
  }

  // 1) Honor user's explicitly selected voice from Settings ⚙️ first
  const savedName = getPreferredVoiceName(isAr, isFemale);
  if (savedName) {
    const exact = langVoices.find((v) => v.name === savedName);
    if (exact) {
      return { voice: exact, matchedGender: true, isNatural: isNaturalHumanVoice(exact) };
    }
  }

  const femaleHints = isAr
    ? [
        'sana', 'salma', 'zariyah', 'zeina', 'hoda', 'laila', 'layla', 'amira', 'rana', 'fatima', 'noura', 'amal', 'mariam', 'iman', 'amani', 'maha', 'dina', 'reem', 'female',
        'سناء', 'سلمى', 'زارية', 'زينة', 'هدى', 'ليلى', 'أميرة', 'رنا', 'فاطمة', 'نورة', 'أمل', 'مريم', 'إيمان', 'أماني', 'مها', 'دينا', 'ريم', 'أروى'
      ]
    : ['aria', 'jenny', 'ava', 'emma', 'sonia', 'libby', 'samantha', 'zira', 'victoria', 'karen', 'female'];
  const maleHints = isAr
    ? [
        'taim', 'shakir', 'hamed', 'naayf', 'maged', 'tariq', 'tarik', 'bassel', 'hamdan', 'jamal', 'omar', 'rami', 'fahed', 'laith', 'abdullah', 'male',
        'تيم', 'شاكر', 'حامد', 'نايف', 'ماجد', 'طارق', 'باسل', 'حمدان', 'جمال', 'عمر', 'رامي', 'فهد', 'ليث', 'عبدالله', 'سالم', 'عثمان'
      ]
    : ['guy', 'davis', 'andrew', 'brian', 'ryan', 'daniel', 'alex', 'david', 'mark', 'male'];
  const genderHints = isFemale ? femaleHints : maleHints;
  const oppositeHints = isFemale ? maleHints : femaleHints;

  const scoreVoice = (v) => {
    const vn = (v.name || '').toLowerCase();
    const vl = (v.lang || '').toLowerCase().replace('_', '-');
    let score = 0;
    // Strongly prioritize human neural Online (Natural) voices over robotic local voices
    if (isNaturalHumanVoice(v)) score += 40;
    if (genderHints.some((h) => vn.includes(h))) score += 18;
    if (oppositeHints.some((h) => vn.includes(h))) score -= 10;
    if (isAr) {
      if (vl.startsWith('ar-jo')) score += 8;
      else if (vl.startsWith('ar-sa')) score += 7;
      else if (vl.startsWith('ar-eg')) score += 6;
      else if (vl.startsWith('ar-ae')) score += 5;
      else score += 2;
    } else if (vl.startsWith('en-us')) {
      score += 4;
    }
    return score;
  };

  const sorted = [...langVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
  const best = sorted[0];
  const matchedGender = genderHints.some((h) => (best.name || '').toLowerCase().includes(h));
  return { voice: best, matchedGender, isNatural: isNaturalHumanVoice(best) };
}

function splitIntoSpeechChunks(text, maxLen = 110) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  // Split naturally on Arabic/English punctuation so browser TTS NEVER silently truncates long text
  const parts = clean.split(/(?<=[.!؟،؛:])\s+/u).filter(Boolean);
  const chunks = [];
  let buf = '';
  for (const p of parts) {
    if ((buf ? `${buf} ${p}` : p).length <= maxLen) {
      buf = buf ? `${buf} ${p}` : p;
    } else {
      if (buf) chunks.push(buf);
      if (p.length <= maxLen) {
        buf = p;
      } else {
        const words = p.split(/\s+/);
        let wBuf = '';
        for (const w of words) {
          if ((wBuf ? `${wBuf} ${w}` : w).length <= maxLen) {
            wBuf = wBuf ? `${wBuf} ${w}` : w;
          } else {
            if (wBuf) chunks.push(wBuf);
            wBuf = w;
          }
        }
        buf = wBuf;
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks.length ? chunks : [clean];
}

function flushNextUtterance(expectedEpoch) {
  if (expectedEpoch !== getSpeechEpoch() || ttsMuted) {
    setSpeakingVisuals(false);
    return;
  }
  if (!speechQueue.length) {
    setSpeakingVisuals(false);
    return;
  }

  const item = speechQueue.shift();
  const { cleanText, isAr, utterObj, epoch, onEnd, rateOverride } = item;

  if (epoch !== getSpeechEpoch()) {
    setSpeakingVisuals(false);
    return;
  }

  if (!('speechSynthesis' in window)) {
    setSpeakingVisuals(false);
    if (utterObj?.onend) utterObj.onend();
    if (typeof onEnd === 'function') onEnd();
    return;
  }

  const isFemale = getActiveCharacterGender() === 'female';
  const { voice, matchedGender, isNatural } = pickNaturalVoice(isAr, isFemale);

  // CRITICAL: If Arabic mode has 0 Arabic voices installed, NEVER send Arabic text to an English voice!
  if (isAr && !voice) {
    updateArabicVoiceBannerVisibility();
    speechQueue.length = 0;
    setSpeakingVisuals(false);
    if (utterObj?.onend) utterObj.onend();
    if (typeof onEnd === 'function') onEnd();
    return;
  }

  const utter = utterObj || new SpeechSynthesisUtterance(cleanText);
  utter.text = cleanText;

  // Apply calm, clear, natural human pacing (never rushed, never robotic)
  const style = getVoiceStyle();
  if (Number.isFinite(rateOverride)) {
    utter.rate = rateOverride;
    utter.pitch = isNatural ? (style === 'playful' ? 1.12 : (style === 'calm' ? 1.0 : 1.05)) : 1.0;
  } else if (isNatural) {
    if (style === 'playful') {
      utter.rate = 0.96;
      utter.pitch = 1.13;
    } else if (style === 'calm') {
      utter.rate = 0.88;
      utter.pitch = 1.0;
    } else {
      // 'youthful' (default): clear, warm, natural unhurried human pace
      utter.rate = 0.93;
      utter.pitch = 1.05;
    }
  } else {
    utter.rate = isAr ? 0.90 : 0.95;
    utter.pitch = matchedGender ? 1.03 : (isFemale ? 1.08 : 0.94);
  }

  if (voice) {
    utter.voice = voice;
    const normalizedLang = (voice.lang || '').replace('_', '-');
    utter.lang = isAr
      ? (normalizedLang.toLowerCase().startsWith('ar') ? normalizedLang : 'ar-SA')
      : (normalizedLang || 'en-US');
  } else {
    utter.lang = 'en-US';
  }

  let finishedChunk = false;
  const doneChunk = () => {
    if (finishedChunk) return;
    finishedChunk = true;
    if (epoch !== getSpeechEpoch()) return;
    if (typeof onEnd === 'function') {
      try { onEnd(); } catch (_) {}
    }
    if (speechQueue.length > 0) {
      flushNextUtterance(epoch);
    } else {
      setSpeakingVisuals(false);
    }
  };

  utter.onstart = () => {
    if (epoch !== getSpeechEpoch()) return;
    setSpeakingVisuals(true);
  };
  utter.onend = doneChunk;
  utter.onerror = doneChunk;

  try { window.speechSynthesis.resume(); } catch (_) {}
  try {
    setSpeakingVisuals(true);
    window.speechSynthesis.speak(utter);
  } catch (_) {
    doneChunk();
  }
}

/**
 * Unified speech router for the entire application (Single-Voice Lock).
 * Automatically chunks long sentences so browser TTS NEVER cuts off mid-sentence,
 * and invokes options.onEnd ONLY after the final chunk completes.
 */
export function speakText(text, forceLang = null, options = null) {
  const isUtterArg = options && typeof SpeechSynthesisUtterance !== 'undefined' && options instanceof SpeechSynthesisUtterance;
  const utterObj = isUtterArg ? options : (options?.utterObj || null);
  const shouldQueue = !isUtterArg && Boolean(options?.queue);
  const onEnd = !isUtterArg && typeof options?.onEnd === 'function' ? options.onEnd : null;
  const rateOverride = !isUtterArg && Number.isFinite(options?.rate) ? options.rate : undefined;

  if (!text || ttsMuted) {
    if (utterObj?.onend) utterObj.onend();
    if (onEnd) onEnd();
    return;
  }

  const resolvedLang = getActiveLanguage(forceLang);
  const isAr = resolvedLang === 'ar';

  const cleanText = isAr
    ? sanitizeArabicSpeech(text)
    : String(text)
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, ' ')
        .replace(/[#*$_`~]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

  // Never speak purely English prose while Arabic UI mode is active
  if (isAr && !/[\u0600-\u06FF]/.test(cleanText) && /[A-Za-z]{4,}/.test(cleanText)) {
    if (utterObj?.onend) utterObj.onend();
    if (onEnd) onEnd();
    return;
  }

  if (!cleanText) {
    if (utterObj?.onend) utterObj.onend();
    if (onEnd) onEnd();
    return;
  }

  const chunks = utterObj ? [cleanText] : splitIntoSpeechChunks(cleanText, 110);

  if (shouldQueue) {
    const epoch = getSpeechEpoch();
    chunks.forEach((chunk, i) => {
      speechQueue.push({
        cleanText: chunk,
        isAr,
        utterObj: i === 0 ? utterObj : null,
        epoch,
        rateOverride,
        onEnd: i === chunks.length - 1 ? onEnd : null
      });
    });
    if (!isSpeakingNow) {
      ensureVoicesLoaded().then(() => flushNextUtterance(epoch));
    }
    return;
  }

  // Non-queued speech immediately acquires the Single-Voice Lock via stopAllAudio()
  const epoch = stopAllAudio();
  chunks.forEach((chunk, i) => {
    speechQueue.push({
      cleanText: chunk,
      isAr,
      utterObj: i === 0 ? utterObj : null,
      epoch,
      rateOverride,
      onEnd: i === chunks.length - 1 ? onEnd : null
    });
  });

  if (cachedVoices.length > 0) {
    flushNextUtterance(epoch);
  } else {
    ensureVoicesLoaded().then(() => {
      if (epoch !== getSpeechEpoch()) return;
      flushNextUtterance(epoch);
    });
  }
}

export function announceAssertive(message) {
  const el = document.getElementById('a11yAssertiveAlert');
  if (!el || !message) return;
  if (el.getAttribute('aria-live') === 'off') return;
  el.textContent = '';
  requestAnimationFrame(() => {
    el.textContent = String(message);
  });
}

export function triggerExperimentSensory(evalResult, exp = null, pan = 0) {
  if (!evalResult) return;
  const now = Date.now();
  if (now - lastSensoryTime < 140) return;
  lastSensoryTime = now;

  const intensity = evalResult.sensoryIntensity ?? 0.55;
  if (evalResult.sensoryType && evalResult.sensoryType !== 'tone') {
    playSensoryEffect(evalResult.sensoryType, intensity, pan);
  }

  const pattern = resolveScientificPattern(exp, evalResult);
  triggerRumble(pattern, intensity);
}
