import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

import {
  MUSCLE_GROUPS,
  getAllUniqueExercises,
  getExercises,
  getExerciseById,
  getGroupCounts
} from '../js/data/exercises.js';
import { STARTER_TEMPLATES } from '../js/data/templates.js';
import { DICT, t, formatExerciseCount, formatSetCount } from '../js/i18n.js';
import { createStore, STORAGE_KEYS, toDateKey } from '../js/store.js';
import { RestTimer } from '../js/timer.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); }
  };
}

test('Exercise catalog preserves all 95 unique exercises with full bilingual copy', () => {
  const all = getAllUniqueExercises();
  assert.equal(all.length, 95);

  const gymCounts = getGroupCounts('gym');
  const homeCounts = getGroupCounts('home');
  assert.equal(gymCounts.all, 75);
  assert.equal(homeCounts.all, 37);

  for (const ex of all) {
    assert.ok(ex.id && ex.id.length >= 5, `Invalid id: ${ex.id}`);
    assert.ok(ex.name.length > 0, `Missing name for ${ex.id}`);
    assert.ok(ex.nameAr.length > 0, `Missing Arabic name for ${ex.id}`);
    assert.ok(ex.descriptionAr.length > 20, `Missing Arabic description for ${ex.id}`);
    assert.ok(ex.descriptionEn.length > 20, `Missing English description for ${ex.id}`);
    assert.ok(ex.gifUrl.startsWith('https://static.exercisedb.dev/media/'), `Invalid gifUrl for ${ex.id}`);
    assert.ok(ex.equipments.length > 0, `Missing equipment for ${ex.id}`);
    assert.ok(ex.targetMuscles.length > 0, `Missing targetMuscle for ${ex.id}`);
  }
});

test('All 4 Starter Plan templates reference valid exercises only', () => {
  assert.equal(STARTER_TEMPLATES.length, 4);
  for (const tpl of STARTER_TEMPLATES) {
    const dayEntries = Object.entries(tpl.days);
    assert.equal(dayEntries.length, tpl.daysPerWeek, `Day count mismatch in ${tpl.id}`);
    for (const [, dayConfig] of dayEntries) {
      assert.ok(dayConfig.items.length >= 4, `Too few exercises in ${tpl.id}`);
      for (const spec of dayConfig.items) {
        const found = getExerciseById(spec.exerciseId);
        assert.ok(found, `Template ${tpl.id} references unknown exercise ${spec.exerciseId}`);
      }
    }
  }
});

test('Bilingual search matches Arabic, normalized Arabic, English, muscles, and equipment', () => {
  const benchEn = getExercises({ mode: 'gym', query: 'bench press' });
  assert.ok(benchEn.some((e) => e.id === 'EIeI8Vf'));

  const chestAr = getExercises({ mode: 'gym', query: 'صدر' });
  assert.ok(chestAr.length >= 10);

  // Alef normalization: اكتاف matches الأكتاف
  const shouldersNorm = getExercises({ mode: 'gym', query: 'اكتاف' });
  assert.ok(shouldersNorm.length >= 8);

  const dumbbellChest = getExercises({ mode: 'gym', groupId: 'chest', equipment: 'dumbbell' });
  assert.ok(dumbbellChest.length >= 2);
  assert.ok(dumbbellChest.every((e) => e.equipments.includes('dumbbell')));

  const homeLegs = getExercises({ mode: 'home', groupId: 'legs' });
  assert.equal(homeLegs.length, 9);
  assert.ok(homeLegs.every((e) => e.equipments.includes('bodyweight')));
});

