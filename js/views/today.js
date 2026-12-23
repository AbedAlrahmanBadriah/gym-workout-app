// Today — Quest HUD redesign (2026-12-23, approved preview).
// Game HUD + giant editorial title + living pixel week scene +
// ready-made muscle body map with bottom sheet + asymmetric bento.
// All data real: planner, history, PRs, streak, XP from completed sets.

import {
  DAYS, t, getDayLabel, getMonthLabel, formatExerciseCount, formatSetCount,
  formatTodayDate, formatDurationClock, formatVolume
} from '../i18n.js';
import { MUSCLE_GROUPS, getExercises } from '../data/exercises.js';
import { STARTER_TEMPLATES } from '../data/templates.js';
import { getTodayDayId, toDateKey } from '../store.js';
import { el, clearNode, svgIcon } from '../icons.js';
import { buildInteractiveBodyMap } from '../bodymap.js';
import { buildPixelScene } from '../pixel-scene.js';
import { RestTimer } from '../timer.js';
import { launchConfetti, tweenNumberText } from '../confetti.js';

function computeNextMilestone(kg) {
  const n = Number(kg) || 0;
  if (n <= 0) return 60;
  return Math.ceil((n + 1) / 20) * 20;
}

export function createTodayView({ container, store, navigate, startWorkout, applyTemplateQuick, showToast, openExerciseModal }) {
  let selectedDayId = getTodayDayId();
  let timerClockEl = null;
  let timerRingEl = null;
  let timerSkipBtn = null;
  const RING_C = 2 * Math.PI * 34;

  const quickTimer = new RestTimer({
    isSoundEnabled: () => store.getPrefs().soundEnabled,
    onTick: (snap) => {
      const running = snap.status === 'running' || snap.status === 'paused';
      if (timerClockEl) timerClockEl.textContent = running ? formatDurationClock(snap.remainingSec) : '00:00';
      if (timerRingEl) {
        const p = running ? snap.progress : 0;
        timerRingEl.style.strokeDashoffset = String(RING_C * (1 - p));
      }
      if (timerSkipBtn) timerSkipBtn.hidden = snap.status === 'idle' || snap.status === 'done';
    },
    onComplete: () => showToast(t(store.getPrefs().lang, 'workout.restDone'))
  });

  function openMuscleSheet(groupId, ctx) {
    const { lang, muscleStates, stateLabels, groupLabels } = ctx;
    document.querySelector('.muscle-sheet-backdrop')?.remove();
    const exercises = getExercises({ mode: 'gym', groupId });
    const state = muscleStates[groupId] || 'rested';
    const sheet = el('div', { className: 'muscle-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': groupLabels[groupId] }, [
      el('div', { className: 'muscle-sheet-grab', 'aria-hidden': 'true' }),
      el('div', { className: 'muscle-sheet-head' }, [
        el('div', {}, [
          el('h2', { className: 'muscle-sheet-title', text: groupLabels[groupId] }),
          el('span', { className: `muscle-state-chip is-${state}`, text: stateLabels[state] })
        ]),
        el('button', { type: 'button', className: 'muscle-sheet-close', 'aria-label': '×', text: '×', onClick: close })
      ]),
      el('div', { className: 'muscle-sheet-list' }, exercises.map((ex) =>
        el('button', {
          type: 'button', className: 'muscle-sheet-row',
          onClick: () => { close(); if (openExerciseModal) openExerciseModal(ex, { focusAdd: false }); else navigate('exercises', { groupId }); }
        }, [
          el('span', { className: 'muscle-sheet-row-main' }, [
            el('span', { className: 'font-en muscle-sheet-row-name', text: ex.name }),
            el('span', { className: 'muscle-sheet-row-desc', text: lang === 'en' ? (ex.descriptionEn || '') : (ex.descriptionAr || '') })
          ]),
          el('span', { className: 'muscle-sheet-row-arrow', text: lang === 'ar' ? '‹' : '›' })
        ])
      )),
      el('button', {
        type: 'button', className: 'btn btn-ghost btn-block',
        text: t(lang, 'today.browseExercises'),
        onClick: () => { close(); navigate('exercises', { groupId }); }
      })
    ]);
    const backdrop = el('div', { className: 'muscle-sheet-backdrop' }, sheet);
    function close() { backdrop.classList.add('is-leaving'); setTimeout(() => backdrop.remove(), 180); }
    backdrop.addEventListener('click', (ev) => { if (ev.target === backdrop) close(); });
    document.body.appendChild(backdrop);
    requestAnimationFrame(() => backdrop.classList.add('is-open'));
  }

  function render() {
    clearNode(container);
    const { lang } = store.getPrefs();
    const now = new Date();
    const todayId = getTodayDayId(now);
    const stats = store.getWeekStats();
    const selectedEntries = store.getDay(selectedDayId);
    const activeSession = store.getActiveSession();
    const completedDateMap = store.getCompletedDateMap();
    const completedThisWeek = store.getCompletedCountThisWeek(now);
    const streak = store.getCurrentStreak(now);
    const recentHistory = store.getHistory(3);
    const allHistory = store.getHistory(200);
    const prs = store.getPRs();
    const isViewingToday = selectedDayId === todayId;
    const selectedDayLabel = getDayLabel(selectedDayId, lang);

    const wrap = el('div', { className: 'container quest-home' });

    // ── HUD ──────────────────────────────────────────────────────────
    const totalCompletedSets = allHistory.reduce((s, h) => s + (h.completedSets || 0), 0);
    const xp = totalCompletedSets * 10 + allHistory.length * 50;
    const level = Math.floor(Math.sqrt(xp / 200)) + 1;
    const levelFloorXp = Math.pow(level - 1, 2) * 200;
    const levelCeilXp = Math.pow(level, 2) * 200;
    const xpPct = Math.max(0, Math.min(100, Math.round(((xp - levelFloorXp) / Math.max(1, levelCeilXp - levelFloorXp)) * 100)));
    const segments = Array.from({ length: 10 }, (_, i) =>
      el('span', { className: `hud-seg${xpPct >= (i + 1) * 10 ? ' is-on' : ''}`, style: `animation-delay:${i * 60}ms;` }));
    const streakDots = Array.from({ length: 7 }, (_, i) =>
      el('span', { className: `streak-dot${i < Math.min(7, streak) ? ' is-on' : ''}`, style: `animation-delay:${i * 70}ms;` }));

    wrap.appendChild(el('div', { className: 'quest-hud', id: 'quest-hud' }, [
      el('div', { className: 'hud-left' }, [
        el('span', { className: 'hud-level tabular-nums', text: `${t(lang, 'today.level')} ${level}` }),
        el('span', { className: 'hud-xp-segs', 'aria-hidden': 'true' }, segments),
        el('span', { className: 'hud-xp tabular-nums', text: `${xp} XP` })
      ]),
      el('div', { className: 'hud-right' }, [
        el('span', { className: 'hud-streak' }, [
          svgIcon('flame', 15),
          el('span', { className: 'tabular-nums', text: `${streak}` }),
          el('span', { className: 'streak-dots', 'aria-hidden': 'true' }, streakDots)
        ]),
        el('span', { className: 'hud-date', text: formatTodayDate(now, lang) })
      ])
    ]));

    // ── Giant editorial title ────────────────────────────────────────
    let titleA; let titleB = '';
    if (activeSession) {
      const split = lang === 'en' ? activeSession.splitLabelEn : activeSession.splitLabelAr;
      [titleA, titleB] = splitTitle(split, lang);
    } else if (selectedEntries.length > 0) {
      [titleA, titleB] = splitTitle(store.getDaySplitLabel(selectedDayId, lang) || selectedDayLabel, lang);
    } else {
      titleA = lang === 'en' ? 'Rest' : 'راحة';
      titleB = lang === 'en' ? 'day' : 'واستشفاء';
    }
    const daySets = stats.perDay[selectedDayId]?.sets || 0;
    const estMinutes = Math.max(15, Math.round(daySets * 2.8));
    wrap.appendChild(el('div', { className: 'quest-title-block' }, [
      el('span', { className: 'quest-kicker', text: isViewingToday ? t(lang, 'today.eyebrow') : t(lang, 'today.selectedDayEyebrow', { day: selectedDayLabel }) }),
      el('h1', { className: 'quest-title' }, [
        el('span', { className: 'quest-title-line', text: titleA }),
        titleB ? el('span', { className: 'quest-title-line is-outline', text: titleB }) : null
      ]),
      el('p', {
        className: 'quest-subtitle tabular-nums',
        text: selectedEntries.length
          ? `${formatExerciseCount(selectedEntries.length, lang)} · ${formatSetCount(daySets, lang)} · ${t(lang, 'today.estimatedMin', { min: estMinutes })}`
          : (stats.totalExercises === 0 ? t(lang, 'today.restDescEmpty') : '')
      })
    ]));

    // ── Pixel week scene ─────────────────────────────────────────────
    const weekStart = new Date(now); weekStart.setHours(12, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const sceneDays = DAYS.map((day, idx) => {
      const dObj = new Date(weekStart); dObj.setDate(weekStart.getDate() + idx);
      return {
        id: day.id,
        label: lang === 'en' ? day.labelEn : day.labelAr,
        short: lang === 'en' ? day.shortEn.slice(0, 2) : day.letterAr,
        sets: stats.perDay[day.id]?.sets || 0,
        done: Boolean(completedDateMap[toDateKey(dObj)])
      };
    });
    wrap.appendChild(buildPixelScene({
      days: sceneDays,
      selectedIndex: DAYS.findIndex((d) => d.id === selectedDayId),
      lang,
      onSelectDay: (dayId) => { if (dayId !== selectedDayId) { selectedDayId = dayId; render(); } }
    }));

    // ── Start mission ────────────────────────────────────────────────
    let nextScheduled = null;
    const todayIndex = DAYS.findIndex((d) => d.id === todayId);
    for (let offset = 1; offset <= 7; offset += 1) {
      const candidate = DAYS[(todayIndex + offset) % 7];
      if ((stats.perDay[candidate.id]?.count || 0) > 0) {
        nextScheduled = { dayId: candidate.id, count: stats.perDay[candidate.id].count, split: store.getDaySplitLabel(candidate.id, lang) };
        break;
      }
    }
    const startBtn = el('button', { type: 'button', className: 'quest-start', id: 'quest-start-btn' });
    const fireConfetti = () => {
      const r = startBtn.getBoundingClientRect();
      launchConfetti({ count: 46, durationMs: 1300, originX: r.left + r.width / 2, originY: r.top, palette: ['#FE6700', '#FFB476', '#F5F2EA', '#FFD9A0'] });
    };
    if (activeSession) {
      const totalSets = activeSession.exercises.reduce((s, ex) => s + ex.sets.length, 0);
      const doneSets = activeSession.exercises.reduce((s, ex) => s + ex.sets.filter((x) => x.completed).length, 0);
      startBtn.append(svgIcon('play', 20), el('span', { text: `${t(lang, 'today.resumeWorkout')} · ${doneSets}/${totalSets}` }));
      startBtn.addEventListener('click', () => navigate('workout'));
    } else if (selectedEntries.length > 0) {
      startBtn.append(svgIcon('play', 20), el('span', { text: lang === 'en' ? 'Start mission' : 'ابدأ المهمة' }));
      startBtn.addEventListener('click', () => { fireConfetti(); startWorkout(selectedDayId); });
    } else if (nextScheduled) {
      startBtn.append(svgIcon('play', 20), el('span', { text: t(lang, 'today.startNextDay', { day: getDayLabel(nextScheduled.dayId, lang) }) }));
      startBtn.addEventListener('click', () => { fireConfetti(); startWorkout(nextScheduled.dayId); });
    } else {
      startBtn.append(svgIcon('sparkles', 20), el('span', { text: t(lang, 'today.pickStarterPlan') }));
      startBtn.addEventListener('click', () => navigate('planner', { plannerTab: 'templates' }));
    }
    wrap.appendChild(startBtn);
    if (selectedEntries.length > 0 && !activeSession) {
      wrap.appendChild(el('div', { className: 'quest-ex-preview' },
        selectedEntries.slice(0, 5).map((entry) =>
          el('span', { className: 'quest-ex-chip' }, [
            el('span', { className: 'font-en', text: entry.name }),
            el('span', { className: 'chip-rx', dir: 'ltr', text: `${entry.sets}×${entry.reps}` })
          ]))));
    }

    // ── Muscle states ────────────────────────────────────────────────
    const focusGroups = new Set(selectedEntries.map((e) => e.groupId).filter(Boolean));
    const weekGroups = new Set();
    const allWeek = store.getWeek();
    for (const d of DAYS) for (const item of allWeek[d.id] || []) if (item.groupId) weekGroups.add(item.groupId);
    const lastTrainedAt = {};
    for (const session of allHistory) {
      for (const ex of session.exercises || []) {
        if (!ex.groupId || !(ex.sets || []).some((s) => s.completed)) continue;
        if (!lastTrainedAt[ex.groupId] || session.completedAt > lastTrainedAt[ex.groupId]) lastTrainedAt[ex.groupId] = session.completedAt;
      }
    }
    const muscleStates = {};
    for (const g of MUSCLE_GROUPS) {
      if (focusGroups.has(g.id)) muscleStates[g.id] = 'ready';
      else if (lastTrainedAt[g.id] && now.getTime() - lastTrainedAt[g.id] < 48 * 3600 * 1000) muscleStates[g.id] = 'recovering';
      else if (!lastTrainedAt[g.id] || now.getTime() - lastTrainedAt[g.id] > 5 * 24 * 3600 * 1000) muscleStates[g.id] = 'rested';
      else if (weekGroups.has(g.id)) muscleStates[g.id] = 'week';
      else muscleStates[g.id] = 'rested';
    }
    const groupLabels = Object.fromEntries(MUSCLE_GROUPS.map((g) => [g.id, lang === 'en' ? g.labelEn : g.labelAr]));
    const stateLabels = {
      ready: t(lang, 'today.bodyLegendDay'), recovering: t(lang, 'today.muscleRecovering'),
      rested: t(lang, 'today.muscleRested'), week: t(lang, 'today.bodyLegendWeek')
    };
    const sheetCtx = { lang, muscleStates, stateLabels, groupLabels };

    // ── Bento: body map + stats ──────────────────────────────────────
    const weekStartMs = (() => { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return d.getTime(); })();
    const weeklyVolumeKg = allHistory.filter((h) => h.completedAt >= weekStartMs).reduce((s, h) => s + (h.totalVolumeKg || 0), 0);

    const bodyCard = el('article', { className: 'quest-panel quest-body-panel', id: 'muscle-bodymap-widget' }, [
      el('div', { className: 'quest-panel-head' }, [
        el('h2', { className: 'quest-panel-title', text: t(lang, 'today.bodyMapTitle') }),
        el('span', { className: 'quest-panel-sub', text: t(lang, 'today.bodyMapSub') })
      ]),
      buildInteractiveBodyMap({
        states: muscleStates, labels: groupLabels, stateLabels,
        frontLabel: t(lang, 'today.bodyFront'), backLabel: t(lang, 'today.bodyBack'),
        onSelectGroup: (g) => openMuscleSheet(g, sheetCtx)
      }),
      el('div', { className: 'quest-legend' }, [
        el('span', {}, [el('span', { className: 'zone-dot is-ready' }), el('span', { text: stateLabels.ready })]),
        el('span', {}, [el('span', { className: 'zone-dot is-recovering' }), el('span', { text: stateLabels.recovering })]),
        el('span', {}, [el('span', { className: 'zone-dot is-rested' }), el('span', { text: stateLabels.rested })])
      ]),
      el('div', { className: 'quest-muscle-chips' }, MUSCLE_GROUPS.map((g) =>
        el('button', { type: 'button', className: 'quest-muscle-chip', dataset: { muscleJump: g.id }, onClick: () => openMuscleSheet(g.id, sheetCtx) }, [
          el('span', { className: `zone-dot is-${muscleStates[g.id]}` }),
          el('span', { text: groupLabels[g.id] })
        ])))
    ]);

    const volumeNum = el('span', { className: 'quest-big-num tabular-nums' });
    tweenNumberText(volumeNum, weeklyVolumeKg, { format: (v) => weeklyVolumeKg > 0 ? formatVolume(v, lang) : '—' });
    const statsCol = el('div', { className: 'quest-stats-col' }, [
      el('article', { className: 'quest-panel quest-stat' }, [
        el('span', { className: 'quest-big-num is-accent tabular-nums', text: `${completedThisWeek}/${stats.activeDays || 3}` }),
        el('span', { className: 'quest-stat-label', text: t(lang, 'today.statActiveDays') })
      ]),
      el('article', { className: 'quest-panel quest-stat' }, [
        volumeNum,
        el('span', { className: 'quest-stat-label', text: t(lang, 'today.statWeeklyVolume') })
      ]),
      el('article', { className: 'quest-panel quest-stat' }, [
        el('span', { className: 'quest-big-num tabular-nums', text: prs.deadlift ? `${prs.deadlift}` : '—' }),
        el('span', { className: 'quest-stat-label', text: t(lang, 'today.statDeadlift') })
      ])
    ]);
    wrap.appendChild(el('div', { className: 'quest-bento' }, [bodyCard, statsCol]));

    // ── PR bento: huge draggable numbers ─────────────────────────────
    const prSpecs = [
      { key: 'bench', titleKey: 'today.prBench', subKey: 'today.prBenchSub' },
      { key: 'deadlift', titleKey: 'today.prDeadlift', subKey: 'today.prDeadliftSub' },
      { key: 'squat', titleKey: 'today.prSquat', subKey: 'today.prSquatSub' }
    ];
    const totalEl = el('span', { className: 'quest-pr-total tabular-nums', id: 'pr-total-value' });
    const refreshPrTotal = () => {
      const c = store.getPRs();
      const sum = Math.round(((Number(c.bench) || 0) + (Number(c.deadlift) || 0) + (Number(c.squat) || 0)) * 10) / 10;
      totalEl.textContent = sum > 0 ? `${sum} ${lang === 'en' ? 'kg' : 'كغ'}` : '—';
    };
    refreshPrTotal();

    const prTiles = prSpecs.map((spec) => {
      const valNum = Number(prs[spec.key]) || 0;
      const goalKg = computeNextMilestone(valNum);
      const pct = valNum > 0 ? Math.min(100, Math.round((valNum / goalKg) * 100)) : 0;
      const barFill = el('div', { className: 'quest-pr-bar-fill', style: `width:${pct}%;` });
      const goalSub = el('span', { className: 'quest-pr-goal', text: valNum > 0 ? t(lang, 'today.prNextGoal', { kg: goalKg }) : t(lang, spec.subKey) });
      const input = el('input', {
        type: 'number', id: `pr-${spec.key}-input`, className: 'quest-pr-input',
        min: '0', max: '500', step: '2.5', inputmode: 'decimal', placeholder: '—',
        value: prs[spec.key] || '', 'aria-label': t(lang, spec.titleKey)
      });
      const commitVal = (raw, silent = false) => {
        const saved = store.savePR(spec.key, raw);
        input.value = saved;
        const n = Number(saved) || 0;
        const goal = computeNextMilestone(n);
        barFill.style.width = `${n > 0 ? Math.min(100, Math.round((n / goal) * 100)) : 0}%`;
        goalSub.textContent = n > 0 ? t(lang, 'today.prNextGoal', { kg: goal }) : t(lang, spec.subKey);
        refreshPrTotal();
        if (saved && !silent) showToast(t(lang, 'today.prSaved'));
      };
      input.addEventListener('change', () => commitVal(input.value, false));
      // drag vertically on the number to change it
      let dragY = null; let dragStart = 0;
      input.addEventListener('pointerdown', (ev) => { dragY = ev.clientY; dragStart = Number(input.value) || 0; });
      input.addEventListener('pointermove', (ev) => {
        if (dragY === null || ev.pointerType === 'touch' && Math.abs(ev.clientY - dragY) < 6) return;
        const delta = Math.round((dragY - ev.clientY) / 8) * 2.5;
        if (delta !== 0) input.value = Math.max(0, dragStart + delta);
      });
      input.addEventListener('pointerup', () => { if (dragY !== null && Number(input.value) !== dragStart) commitVal(input.value, true); dragY = null; });

      return el('div', { className: 'quest-pr-tile' }, [
        el('span', { className: 'quest-pr-name', text: t(lang, spec.titleKey) }),
        el('div', { className: 'quest-pr-stepper' }, [
          el('button', { type: 'button', className: 'quest-pr-step', 'aria-label': `-2.5`, text: '−', onClick: () => commitVal(Math.max(0, (Number(input.value) || 0) - 2.5), true) }),
          input,
          el('button', { type: 'button', className: 'quest-pr-step is-plus', 'aria-label': `+2.5`, text: '+', onClick: () => commitVal((Number(input.value) || 0) + 2.5, true) })
        ]),
        el('span', { className: 'quest-pr-unit', text: lang === 'en' ? 'kg' : 'كغ' }),
        el('div', { className: 'quest-pr-bar' }, barFill),
        goalSub
      ]);
    });

    // ── Rest timer ring ──────────────────────────────────────────────
    const snap = quickTimer.getSnapshot();
    const timerActive = snap.status === 'running' || snap.status === 'paused';
    timerClockEl = el('span', { id: 'home-quick-timer-clock', className: 'quest-timer-clock tabular-nums', text: timerActive ? formatDurationClock(snap.remainingSec) : '00:00' });
    const svgNs = 'http://www.w3.org/2000/svg';
    const ringSvg = document.createElementNS(svgNs, 'svg');
    ringSvg.setAttribute('viewBox', '0 0 84 84');
    ringSvg.setAttribute('class', 'quest-timer-ring');
    const track = document.createElementNS(svgNs, 'circle');
    track.setAttribute('cx', '42'); track.setAttribute('cy', '42'); track.setAttribute('r', '34');
    track.setAttribute('class', 'quest-timer-track');
    timerRingEl = document.createElementNS(svgNs, 'circle');
    timerRingEl.setAttribute('cx', '42'); timerRingEl.setAttribute('cy', '42'); timerRingEl.setAttribute('r', '34');
    timerRingEl.setAttribute('class', 'quest-timer-fill');
    timerRingEl.style.strokeDasharray = String(RING_C);
    timerRingEl.style.strokeDashoffset = String(RING_C * (1 - (timerActive ? snap.progress : 0)));
    ringSvg.append(track, timerRingEl);
    timerSkipBtn = el('button', {
      type: 'button', className: 'btn btn-ghost btn-sm', hidden: !timerActive,
      text: t(lang, 'workout.restSkip'), onClick: () => quickTimer.skip()
    });
    const timerPanel = el('article', { className: 'quest-panel quest-timer-panel', id: 'volume-timer-widget' }, [
      el('h2', { className: 'quest-panel-title', text: t(lang, 'today.quickTimerTitle') }),
      el('div', { className: 'quest-timer-stage' }, [ringSvg, timerClockEl]),
      el('div', { className: 'quest-timer-presets' }, [
        ...[60, 90, 120].map((sec) => el('button', {
          type: 'button', className: 'quest-preset tabular-nums', text: `${sec}s`,
          onClick: () => quickTimer.start(sec)
        })),
        timerSkipBtn
      ])
    ]);

    wrap.appendChild(el('div', { className: 'quest-bento-2' }, [
      el('article', { className: 'quest-panel quest-pr-panel' }, [
        el('div', { className: 'quest-panel-head' }, [
          el('h2', { className: 'quest-panel-title', text: t(lang, 'today.prTitle') }),
          el('span', { className: 'quest-panel-sub', text: t(lang, 'today.prSub') })
        ]),
        el('div', { className: 'quest-pr-grid' }, prTiles),
        el('div', { className: 'quest-pr-totalbar' }, [el('span', { text: t(lang, 'today.prTotal') }), totalEl])
      ]),
      timerPanel
    ]));

    // ── Calendar + history (kept, restyled by quest.css) ─────────────
    const year = now.getFullYear(); const month = now.getMonth();
    const firstDow = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayDateKey = toDateKey(now);
    const calCells = [];
    for (let b = 0; b < firstDow; b += 1) calCells.push(el('span', { className: 'cal-cell is-blank', 'aria-hidden': 'true' }));
    for (let dayNum = 1; dayNum <= daysInMonth; dayNum += 1) {
      const cellDate = new Date(year, month, dayNum);
      const dk = toDateKey(cellDate);
      const dowDayId = DAYS[cellDate.getDay()].id;
      let cls = 'cal-cell';
      if (completedDateMap[dk]) cls += ' is-completed';
      else if ((stats.perDay[dowDayId]?.count || 0) > 0) cls += ' is-planned';
      if (dk === todayDateKey) cls += ' is-today';
      calCells.push(el('span', { className: cls, title: dk, text: String(dayNum) }));
    }
    const recentList = recentHistory.length
      ? el('div', { className: 'history-list' }, recentHistory.map((item) =>
          el('div', { className: 'history-row' }, [
            el('div', {}, [
              el('div', { className: 'history-row-title', text: lang === 'en' ? item.splitLabelEn : item.splitLabelAr }),
              el('div', { className: 'history-row-meta tabular-nums', text: `${item.dateKey} · ${formatDurationClock(item.durationSec)}` })
            ]),
            el('span', { className: 'tag tag-success tabular-nums', text: item.totalVolumeKg > 0 ? formatVolume(item.totalVolumeKg, lang) : `${item.completedSets}/${item.totalSets}` })
          ])))
      : el('p', { className: 'card-subtitle', style: 'margin-top:12px;', text: t(lang, 'today.noHistory') });

    wrap.appendChild(el('article', { className: 'quest-panel quest-calendar' }, [
      el('div', { className: 'quest-panel-head' }, [
        el('h2', { className: 'quest-panel-title', text: t(lang, 'today.calendarTitle') }),
        el('span', { className: 'tag', text: getMonthLabel(month, year, lang) })
      ]),
      el('div', { className: 'calendar-weekdays' }, DAYS.map((d) => el('span', { className: 'calendar-weekday', text: lang === 'en' ? d.shortEn.slice(0, 2) : d.letterAr }))),
      el('div', { className: 'calendar-grid', id: 'monthly-activity-calendar' }, calCells),
      recentList
    ]));

    // ── Starter plans ────────────────────────────────────────────────
    wrap.appendChild(el('section', { className: 'quest-templates' }, [
      el('div', { className: 'quest-panel-head' }, [
        el('h2', { className: 'quest-panel-title', text: t(lang, 'today.quickPlansTitle') }),
        el('button', { type: 'button', className: 'btn btn-ghost btn-sm', onClick: () => navigate('planner', { plannerTab: 'templates' }) },
          [el('span', { text: t(lang, 'today.viewAllPlans') })])
      ]),
      el('div', { className: 'quick-templates-row' }, STARTER_TEMPLATES.map((tpl) =>
        el('button', { type: 'button', className: 'quick-tpl-card', onClick: () => applyTemplateQuick(tpl.id) }, [
          el('div', { style: 'display:flex;flex-direction:column;gap:6px;' }, [
            el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;' }, [
              el('span', { className: tpl.mode === 'home' ? 'tag tag-success' : 'tag tag-accent', text: t(lang, tpl.mode === 'home' ? 'planner.modeHomeBadge' : 'planner.modeGymBadge') }),
              el('span', { className: 'tag tabular-nums', text: t(lang, 'planner.daysPerWeek', { count: tpl.daysPerWeek }) })
            ]),
            el('span', { className: 'quick-tpl-title', text: lang === 'en' ? tpl.titleEn : tpl.titleAr }),
            el('span', { className: 'quick-tpl-meta', text: lang === 'en' ? tpl.levelEn : tpl.levelAr })
          ]),
          el('span', { className: 'btn btn-secondary btn-sm btn-block', text: t(lang, 'planner.applyPlan') })
        ])))
    ]));

    // credits for bundled body polygons (MIT)
    wrap.appendChild(el('p', { className: 'quest-credits', text: 'Body map: react-body-highlighter (MIT)' }));

    container.appendChild(wrap);
  }

  function splitTitle(split, lang) {
    if (!split) return ['', ''];
    const parts = split.split('+').map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const a = parts[0].replace(/^(ال)/, '');
      const b = (lang === 'ar' ? 'و' : '+ ') + parts[1].replace(/^(ال)/, '');
      return [a, b];
    }
    return [parts[0], ''];
  }

  return { render };
}
