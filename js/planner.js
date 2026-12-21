(function (global) {
  'use strict';

  var STORAGE_KEY = 'gym_week_planner_v1';
  var PROBE_KEY = '__gym_week_planner_probe__';
  var DEFAULT_SETS = 3;
  var MIN_SETS = 1;
  var MAX_SETS = 99;
  var DEFAULT_REPS = '10';
  var MAX_REPS_LENGTH = 32;

  var DAYS = [
    { id: 'sun', labelAr: 'الأحد',    shortAr: 'أحد',    labelEn: 'Sun' },
    { id: 'mon', labelAr: 'الإثنين',  shortAr: 'إثنين',  labelEn: 'Mon' },
    { id: 'tue', labelAr: 'الثلاثاء', shortAr: 'ثلاثاء', labelEn: 'Tue' },
    { id: 'wed', labelAr: 'الأربعاء', shortAr: 'أربعاء', labelEn: 'Wed' },
    { id: 'thu', labelAr: 'الخميس',   shortAr: 'خميس',   labelEn: 'Thu' },
    { id: 'fri', labelAr: 'الجمعة',   shortAr: 'جمعة',   labelEn: 'Fri' },
    { id: 'sat', labelAr: 'السبت',    shortAr: 'سبت',    labelEn: 'Sat' }
  ];

  var DAY_ID_MAP = Object.create(null);
  for (var d = 0; d < DAYS.length; d++) {
    DAY_ID_MAP[DAYS[d].id] = true;
  }

  var idCounter = 0;
  var subscribers = [];
  var persisted = false;
  var state = createEmptyWeek();

  function isValidDayId(dayId) {
    return typeof dayId === 'string' && DAY_ID_MAP[dayId] === true;
  }

  function createEmptyWeek() {
    var week = {};
    for (var i = 0; i < DAYS.length; i++) {
      week[DAYS[i].id] = [];
    }
    return week;
  }

  function getStorage() {
    try {
      if (!global || !global.localStorage) {
        return null;
      }
      return global.localStorage;
    } catch (err) {
      return null;
    }
  }

  function testStorageAvailability() {
    var storage = getStorage();
    if (!storage) {
      return false;
    }
    try {
      var probeValue = '1';
      storage.setItem(PROBE_KEY, probeValue);
      var readBack = storage.getItem(PROBE_KEY);
      storage.removeItem(PROBE_KEY);
      return readBack === probeValue;
    } catch (err) {
      try {
        storage.removeItem(PROBE_KEY);
      } catch (cleanupErr) {
        // Ignore cleanup errors when storage is blocked or full.
      }
      return false;
    }
  }

  function generateId() {
    try {
      if (global && global.crypto && typeof global.crypto.randomUUID === 'function') {
        return global.crypto.randomUUID();
      }
    } catch (err) {
      // Fall back to timestamp + random + counter id.
    }
    idCounter += 1;
    return (
      'entry-' +
      Date.now().toString(36) +
      '-' +
      Math.random().toString(36).slice(2, 10) +
      '-' +
      idCounter.toString(36)
    );
  }

  function sanitizeStringArray(value) {
    if (!Array.isArray(value)) {
      return [];
    }
    var result = [];
    for (var i = 0; i < value.length; i++) {
      if (typeof value[i] === 'string') {
        var trimmed = value[i].trim();
        if (trimmed) {
          result.push(trimmed);
        }
      }
    }
    return result;
  }

  function sanitizeUrl(value) {
    if (typeof value !== 'string') {
      return '';
    }
    var trimmed = value.trim();
    if (!trimmed) {
      return '';
    }
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    return '';
  }

  function sanitizeSets(value, fallback) {
    var fb = typeof fallback === 'number' ? fallback : DEFAULT_SETS;
    if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
      return fb;
    }
    var num = Number(value);
    if (!Number.isFinite(num)) {
      return fb;
    }
    var intVal = Math.round(num);
    if (intVal < MIN_SETS) {
      return MIN_SETS;
    }
    if (intVal > MAX_SETS) {
      return MAX_SETS;
    }
    return intVal;
  }

  function sanitizeReps(value, fallback) {
    var fb = typeof fallback === 'string' && fallback.trim() ? fallback.trim() : DEFAULT_REPS;
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value).trim().slice(0, MAX_REPS_LENGTH) || fb;
    }
    if (typeof value !== 'string') {
      return fb;
    }
    var trimmed = value.trim();
    if (!trimmed) {
      return fb;
    }
    return trimmed.slice(0, MAX_REPS_LENGTH);
  }

  function sanitizeAddedAt(value) {
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
      return Math.floor(value);
    }
    return Date.now();
  }

  function sanitizeEntry(raw, seenEntryIds) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return null;
    }

    var rawExerciseId = typeof raw.exerciseId === 'string' ? raw.exerciseId.trim() : '';
    var rawName = typeof raw.name === 'string' ? raw.name.trim() : '';

    if (!rawExerciseId || !rawName) {
      return null;
    }

    var entryId = typeof raw.entryId === 'string' ? raw.entryId.trim() : '';
    if (!entryId || (seenEntryIds && seenEntryIds[entryId])) {
      entryId = generateId();
    }
    if (seenEntryIds) {
      seenEntryIds[entryId] = true;
    }

    return {
      entryId: entryId,
      exerciseId: rawExerciseId,
      name: rawName,
      gifUrl: sanitizeUrl(raw.gifUrl),
      equipments: sanitizeStringArray(raw.equipments),
      targetMuscles: sanitizeStringArray(raw.targetMuscles),
      secondaryMuscles: sanitizeStringArray(raw.secondaryMuscles),
      instructions: typeof raw.descriptionAr === 'string' && raw.descriptionAr.trim() ? [raw.descriptionAr.trim()] : [],
      descriptionAr: typeof raw.descriptionAr === 'string' ? raw.descriptionAr.trim() : '',
      sets: sanitizeSets(raw.sets, DEFAULT_SETS),
      reps: sanitizeReps(raw.reps, DEFAULT_REPS),
      addedAt: sanitizeAddedAt(raw.addedAt)
    };
  }

  function sanitizeWeekState(raw) {
    var clean = createEmptyWeek();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return clean;
    }

    var seenEntryIds = Object.create(null);
    for (var i = 0; i < DAYS.length; i++) {
      var dayId = DAYS[i].id;
      var rawList = raw[dayId];
      if (!Array.isArray(rawList)) {
        continue;
      }
      var cleanList = [];
      for (var j = 0; j < rawList.length; j++) {
        var entry = sanitizeEntry(rawList[j], seenEntryIds);
        if (entry) {
          cleanList.push(entry);
        }
      }
      clean[dayId] = cleanList;
    }

    return clean;
  }

  function parseStoredState(jsonText) {
    if (typeof jsonText !== 'string' || !jsonText.trim()) {
      return createEmptyWeek();
    }
    try {
      var parsed = JSON.parse(jsonText);
      return sanitizeWeekState(parsed);
    } catch (err) {
      return createEmptyWeek();
    }
  }

  function loadInitialState() {
    persisted = testStorageAvailability();
    var storage = getStorage();
    if (!storage) {
      return createEmptyWeek();
    }
    try {
      var raw = storage.getItem(STORAGE_KEY);
      if (raw === null || raw === undefined) {
        return createEmptyWeek();
      }
      return parseStoredState(raw);
    } catch (err) {
      persisted = false;
      return createEmptyWeek();
    }
  }

  function saveState() {
    var storage = getStorage();
    if (!storage) {
      persisted = false;
      return false;
    }
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(state));
      persisted = true;
      return true;
    } catch (err) {
      persisted = false;
      return false;
    }
  }

  function cloneEntry(entry) {
    return {
      entryId: entry.entryId,
      exerciseId: entry.exerciseId,
      name: entry.name,
      gifUrl: entry.gifUrl,
      equipments: entry.equipments.slice(),
      targetMuscles: entry.targetMuscles.slice(),
      secondaryMuscles: entry.secondaryMuscles.slice(),
      instructions: entry.instructions.slice(),
      descriptionAr: entry.descriptionAr || '',
      sets: entry.sets,
      reps: entry.reps,
      addedAt: entry.addedAt
    };
  }

  function cloneWeek(week) {
    var copy = createEmptyWeek();
    for (var i = 0; i < DAYS.length; i++) {
      var dayId = DAYS[i].id;
      var list = week[dayId];
      var clonedList = new Array(list.length);
      for (var j = 0; j < list.length; j++) {
        clonedList[j] = cloneEntry(list[j]);
      }
      copy[dayId] = clonedList;
    }
    return copy;
  }

  function computeStats() {
    var perDay = {};
    var totalExercises = 0;
    var totalSets = 0;
    var activeDays = 0;

    for (var i = 0; i < DAYS.length; i++) {
      var dayId = DAYS[i].id;
      var list = state[dayId];
      var count = list.length;
      var daySets = 0;
      for (var j = 0; j < list.length; j++) {
        daySets += list[j].sets;
      }
      perDay[dayId] = { count: count, sets: daySets };
      totalExercises += count;
      totalSets += daySets;
      if (count > 0) {
        activeDays += 1;
      }
    }

    return {
      totalExercises: totalExercises,
      totalSets: totalSets,
      activeDays: activeDays,
      perDay: perDay
    };
  }

  function dispatchChangeEvent(stats) {
    if (!global || typeof global.dispatchEvent !== 'function') {
      return;
    }
    try {
      var EventCtor = global.CustomEvent;
      if (typeof EventCtor === 'function') {
        global.dispatchEvent(new EventCtor('planner:change', { detail: stats }));
      }
    } catch (err) {
      // Ignore environments where CustomEvent dispatch is unavailable.
    }
  }

  function notify() {
    var snapshot = cloneWeek(state);
    var activeSubscribers = subscribers.slice();
    for (var i = 0; i < activeSubscribers.length; i++) {
      try {
        activeSubscribers[i](snapshot);
      } catch (err) {
        // Keep notifying remaining subscribers even if one throws.
      }
    }
    dispatchChangeEvent(computeStats());
  }

  function findEntryIndex(dayId, entryId) {
    var list = state[dayId];
    for (var i = 0; i < list.length; i++) {
      if (list[i].entryId === entryId) {
        return i;
      }
    }
    return -1;
  }

  function attachStorageListener() {
    if (!global || typeof global.addEventListener !== 'function') {
      return;
    }
    try {
      global.addEventListener('storage', function (event) {
        if (!event) {
          return;
        }
        var storage = getStorage();
        if (event.storageArea && storage && event.storageArea !== storage) {
          return;
        }
        if (event.key !== STORAGE_KEY && event.key !== null) {
          return;
        }
        if (event.key === null || event.newValue === null || event.newValue === undefined) {
          state = createEmptyWeek();
        } else {
          state = parseStoredState(event.newValue);
        }
        notify();
      });
    } catch (err) {
      // Ignore environments that do not support storage listeners.
    }
  }

  var WeekPlanner = {
    STORAGE_KEY: STORAGE_KEY,

    getDays: function () {
      var list = new Array(DAYS.length);
      for (var i = 0; i < DAYS.length; i++) {
        list[i] = {
          id: DAYS[i].id,
          labelAr: DAYS[i].labelAr,
          shortAr: DAYS[i].shortAr,
          labelEn: DAYS[i].labelEn
        };
      }
      return list;
    },

    getTodayDayId: function () {
      var dayIndex = new Date().getDay();
      if (dayIndex >= 0 && dayIndex < DAYS.length) {
        return DAYS[dayIndex].id;
      }
      return DAYS[0].id;
    },

    getAll: function () {
      return cloneWeek(state);
    },

    getDay: function (dayId) {
      if (!isValidDayId(dayId)) {
        return [];
      }
      var list = state[dayId];
      var result = new Array(list.length);
      for (var i = 0; i < list.length; i++) {
        result[i] = cloneEntry(list[i]);
      }
      return result;
    },

    addExercise: function (dayId, exercise, opts) {
      if (!isValidDayId(dayId)) {
        throw new Error('Invalid dayId: ' + String(dayId));
      }
      if (!exercise || typeof exercise !== 'object' || Array.isArray(exercise)) {
        throw new Error('Invalid exercise object.');
      }

      var exerciseId = '';
      if (typeof exercise.id === 'string' && exercise.id.trim()) {
        exerciseId = exercise.id.trim();
      } else if (typeof exercise.exerciseId === 'string' && exercise.exerciseId.trim()) {
        exerciseId = exercise.exerciseId.trim();
      }

      var name = typeof exercise.name === 'string' ? exercise.name.trim() : '';
      if (!exerciseId || !name) {
        throw new Error('Exercise must include non-empty id and name.');
      }

      var options = opts && typeof opts === 'object' ? opts : {};
      var entry = {
        entryId: generateId(),
        exerciseId: exerciseId,
        name: name,
        gifUrl: sanitizeUrl(exercise.gifUrl),
        equipments: sanitizeStringArray(exercise.equipments),
        targetMuscles: sanitizeStringArray(exercise.targetMuscles),
        secondaryMuscles: sanitizeStringArray(exercise.secondaryMuscles),
        instructions: typeof exercise.descriptionAr === 'string' && exercise.descriptionAr.trim() ? [exercise.descriptionAr.trim()] : [],
        descriptionAr: typeof exercise.descriptionAr === 'string' ? exercise.descriptionAr.trim() : '',
        sets: sanitizeSets(options.sets, DEFAULT_SETS),
        reps: sanitizeReps(options.reps, DEFAULT_REPS),
        addedAt: Date.now()
      };

      state[dayId].push(entry);
      saveState();
      notify();
      return cloneEntry(entry);
    },

    updateEntry: function (dayId, entryId, patch) {
      if (!isValidDayId(dayId) || typeof entryId !== 'string' || !entryId) {
        return null;
      }
      var index = findEntryIndex(dayId, entryId);
      if (index === -1) {
        return null;
      }

      var entry = state[dayId][index];
      var changes = patch && typeof patch === 'object' ? patch : {};
      var updated = false;

      if (Object.prototype.hasOwnProperty.call(changes, 'sets') && changes.sets !== undefined) {
        var nextSets = sanitizeSets(changes.sets, entry.sets);
        if (nextSets !== entry.sets) {
          entry.sets = nextSets;
          updated = true;
        }
      }

      if (Object.prototype.hasOwnProperty.call(changes, 'reps') && changes.reps !== undefined) {
        var nextReps = sanitizeReps(changes.reps, entry.reps);
        if (nextReps !== entry.reps) {
          entry.reps = nextReps;
          updated = true;
        }
      }

      if (updated) {
        saveState();
        notify();
      }
      return cloneEntry(entry);
    },

    removeEntry: function (dayId, entryId) {
      if (!isValidDayId(dayId) || typeof entryId !== 'string' || !entryId) {
        return false;
      }
      var index = findEntryIndex(dayId, entryId);
      if (index === -1) {
        return false;
      }
      state[dayId].splice(index, 1);
      saveState();
      notify();
      return true;
    },

    moveEntry: function (fromDayId, toDayId, entryId) {
      if (
        !isValidDayId(fromDayId) ||
        !isValidDayId(toDayId) ||
        fromDayId === toDayId ||
        typeof entryId !== 'string' ||
        !entryId
      ) {
        return false;
      }
      var index = findEntryIndex(fromDayId, entryId);
      if (index === -1) {
        return false;
      }
      var moved = state[fromDayId].splice(index, 1)[0];
      state[toDayId].push(moved);
      saveState();
      notify();
      return true;
    },

    reorderEntry: function (dayId, entryId, direction) {
      if (!isValidDayId(dayId) || typeof entryId !== 'string' || !entryId) {
        return false;
      }
      if (direction !== -1 && direction !== 1) {
        return false;
      }
      var list = state[dayId];
      var index = findEntryIndex(dayId, entryId);
      if (index === -1) {
        return false;
      }
      var targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= list.length) {
        return false;
      }
      var temp = list[index];
      list[index] = list[targetIndex];
      list[targetIndex] = temp;
      saveState();
      notify();
      return true;
    },

    clearDay: function (dayId) {
      if (!isValidDayId(dayId)) {
        return false;
      }
      if (state[dayId].length === 0) {
        return false;
      }
      state[dayId] = [];
      saveState();
      notify();
      return true;
    },

    clearAll: function () {
      var hasAny = false;
      for (var i = 0; i < DAYS.length; i++) {
        if (state[DAYS[i].id].length > 0) {
          hasAny = true;
          break;
        }
      }
      if (!hasAny) {
        return false;
      }
      state = createEmptyWeek();
      saveState();
      notify();
      return true;
    },

    getExerciseDays: function (exerciseId) {
      if (typeof exerciseId !== 'string' || !exerciseId.trim()) {
        return [];
      }
      var targetId = exerciseId.trim();
      var days = [];
      for (var i = 0; i < DAYS.length; i++) {
        var dayId = DAYS[i].id;
        var list = state[dayId];
        for (var j = 0; j < list.length; j++) {
          if (list[j].exerciseId === targetId) {
            days.push(dayId);
            break;
          }
        }
      }
      return days;
    },

    getStats: function () {
      return computeStats();
    },

    subscribe: function (callback) {
      if (typeof callback !== 'function') {
        throw new TypeError('Subscriber callback must be a function.');
      }
      subscribers.push(callback);
      var active = true;
      return function unsubscribe() {
        if (!active) {
          return;
        }
        active = false;
        var idx = subscribers.indexOf(callback);
        if (idx !== -1) {
          subscribers.splice(idx, 1);
        }
      };
    },

    isPersisted: function () {
      return persisted;
    }
  };

  state = loadInitialState();
  attachStorageListener();

  if (global && typeof global === 'object') {
    global.WeekPlanner = WeekPlanner;
  }
})(typeof window !== 'undefined' ? window : globalThis);
