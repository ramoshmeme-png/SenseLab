/**
 * Centralized reactive application state for SenseLab.
 */

export const state = {
  lang: 'ar',
  currentDept: null,
  currentExp: null,
  currentEval: null,
  blindMode: false,
  fontScale: 1,
  showcaseIdx: 0,
  expSearchQuery: '',
  lessonRunning: false,
  completedExps: new Set()
};