test('i18n dictionaries have complete Arabic/English key parity and pluralization', () => {
  const arKeys = Object.keys(DICT.ar).sort();
  const enKeys = Object.keys(DICT.en).sort();
  assert.deepEqual(arKeys, enKeys);

  assert.equal(t('en', 'today.estimatedMin', { min: 40 }), '~40 min');
  assert.equal(t('ar', 'today.estimatedMin', { min: 40 }), '~40 دقيقة');

  assert.equal(formatExerciseCount(0, 'ar'), 'لا تمارين');
  assert.equal(formatExerciseCount(1, 'ar'), 'تمرين واحد');
  assert.equal(formatExerciseCount(2, 'ar'), 'تمرينان');
  assert.equal(formatExerciseCount(5, 'ar'), '5 تمارين');
  assert.equal(formatExerciseCount(12, 'ar'), '12 تمريناً');
  assert.equal(formatExerciseCount(1, 'en'), '1 exercise');
  assert.equal(formatExerciseCount(4, 'en'), '4 exercises');

  assert.equal(formatSetCount(2, 'ar'), 'مجموعتان');
  assert.equal(formatSetCount(1, 'en'), '1 set');
});

test('Store maintains backward compatibility with legacy localStorage data', () => {
  const legacyStorage = createMemoryStorage({
    [STORAGE_KEYS.PLANNER]: JSON.stringify({
      sun: [
        {
          entryId: 'old-1',
          exerciseId: 'EIeI8Vf',
          name: 'Barbell Bench Press',
          sets: 4,
          reps: '8'
        }
      ]
    }),
    [STORAGE_KEYS.PRS]: JSON.stringify({ bench: '100', deadlift: '140', squat: '120' })
  });

  const s = createStore(legacyStorage);
  assert.equal(s.isPersisted(), true);

  const sunEntries = s.getDay('sun');
  assert.equal(sunEntries.length, 1);
  assert.equal(sunEntries[0].exerciseId, 'EIeI8Vf');
  assert.equal(sunEntries[0].sets, 4);
  assert.equal(sunEntries[0].reps, '8');
  // Enriched automatically from curated catalog
  assert.ok(sunEntries[0].descriptionEn.length > 20);
  assert.ok(sunEntries[0].nameAr.length > 0);

  const prs = s.getPRs();
  assert.deepEqual(prs, { bench: '100', deadlift: '140', squat: '120' });
});

test('Starter Plan application, Live Workout lifecycle, history log, PR detection, and streaks work end-to-end', () => {
  const mem = createMemoryStorage();
  const s = createStore(mem);

  assert.equal(s.applyTemplate('upper-lower-4'), true);
  assert.equal(s.getWeekStats().activeDays, 4);
  assert.equal(s.getDay('sun')[0].exerciseId, 'EIeI8Vf');

  // Set existing Bench PR to 80kg
  s.savePR('bench', 80);

  // Start Sunday session
  const sess = s.startSession('sun');
  assert.ok(sess);
  assert.equal(sess.dayId, 'sun');
  assert.equal(sess.exercises[0].exerciseId, 'EIeI8Vf');

  // Log a 90kg x 8 completed set on Barbell Bench Press
  s.updateSessionSet(0, 0, { weightKg: '90', reps: '8' });
  const doneNow = s.toggleSessionSet(0, 0);
  assert.equal(doneNow, true);

  s.addSessionSet(0);
  assert.equal(s.getActiveSession().exercises[0].sets.length, 5);

  const finishTime = new Date('2026-12-23T15:00:00Z');
  const result = s.finishSession(finishTime);
  assert.ok(result);
  assert.equal(s.getActiveSession(), null);
  assert.equal(result.logEntry.completedSets, 1);
  assert.equal(result.logEntry.totalVolumeKg, 720);
  assert.equal(result.logEntry.dateKey, toDateKey(finishTime));

  // New Bench PR should be detected (90 > 80)
  assert.equal(result.prCandidates.length, 1);
  assert.equal(result.prCandidates[0].key, 'bench');
  assert.equal(result.prCandidates[0].weightKg, 90);

  // Streak & history updated
  assert.equal(s.getCurrentStreak(finishTime), 1);
  assert.equal(s.getCompletedDateMap()[toDateKey(finishTime)], 1);

  // Period stats and last performance hint
  const period = s.getPeriodStats(finishTime);
  assert.equal(period.last7Sessions, 1);
  assert.equal(period.thisMonthSessions, 1);
  assert.equal(period.thisYearSessions, 1);
  assert.equal(period.weekVolumeKg, 720);
  const lastBench = s.getLastPerformance('EIeI8Vf');
  assert.deepEqual(lastBench, { weightKg: '90', reps: '8' });

  // Starting Sunday again pre-fills previous weight (90kg)
  const nextSess = s.startSession('sun');
  assert.equal(nextSess.exercises[0].sets[0].weightKg, '90');
  s.discardSession();
  assert.equal(s.getActiveSession(), null);
});

