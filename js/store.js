// Reactive Application Store with Backward-Compatible localStorage Persistence
// Keys preserved: gym_week_planner_v1, gym_personal_records_v1
// New keys: gym_workout_history_v1, gym_active_session_v1, gym_prefs_v1

import { DAYS } from './i18n.js';
import { getExerciseById, translateMuscle } from './data/exercises.js';
import { getTemplateById } from './data/templates.js';

export const STORAGE_KEYS = {
  PLANNER: 'gym_week_planner_v1',
  PRS: 'gym_personal_records_v1',
  HISTORY: 'gym_workout_history_v1',
  SESSION: 'gym_active_session_v1',
  PREFS: 'gym_prefs_v1'
};

const PR_EXERCISE_MAP = {
  EIeI8Vf: 'bench',   // Barbell Bench Press
  qXTaZnJ: 'squat',   // Barbell Full Squat
  rR0LJzx: 'deadlift' // Dumbbell Romanian Deadlift
};

const VALID_DAYS = new Set(DAYS.map((d) => d.id));
let fallbackIdSeq = 0;

function makeId(prefix = 'id') {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // fallback below
  }
  fallbackIdSeq += 1;
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}-${fallbackIdSeq}`;
}

export function toDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getTodayDayId(date = new Date()) {
  const idx = date.getDay();
  return DAYS[idx] ? DAYS[idx].id : 'sun';
}

export function parsePlannedReps(value) {
  const text = String(value == null ? '' : value).trim().toLowerCase();
  if (!text || /(?:s|sec|ثانية|ثواني)$/.test(text)) return 0;
  const range = text.match(/^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)$/);
  if (range) return (Number(range[1]) + Number(range[2])) / 2;
  const single = text.match(/^(\d+(?:\.\d+)?)/);
  return single ? Number(single[1]) : 0;
}

function createEmptyWeek() {
  const week = {};
  for (const d of DAYS) week[d.id] = [];
  return week;
}

function sanitizeSets(value, fallback = 3) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(1, Math.min(30, Math.round(n)));
}

function sanitizeReps(value, fallback = '10') {
  const s = String(value == null ? '' : value).trim();
  return s ? s.slice(0, 24) : fallback;
}

function sanitizeWeekEntry(raw, seenIds) {
  if (!raw || typeof raw !== 'object') return null;
  const exerciseId = String(raw.exerciseId || raw.id || '').trim();
  const catalogEx = exerciseId ? getExerciseById(exerciseId) : null;
  const name = String(raw.name || catalogEx?.name || '').trim();
  if (!exerciseId || !name) return null;

  let entryId = String(raw.entryId || '').trim();
  if (!entryId || seenIds.has(entryId)) {
    entryId = makeId('entry');
  }
  seenIds.add(entryId);

  return {
    entryId,
    exerciseId,
    name,
    nameAr: String(raw.nameAr || catalogEx?.nameAr || name),
    groupId: String(raw.groupId || catalogEx?.groupId || 'chest'),
    gifUrl: String(raw.gifUrl || catalogEx?.gifUrl || ''),
    equipments: Array.isArray(raw.equipments) && raw.equipments.length
      ? raw.equipments.slice()
      : (catalogEx?.equipments || []).slice(),
    targetMuscles: Array.isArray(raw.targetMuscles) && raw.targetMuscles.length
      ? raw.targetMuscles.slice()
      : (catalogEx?.targetMuscles || []).slice(),
    descriptionAr: String(raw.descriptionAr || catalogEx?.descriptionAr || ''),
    descriptionEn: String(raw.descriptionEn || catalogEx?.descriptionEn || ''),
    sets: sanitizeSets(raw.sets, 3),
    reps: sanitizeReps(raw.reps, '10'),
    addedAt: Number.isFinite(Number(raw.addedAt)) ? Math.floor(Number(raw.addedAt)) : Date.now()
  };
}

function sanitizeWeek(raw) {
  const week = createEmptyWeek();
  if (!raw || typeof raw !== 'object') return week;
  const seenIds = new Set();
  for (const d of DAYS) {
    const list = Array.isArray(raw[d.id]) ? raw[d.id] : [];
    week[d.id] = list.map((item) => sanitizeWeekEntry(item, seenIds)).filter(Boolean);
  }
  return week;
}

function sanitizePRs(raw) {
  const prs = { bench: '', deadlift: '', squat: '' };
  if (!raw || typeof raw !== 'object') return prs;
  for (const key of ['bench', 'deadlift', 'squat']) {
    const n = Number(raw[key]);
    if (Number.isFinite(n) && n > 0) {
      prs[key] = String(Math.min(500, Math.round(n * 2) / 2));
    }
  }
  return prs;
}

function sanitizePrefs(raw) {
  const prefs = {
    lang: 'ar',
    theme: 'dark',
    restDurationSec: 90,
    soundEnabled: true
  };
  if (!raw || typeof raw !== 'object') return prefs;
  if (raw.lang === 'en' || raw.lang === 'ar') prefs.lang = raw.lang;
  if (raw.theme === 'dark' || raw.theme === 'light') prefs.theme = raw.theme;
  const rest = Number(raw.restDurationSec);
  if (Number.isFinite(rest) && rest >= 15 && rest <= 300) prefs.restDurationSec = Math.round(rest);
  if (typeof raw.soundEnabled === 'boolean') prefs.soundEnabled = raw.soundEnabled;
  return prefs;
}

function sanitizeHistory(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item && typeof item === 'object' && typeof item.dateKey === 'string')
    .slice(0, 200);
}

function getBrowserStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function createStore(storageAdapter = getBrowserStorage()) {
  const listeners = new Set();
  let persisted = false;

  function testPersistence() {
    if (!storageAdapter) return false;
    try {
      const probe = '__tamrini_probe__';
      storageAdapter.setItem(probe, '1');
      const ok = storageAdapter.getItem(probe) === '1';
      storageAdapter.removeItem(probe);
      return ok;
    } catch {
      return false;
    }
  }

  function readJson(key, fallback) {
    if (!storageAdapter) return fallback;
    try {
      const raw = storageAdapter.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    if (!storageAdapter) {
      persisted = false;
      return false;
    }
    try {
      if (value === null) {
        storageAdapter.removeItem(key);
      } else {
        storageAdapter.setItem(key, JSON.stringify(value));
      }
      persisted = true;
      return true;
    } catch {
      persisted = false;
      return false;
    }
  }

  persisted = testPersistence();

  const state = {
    week: sanitizeWeek(readJson(STORAGE_KEYS.PLANNER, null)),
    prs: sanitizePRs(readJson(STORAGE_KEYS.PRS, null)),
    history: sanitizeHistory(readJson(STORAGE_KEYS.HISTORY, [])),
    activeSession: readJson(STORAGE_KEYS.SESSION, null),
    prefs: sanitizePrefs(readJson(STORAGE_KEYS.PREFS, null))
  };

  function emit(reason = 'change') {
    for (const fn of listeners) {
      try {
        fn(reason);
      } catch (err) {
        console.error('Store subscriber error:', err);
      }
    }
  }

  function computeDaySplitLabel(dayId, lang = 'ar') {
    const entries = state.week[dayId] || [];
    const labels = [];
    const seen = new Set();
    for (const entry of entries) {
      for (const m of entry.targetMuscles || []) {
        const label = translateMuscle(m, lang);
        if (label && !seen.has(label)) {
          seen.add(label);
          labels.push(label);
        }
        if (labels.length >= 2) break;
      }
      if (labels.length >= 2) break;
    }
    return labels.join(' + ');
  }

  function getLastPerformance(exerciseId) {
    for (const session of state.history) {
      if (!Array.isArray(session.exercises)) continue;
      const found = session.exercises.find((e) => e.exerciseId === exerciseId);
      if (found && Array.isArray(found.sets)) {
        const completedWithWeight = found.sets.find((s) => s.completed && Number(s.weightKg) > 0);
        if (completedWithWeight) {
          return {
            weightKg: String(completedWithWeight.weightKg),
            reps: String(completedWithWeight.reps || '')
          };
        }
      }
    }
    return null;
  }

  const api = {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    isPersisted() {
      return persisted;
    },

    /* ---------------- Preferences ---------------- */

    getPrefs() {
      return { ...state.prefs };
    },

    updatePrefs(patch) {
      state.prefs = sanitizePrefs({ ...state.prefs, ...patch });
      writeJson(STORAGE_KEYS.PREFS, state.prefs);
      emit('prefs');
      return this.getPrefs();
    },

    /* ---------------- Weekly Planner ---------------- */

    getWeek() {
      const copy = {};
      for (const d of DAYS) {
        copy[d.id] = state.week[d.id].map((e) => ({ ...e }));
      }
      return copy;
    },

    getDay(dayId) {
      if (!VALID_DAYS.has(dayId)) return [];
      return state.week[dayId].map((e) => ({ ...e }));
    },

    getDaySplitLabel(dayId, lang = state.prefs.lang) {
      return computeDaySplitLabel(dayId, lang);
    },

    getExerciseDays(exerciseId) {
      const id = String(exerciseId || '').trim();
      if (!id) return [];
      const result = [];
      for (const d of DAYS) {
        if (state.week[d.id].some((entry) => entry.exerciseId === id)) {
          result.push(d.id);
        }
      }
      return result;
    },

    getWeekStats() {
      const perDay = {};
      let totalExercises = 0;
      let totalSets = 0;
      let totalReps = 0;
      let activeDays = 0;

      for (const d of DAYS) {
        const entries = state.week[d.id];
        let daySets = 0;
        let dayReps = 0;
        for (const item of entries) {
          daySets += item.sets;
          dayReps += item.sets * parsePlannedReps(item.reps);
        }
        perDay[d.id] = {
          count: entries.length,
          sets: daySets,
          reps: Math.round(dayReps)
        };
        totalExercises += entries.length;
        totalSets += daySets;
        totalReps += dayReps;
        if (entries.length > 0) activeDays += 1;
      }

      return {
        totalExercises,
        totalSets,
        totalReps: Math.round(totalReps),
        activeDays,
        perDay
      };
    },

    addExercise(dayId, exercise, opts = {}) {
      if (!VALID_DAYS.has(dayId)) throw new Error(`Invalid dayId: ${dayId}`);
      const catalogEx = getExerciseById(exercise.id || exercise.exerciseId);
      const source = { ...(catalogEx || {}), ...exercise };
      const entry = sanitizeWeekEntry({
        ...source,
        entryId: makeId('entry'),
        exerciseId: source.id || source.exerciseId,
        sets: opts.sets ?? 3,
        reps: opts.reps ?? '10',
        addedAt: Date.now()
      }, new Set());
      if (!entry) throw new Error('Invalid exercise');
      state.week[dayId].push(entry);
      writeJson(STORAGE_KEYS.PLANNER, state.week);
      emit('week');
      return { ...entry };
    },

    updateEntry(dayId, entryId, patch = {}) {
      if (!VALID_DAYS.has(dayId)) return null;
      const entry = state.week[dayId].find((item) => item.entryId === entryId);
      if (!entry) return null;
      let changed = false;
      if (patch.sets !== undefined) {
        const nextSets = sanitizeSets(patch.sets, entry.sets);
        if (nextSets !== entry.sets) {
          entry.sets = nextSets;
          changed = true;
        }
      }
      if (patch.reps !== undefined) {
        const nextReps = sanitizeReps(patch.reps, entry.reps);
        if (nextReps !== entry.reps) {
          entry.reps = nextReps;
          changed = true;
        }
      }
      if (changed) {
        writeJson(STORAGE_KEYS.PLANNER, state.week);
        emit('week');
      }
      return { ...entry };
    },

    removeEntry(dayId, entryId) {
      if (!VALID_DAYS.has(dayId)) return false;
      const idx = state.week[dayId].findIndex((item) => item.entryId === entryId);
      if (idx === -1) return false;
      state.week[dayId].splice(idx, 1);
      writeJson(STORAGE_KEYS.PLANNER, state.week);
      emit('week');
      return true;
    },

    moveEntry(fromDayId, toDayId, entryId) {
      if (!VALID_DAYS.has(fromDayId) || !VALID_DAYS.has(toDayId) || fromDayId === toDayId) return false;
      const idx = state.week[fromDayId].findIndex((item) => item.entryId === entryId);
      if (idx === -1) return false;
      const [moved] = state.week[fromDayId].splice(idx, 1);
      state.week[toDayId].push(moved);
      writeJson(STORAGE_KEYS.PLANNER, state.week);
      emit('week');
      return true;
    },

    reorderEntry(dayId, entryId, direction) {
      if (!VALID_DAYS.has(dayId) || (direction !== -1 && direction !== 1)) return false;
      const list = state.week[dayId];
      const idx = list.findIndex((item) => item.entryId === entryId);
      const nextIdx = idx + direction;
      if (idx === -1 || nextIdx < 0 || nextIdx >= list.length) return false;
      [list[idx], list[nextIdx]] = [list[nextIdx], list[idx]];
      writeJson(STORAGE_KEYS.PLANNER, state.week);
      emit('week');
      return true;
    },

    clearDay(dayId) {
      if (!VALID_DAYS.has(dayId) || state.week[dayId].length === 0) return false;
      state.week[dayId] = [];
      writeJson(STORAGE_KEYS.PLANNER, state.week);
      emit('week');
      return true;
    },

    applyTemplate(templateId) {
      const tpl = getTemplateById(templateId);
      if (!tpl) return false;
      const nextWeek = createEmptyWeek();
      const seen = new Set();
      for (const [dayId, config] of Object.entries(tpl.days)) {
        if (!VALID_DAYS.has(dayId)) continue;
        for (const spec of config.items) {
          const ex = getExerciseById(spec.exerciseId);
          if (!ex) continue;
          const entry = sanitizeWeekEntry({
            ...ex,
            exerciseId: ex.id,
            sets: spec.sets,
            reps: spec.reps
          }, seen);
          if (entry) nextWeek[dayId].push(entry);
        }
      }
      state.week = nextWeek;
      writeJson(STORAGE_KEYS.PLANNER, state.week);
      emit('week');
      return true;
    },

    /* ---------------- Personal Records ---------------- */

    getPRs() {
      return { ...state.prs };
    },

    savePR(key, rawValue) {
      if (!['bench', 'deadlift', 'squat'].includes(key)) return '';
      const n = Number(rawValue);
      if (Number.isFinite(n) && n > 0) {
        state.prs[key] = String(Math.min(500, Math.round(n * 2) / 2));
      } else {
        state.prs[key] = '';
      }
      writeJson(STORAGE_KEYS.PRS, state.prs);
      emit('prs');
      return state.prs[key];
    },

    /* ---------------- Live Workout Session ---------------- */

    getActiveSession() {
      return state.activeSession ? JSON.parse(JSON.stringify(state.activeSession)) : null;
    },

    startSession(dayId) {
      if (!VALID_DAYS.has(dayId)) return null;
      const entries = state.week[dayId];
      if (!entries.length) return null;

      const exercises = entries.map((entry) => {
        const last = getLastPerformance(entry.exerciseId);
        const defaultWeight = last ? last.weightKg : '';
        const defaultReps = entry.reps || '10';
        const sets = [];
        for (let i = 0; i < entry.sets; i += 1) {
          sets.push({
            weightKg: defaultWeight,
            reps: defaultReps,
            completed: false
          });
        }
        return {
          entryId: entry.entryId,
          exerciseId: entry.exerciseId,
          name: entry.name,
          nameAr: entry.nameAr,
          groupId: entry.groupId,
          gifUrl: entry.gifUrl,
          targetReps: defaultReps,
          sets
        };
      });

      state.activeSession = {
        id: makeId('sess'),
        dayId,
        splitLabelAr: computeDaySplitLabel(dayId, 'ar') || 'تمرين اليوم',
        splitLabelEn: computeDaySplitLabel(dayId, 'en') || "Today's Workout",
        startedAt: Date.now(),
        exercises
      };

      writeJson(STORAGE_KEYS.SESSION, state.activeSession);
      emit('session');
      return this.getActiveSession();
    },

    updateSessionSet(exIdx, setIdx, patch = {}) {
      const s = state.activeSession;
      if (!s || !s.exercises[exIdx] || !s.exercises[exIdx].sets[setIdx]) return null;
      const row = s.exercises[exIdx].sets[setIdx];
      if (patch.weightKg !== undefined) row.weightKg = String(patch.weightKg).slice(0, 8);
      if (patch.reps !== undefined) row.reps = String(patch.reps).slice(0, 16);
      if (typeof patch.completed === 'boolean') row.completed = patch.completed;
      writeJson(STORAGE_KEYS.SESSION, s);
      emit('session');
      return { ...row };
    },

    toggleSessionSet(exIdx, setIdx) {
      const s = state.activeSession;
      if (!s || !s.exercises[exIdx] || !s.exercises[exIdx].sets[setIdx]) return false;
      const row = s.exercises[exIdx].sets[setIdx];
      row.completed = !row.completed;
      writeJson(STORAGE_KEYS.SESSION, s);
      emit('session');
      return row.completed;
    },

    addSessionSet(exIdx) {
      const s = state.activeSession;
      if (!s || !s.exercises[exIdx]) return null;
      const sets = s.exercises[exIdx].sets;
      const prev = sets[sets.length - 1] || { weightKg: '', reps: s.exercises[exIdx].targetReps || '10' };
      const next = { weightKg: prev.weightKg, reps: prev.reps, completed: false };
      sets.push(next);
      writeJson(STORAGE_KEYS.SESSION, s);
      emit('session');
      return next;
    },

    discardSession() {
      if (!state.activeSession) return;
      state.activeSession = null;
      writeJson(STORAGE_KEYS.SESSION, null);
      emit('session');
    },

    finishSession(nowDate = new Date()) {
      const s = state.activeSession;
      if (!s) return null;

      let totalSets = 0;
      let completedSets = 0;
      let totalVolumeKg = 0;
      const prCandidates = [];

      for (const ex of s.exercises) {
        let bestWeightForEx = 0;
        for (const set of ex.sets) {
          totalSets += 1;
          if (set.completed) {
            completedSets += 1;
            const w = Number(set.weightKg) || 0;
            const r = parsePlannedReps(set.reps) || 0;
            if (w > 0 && r > 0) totalVolumeKg += w * r;
            if (w > bestWeightForEx) bestWeightForEx = w;
          }
        }
        const prKey = PR_EXERCISE_MAP[ex.exerciseId];
        if (prKey && bestWeightForEx > 0) {
          const prevPr = Number(state.prs[prKey]) || 0;
          if (bestWeightForEx > prevPr) {
            prCandidates.push({
              key: prKey,
              weightKg: bestWeightForEx,
              previousKg: prevPr
            });
          }
        }
      }

      const durationSec = Math.max(60, Math.round((nowDate.getTime() - s.startedAt) / 1000));
      const logEntry = {
        id: s.id,
        dateKey: toDateKey(nowDate),
        completedAt: nowDate.getTime(),
        dayId: s.dayId,
        splitLabelAr: s.splitLabelAr,
        splitLabelEn: s.splitLabelEn,
        durationSec,
        completedSets,
        totalSets,
        totalVolumeKg: Math.round(totalVolumeKg),
        exercises: s.exercises
      };

      state.history.unshift(logEntry);
      if (state.history.length > 200) state.history.length = 200;
      state.activeSession = null;

      writeJson(STORAGE_KEYS.HISTORY, state.history);
      writeJson(STORAGE_KEYS.SESSION, null);
      emit('history');

      return { logEntry, prCandidates };
    },

    /* ---------------- History & Streaks ---------------- */

    getHistory(limit = 50) {
      return state.history.slice(0, limit).map((item) => ({ ...item }));
    },

    getCompletedDateMap() {
      const map = Object.create(null);
      for (const item of state.history) {
        if (item.dateKey) {
          map[item.dateKey] = (map[item.dateKey] || 0) + 1;
        }
      }
      return map;
    },

    getCompletedCountThisWeek(nowDate = new Date()) {
      const start = new Date(nowDate);
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - start.getDay()); // Sunday start
      const startMs = start.getTime();
      return state.history.filter((h) => h.completedAt >= startMs).length;
    },

    getCurrentStreak(nowDate = new Date()) {
      const dateSet = new Set(state.history.map((h) => h.dateKey));
      if (!dateSet.size) return 0;

      const cursor = new Date(nowDate);
      cursor.setHours(12, 0, 0, 0);

      // Allow streak to continue if user hasn't trained yet today but trained yesterday
      if (!dateSet.has(toDateKey(cursor))) {
        cursor.setDate(cursor.getDate() - 1);
        if (!dateSet.has(toDateKey(cursor))) return 0;
      }

      let streak = 0;
      while (dateSet.has(toDateKey(cursor))) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      }
      return streak;
    },

    getLastPerformance(exerciseId) {
      return getLastPerformance(exerciseId);
    },

    getPeriodStats(nowDate = new Date()) {
      const now = nowDate instanceof Date ? nowDate : new Date(nowDate);
      const startOfWeek = new Date(now);
      startOfWeek.setHours(0, 0, 0, 0);
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
      const weekStartMs = startOfWeek.getTime();

      const sevenDaysAgo = new Date(now);
      sevenDaysAgo.setHours(0, 0, 0, 0);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
      const last7Ms = sevenDaysAgo.getTime();

      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      const yearStart = new Date(now.getFullYear(), 0, 1).getTime();

      let last7Sessions = 0;
      let thisMonthSessions = 0;
      let thisYearSessions = 0;
      let weekDurationSec = 0;
      let weekVolumeKg = 0;
      let weekCompletedSets = 0;
      const weekCompletedDayIds = new Set();

      for (const h of state.history) {
        const ts = Number(h.completedAt) || 0;
        if (ts >= last7Ms) last7Sessions += 1;
        if (ts >= monthStart) thisMonthSessions += 1;
        if (ts >= yearStart) thisYearSessions += 1;
        if (ts >= weekStartMs) {
          weekDurationSec += Number(h.durationSec) || 0;
          weekVolumeKg += Number(h.totalVolumeKg) || 0;
          weekCompletedSets += Number(h.completedSets) || 0;
          if (h.dayId) weekCompletedDayIds.add(h.dayId);
        }
      }

      return {
        last7Sessions,
        thisMonthSessions,
        thisYearSessions,
        weekDurationSec,
        weekVolumeKg,
        weekCompletedSets,
        totalSessions: state.history.length,
        weekCompletedDayIds
      };
    }
  };

  return api;
}

export const store = createStore();