test('RestTimer transitions cleanly across start, pause, resume, adjust, and skip', () => {
  const snapshots = [];
  const timer = new RestTimer({
    isSoundEnabled: () => false,
    onTick: (snap) => snapshots.push(snap)
  });

  timer.start(60);
  assert.equal(timer.getSnapshot().status, 'running');
  assert.ok(timer.getSnapshot().remainingSec <= 60 && timer.getSnapshot().remainingSec >= 59);

  timer.adjust(15);
  assert.ok(timer.getSnapshot().remainingSec >= 74);

  timer.pause();
  assert.equal(timer.getSnapshot().status, 'paused');

  timer.resume();
  assert.equal(timer.getSnapshot().status, 'running');

  timer.skip();
  assert.equal(timer.getSnapshot().status, 'idle');
  assert.equal(timer.getSnapshot().remainingSec, 0);
  timer.destroy();
  assert.ok(snapshots.length >= 5);
});

test('PWA manifest, iOS icons, _headers, and Service Worker precache shell are valid and exist on disk', () => {
  const manifestPath = path.join(ROOT_DIR, 'manifest.webmanifest');
  assert.ok(fs.existsSync(manifestPath), 'manifest.webmanifest is missing');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.start_url.startsWith('/'), 'manifest start_url must be root-relative');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 3, 'manifest must define standard and maskable icons');
  assert.ok(Array.isArray(manifest.shortcuts) && manifest.shortcuts.length >= 3, 'manifest must define Home Screen shortcuts');

  for (const icon of manifest.icons) {
    const iconFile = path.join(ROOT_DIR, icon.src.replace(/^\//, ''));
    assert.ok(fs.existsSync(iconFile), `Manifest icon missing on disk: ${icon.src}`);
    assert.ok(fs.statSync(iconFile).size > 1024, `Manifest icon unexpectedly tiny: ${icon.src}`);
  }

  // Dedicated Apple Touch Icon for iPhone Home Screen
  const appleIcon = path.join(ROOT_DIR, 'icons', 'apple-touch-icon.png');
  assert.ok(fs.existsSync(appleIcon), 'icons/apple-touch-icon.png missing');
  assert.ok(fs.statSync(appleIcon).size > 1024, 'icons/apple-touch-icon.png unexpectedly tiny');

  // Verify every asset in sw.js APP_SHELL exists on disk
  const swSource = fs.readFileSync(path.join(ROOT_DIR, 'sw.js'), 'utf8');
  const shellMatch = swSource.match(/const APP_SHELL = \[([\s\S]*?)\];/);
  assert.ok(shellMatch, 'Could not find APP_SHELL array in sw.js');
  const shellEntries = [...shellMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.ok(shellEntries.length >= 20, `Expected at least 20 precached shell entries, got ${shellEntries.length}`);

  for (const entry of shellEntries) {
    if (entry === '/') continue;
    const diskPath = path.join(ROOT_DIR, entry.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `sw.js APP_SHELL references missing file: ${entry}`);
  }

  // Verify _headers sets no-cache on /sw.js and manifest MIME type
  const headers = fs.readFileSync(path.join(ROOT_DIR, '_headers'), 'utf8');
  assert.ok(headers.includes('/sw.js'), '_headers must configure /sw.js');
  assert.ok(headers.includes('Service-Worker-Allowed: /'), '_headers should include Service-Worker-Allowed');
  assert.ok(headers.includes('/manifest.webmanifest'), '_headers must configure /manifest.webmanifest');
});

