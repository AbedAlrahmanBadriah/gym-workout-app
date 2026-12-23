// Today Hub View — Mobbin-Inspired Kinetic Studio
// Features: 7-Day Interactive Date Ribbon, High-Contrast Kinetic Hero + Concentric Activity Rings,
// Clickable SVG Muscle Body Map, Animated Weekly Volume Bar Chart + Instant Quick Rest Timer,
// Tactile Big-3 PR Strength Cards (+/- 2.5kg), Real Monthly Heatmap, and 1-Tap Starter Plans.

import {
  DAYS,
  t,
  getDayLabel,
  getMonthLabel,
  formatExerciseCount,
  formatSetCount,
  formatTodayDate,
  getGreeting,
  formatDurationClock,
  formatVolume
} from '../i18n.js';
import { MUSCLE_GROUPS } from '../data/exercises.js';
import { STARTER_TEMPLATES } from '../data/templates.js';
import { getTodayDayId, toDateKey } from '../store.js';
import { el, clearNode, svgIcon } from '../icons.js';
import { buildInteractiveBodyMap } from '../bodymap.js';
import { RestTimer } from '../timer.js';
import { tweenNumberText } from '../confetti.js';

const OUTER_R = 40;
const INNER_R = 29;
const OUTER_C = 2 * Math.PI * OUTER_R;
const INNER_C = 2 * Math.PI * INNER_R;

function computeNextMilestone(kg) {
  const n = Number(kg) || 0;
  if (n <= 0) return 60;
  return Math.ceil((n + 1) / 20) * 20;
}

export function createTodayView({ container, store, navigate, startWorkout, applyTemplateQuick, showToast }) {
  let selectedDayId = getTodayDayId();
  let quickClockEl = null;
  let quickSkipBtn = null;

  const quickTimer = new RestTimer({
    isSoundEnabled: () => store.getPrefs().soundEnabled,
    onTick: (snap) => {
      if (quickClockEl) {
        const running = snap.status === 'running' || snap.status === 'paused';
        quickClockEl.textContent = running ? formatDurationClock(snap.remainingSec) : '00:00';
        quickClockEl.classList.toggle('is-active', running);
      }
      if (quickSkipBtn) {
        quickSkipBtn.hidden = snap.status === 'idle' || snap.status === 'done';
      }
    },
    onComplete: () => {
      const { lang } = store.getPrefs();
      showToast(t(lang, 'workout.restDone'));
    }
  });

  function buildActivityRings({ outerRatio, innerRatio, centerValue, centerSub }) {
    const svgNs = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNs, 'svg');
    svg.setAttribute('viewBox', '0 0 96 96');
    svg.setAttribute('class', 'hero-ring-svg');
    svg.setAttribute('aria-hidden', 'true');

    const outerTrack = document.createElementNS(svgNs, 'circle');
    outerTrack.setAttribute('cx', '48');
    outerTrack.setAttribute('cy', '48');
    outerTrack.setAttribute('r', String(OUTER_R));
    outerTrack.setAttribute('class', 'ring-track');

    const outerFill = document.createElementNS(svgNs, 'circle');
    outerFill.setAttribute('cx', '48');
    outerFill.setAttribute('cy', '48');
    outerFill.setAttribute('r', String(OUTER_R));
    outerFill.setAttribute('class', 'ring-fill-primary');
    outerFill.style.strokeDasharray = String(OUTER_C);
    outerFill.style.strokeDashoffset = String(OUTER_C);

    const innerTrack = document.createElementNS(svgNs, 'circle');
    innerTrack.setAttribute('cx', '48');
    innerTrack.setAttribute('cy', '48');
    innerTrack.setAttribute('r', String(INNER_R));
    innerTrack.setAttribute('class', 'ring-track');

    const innerFill = document.createElementNS(svgNs, 'circle');
    innerFill.setAttribute('cx', '48');
    innerFill.setAttribute('cy', '48');
    innerFill.setAttribute('r', String(INNER_R));
    innerFill.setAttribute('class', 'ring-fill-success');
    innerFill.style.strokeDasharray = String(INNER_C);
    innerFill.style.strokeDashoffset = String(INNER_C);

    svg.appendChild(outerTrack);
    svg.appendChild(outerFill);
    svg.appendChild(innerTrack);
    svg.appendChild(innerFill);

    // Animate rings smoothly from 0 -> target on next frame
    requestAnimationFrame(() => {
      outerFill.style.strokeDashoffset = String(OUTER_C * (1 - Math.max(0.04, Math.min(1, outerRatio))));
      innerFill.style.strokeDashoffset = String(INNER_C * (1 - Math.max(0, Math.min(1, innerRatio))));
    });

    return el('div', { className: 'hero-ring-box' }, [
      svg,
      el('div', { className: 'hero-ring-center' }, [
        el('span', { className: 'hero-ring-num', text: centerValue }),
        el('span', { className: 'hero-ring-sub', text: centerSub })
      ])
    ]);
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
    const prs = store.getPRs();

    const wrap = el('div', { className: 'container animate-in' });

    // 1. Greeting Header + Animated Streak Flame Pill
    wrap.appendChild(el('div', { className: 'view-header' }, [
      el('div', { className: 'view-header-copy' }, [
        el('span', { className: 'eyebrow', text: formatTodayDate(now, lang) }),
        el('h1', { className: 'page-heading', text: getGreeting(lang, now.getHours()) })
      ]),
      el('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;' }, [
        el('span', { className: streak > 0 ? 'tag tag-warm tabular-nums' : 'tag tabular-nums' }, [
          el('span', { className: streak > 0 ? 'flame-pulse' : '' }, svgIcon('flame', 15)),
          el('span', { text: `${streak} ${t(lang, 'today.metricStreak')}` })
        ]),
        el('span', { className: 'tag tag-success tabular-nums' }, [
          svgIcon('check', 14),
          el('span', { text: `${completedThisWeek} ${t(lang, 'today.metricCompletedWeek')}` })
        ])
      ])
    ]));

    // 1b. Subtle XP / level line, derived from real completed history
    const allHistory = store.getHistory(200);
    const totalCompletedSets = allHistory.reduce((sum, h) => sum + (h.completedSets || 0), 0);
    const xp = totalCompletedSets * 10 + allHistory.length * 50;
    const level = Math.floor(Math.sqrt(xp / 200)) + 1;
    const levelFloorXp = Math.pow(level - 1, 2) * 200;
    const levelCeilXp = Math.pow(level, 2) * 200;
    const xpPct = Math.max(0, Math.min(100, Math.round(((xp - levelFloorXp) / Math.max(1, levelCeilXp - levelFloorXp)) * 100)));
    wrap.appendChild(el('div', { className: 'xp-line', id: 'today-xp-line' }, [
      el('span', { className: 'xp-level tabular-nums', text: `${t(lang, 'today.level')} ${level}` }),
      el('span', { className: 'xp-track' }, el('span', { className: 'xp-fill', style: `width:${xpPct}%;` })),
      el('span', { className: 'xp-value tabular-nums', text: `${xp} XP` })
    ]));

    // 2. Interactive 7-Day Date Ribbon (Sun..Sat)
    const weekStart = new Date(now);
    weekStart.setHours(12, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());

    const dateRibbon = el('div', { className: 'date-ribbon', id: 'today-date-ribbon', role: 'tablist' }, DAYS.map((day, idx) => {
      const dObj = new Date(weekStart);
      dObj.setDate(weekStart.getDate() + idx);
      const dk = toDateKey(dObj);
      const isCompleted = Boolean(completedDateMap[dk]);
      const isPlanned = (stats.perDay[day.id]?.count || 0) > 0;
      const isToday = day.id === todayId;
      const isSelected = day.id === selectedDayId;

      let cls = 'date-pill';
      if (isCompleted) cls += ' is-completed';
      else if (isPlanned) cls += ' is-planned';
      if (isToday) cls += ' is-today';
      if (isSelected) cls += ' is-selected';

      return el('button', {
        type: 'button',
        className: cls,
        role: 'tab',
        'aria-selected': isSelected ? 'true' : 'false',
        dataset: { dayId: day.id },
        onClick: () => {
          selectedDayId = day.id;
          render();
        }
      }, [
        el('span', { className: 'date-pill-dow', text: lang === 'en' ? day.shortEn : day.shortAr }),
        el('span', { className: 'date-pill-num', text: String(dObj.getDate()) }),
        el('span', { className: 'date-pill-dot', 'aria-hidden': 'true' })
      ]);
    }));

    wrap.appendChild(dateRibbon);

    // Next scheduled workout fallback when selected day is rest
    let nextScheduled = null;
    const todayIndex = DAYS.findIndex((d) => d.id === todayId);
    for (let offset = 1; offset <= 7; offset += 1) {
      const candidate = DAYS[(todayIndex + offset) % 7];
      if ((stats.perDay[candidate.id]?.count || 0) > 0) {
        nextScheduled = {
          dayId: candidate.id,
          count: stats.perDay[candidate.id].count,
          split: store.getDaySplitLabel(candidate.id, lang)
        };
        break;
      }
    }

    // 3. High-Contrast Kinetic Hero Stage + Concentric Activity Rings
    const goalTarget = Math.max(1, stats.activeDays || 3);
    const outerRatio = Math.min(1, completedThisWeek / goalTarget);
    const activeDoneRatio = activeSession
      ? activeSession.exercises.reduce((s, e) => s + e.sets.filter((x) => x.completed).length, 0) /
        Math.max(1, activeSession.exercises.reduce((s, e) => s + e.sets.length, 0))
      : (completedDateMap[toDateKey(now)] ? 1 : (stats.activeDays > 0 ? 0.18 : 0));

    const activityRings = buildActivityRings({
      outerRatio,
      innerRatio: activeDoneRatio,
      centerValue: `${completedThisWeek}/${stats.activeDays || 3}`,
      centerSub: t(lang, 'today.ringGoalSub')
    });

    const heroCard = el('article', { className: 'kinetic-hero stagger-item', id: 'today-hero-card' });
    const isViewingToday = selectedDayId === todayId;
    const selectedDayLabel = getDayLabel(selectedDayId, lang);

    if (activeSession) {
      const totalSets = activeSession.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
      const doneSets = activeSession.exercises.reduce((sum, ex) => sum + ex.sets.filter((s) => s.completed).length, 0);
      const splitTitle = lang === 'en' ? activeSession.splitLabelEn : activeSession.splitLabelAr;

      heroCard.appendChild(el('div', { className: 'kinetic-hero-main' }, [
        el('div', { className: 'kinetic-hero-copy' }, [
          el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;' }, [
            el('span', { className: 'tag tag-success' }, [
              el('span', { className: 'live-dot' }),
              el('span', { text: t(lang, 'today.inProgress') })
            ]),
            el('span', { className: 'tag tag-hero tabular-nums', text: t(lang, 'workout.setsProgress', { done: doneSets, total: totalSets }) })
          ]),
          el('h2', { className: 'kinetic-hero-title', text: splitTitle }),
          el('div', { className: 'kinetic-preview-chips' },
            activeSession.exercises.slice(0, 4).map((ex) =>
              el('span', { className: 'hero-ex-chip' }, [
                el('span', { className: 'font-en', text: ex.name }),
                el('span', { className: 'chip-rx', text: `${ex.sets.filter((s) => s.completed).length}/${ex.sets.length}` })
              ])
            )
          )
        ]),
        activityRings
      ]));

      heroCard.appendChild(el('div', { className: 'kinetic-hero-actions' }, [
        el('button', {
          type: 'button',
          id: 'hero-resume-workout-btn',
          className: 'btn btn-success btn-lg',
          onClick: () => navigate('workout')
        }, [svgIcon('play', 18), el('span', { text: t(lang, 'today.resumeWorkout') })])
      ]));
    } else if (selectedEntries.length > 0) {
      const daySets = stats.perDay[selectedDayId]?.sets || 0;
      const estMinutes = Math.max(15, Math.round(daySets * 2.8));
      const splitTitle = store.getDaySplitLabel(selectedDayId, lang) || selectedDayLabel;

      const chips = selectedEntries.slice(0, 4).map((entry) =>
        el('span', { className: 'hero-ex-chip' }, [
          el('span', { className: 'font-en', text: entry.name }),
          el('span', { className: 'chip-rx', dir: 'ltr', text: `${entry.sets}×${entry.reps}` })
        ])
      );
      if (selectedEntries.length > 4) {
        chips.push(el('span', {
          className: 'hero-ex-chip is-more',
          text: t(lang, 'today.moreExercises', { count: selectedEntries.length - 4 })
        }));
      }

      heroCard.appendChild(el('div', { className: 'kinetic-hero-main' }, [
        el('div', { className: 'kinetic-hero-copy' }, [
          el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;' }, [
            el('span', {
              className: 'tag tag-accent',
              text: isViewingToday ? t(lang, 'today.eyebrow') : t(lang, 'today.selectedDayEyebrow', { day: selectedDayLabel })
            }),
            el('span', { className: 'tag tag-hero', text: formatExerciseCount(selectedEntries.length, lang) }),
            el('span', { className: 'tag tag-hero', text: formatSetCount(daySets, lang) }),
            el('span', { className: 'tag tag-hero tabular-nums', text: t(lang, 'today.estimatedMin', { min: estMinutes }) })
          ]),
          el('h2', { className: 'kinetic-hero-title', text: splitTitle }),
          el('div', { className: 'kinetic-preview-chips' }, chips)
        ]),
        activityRings
      ]));

      heroCard.appendChild(el('div', { className: 'kinetic-hero-actions' }, [
        el('button', {
          type: 'button',
          id: 'hero-start-workout-btn',
          className: 'btn btn-primary btn-lg',
          onClick: () => startWorkout(selectedDayId)
        }, [
          svgIcon('play', 18),
          el('span', {
            text: isViewingToday
              ? (lang === 'en' ? `Start ${splitTitle}` : `ابدأ تمرين ${splitTitle}`)
              : t(lang, 'today.startSelectedDay', { day: selectedDayLabel })
          })
        ]),
        el('button', {
          type: 'button',
          className: 'btn btn-hero-ghost',
          onClick: () => navigate('planner', { plannerTab: 'day', dayId: selectedDayId })
        }, [svgIcon('calendar', 17), el('span', { text: t(lang, 'today.editDay') })])
      ]));
    } else {
      const isEmptyWeek = stats.totalExercises === 0;
      const desc = isEmptyWeek
        ? t(lang, 'today.restDescEmpty')
        : t(lang, 'today.restDescNext', {
            day: getDayLabel(nextScheduled.dayId, lang),
            split: nextScheduled.split || formatExerciseCount(nextScheduled.count, lang)
          });

      heroCard.appendChild(el('div', { className: 'kinetic-hero-main' }, [
        el('div', { className: 'kinetic-hero-copy' }, [
          el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;' }, [
            el('span', { className: 'tag tag-hero', text: selectedDayLabel })
          ]),
          el('h2', { className: 'kinetic-hero-title', text: t(lang, 'today.restTitle') }),
          el('p', { className: 'kinetic-hero-desc', text: desc })
        ]),
        activityRings
      ]));

      const actions = [];
      if (nextScheduled) {
        actions.push(el('button', {
          type: 'button',
          id: 'hero-start-next-btn',
          className: 'btn btn-primary btn-lg',
          onClick: () => startWorkout(nextScheduled.dayId)
        }, [svgIcon('play', 18), el('span', { text: t(lang, 'today.startNextDay', { day: getDayLabel(nextScheduled.dayId, lang) }) })]));
      } else {
        actions.push(el('button', {
          type: 'button',
          id: 'hero-starter-plans-btn',
          className: 'btn btn-primary btn-lg',
          onClick: () => navigate('planner', { plannerTab: 'templates' })
        }, [svgIcon('sparkles', 18), el('span', { text: t(lang, 'today.pickStarterPlan') })]));
      }
      actions.push(el('button', {
        type: 'button',
        className: 'btn btn-hero-ghost',
        onClick: () => navigate('exercises')
      }, [svgIcon('dumbbell', 17), el('span', { text: t(lang, 'today.browseExercises') })]));

      heroCard.appendChild(el('div', { className: 'kinetic-hero-actions' }, actions));
    }

    // 4. Interactive SVG Muscle Body Map Widget
    const focusGroups = new Set(selectedEntries.map((e) => e.groupId).filter(Boolean));
    const weekGroups = new Set();
    const allWeek = store.getWeek();
    for (const d of DAYS) {
      for (const item of allWeek[d.id] || []) {
        if (item.groupId) weekGroups.add(item.groupId);
      }
    }

    const groupLabels = Object.fromEntries(
      MUSCLE_GROUPS.map((g) => [g.id, lang === 'en' ? g.labelEn : g.labelAr])
    );

    const openMuscle = (groupId) => navigate('exercises', { groupId });

    // Muscle recovery states from real history: today's plan = ready,
    // trained <48h ago = recovering, >5 days / never = rested.
    const lastTrainedAt = {};
    for (const session of allHistory) {
      for (const ex of session.exercises || []) {
        if (!ex.groupId) continue;
        const didWork = (ex.sets || []).some((s) => s.completed);
        if (!didWork) continue;
        if (!lastTrainedAt[ex.groupId] || session.completedAt > lastTrainedAt[ex.groupId]) {
          lastTrainedAt[ex.groupId] = session.completedAt;
        }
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
    const stateLabels = {
      ready: t(lang, 'today.bodyLegendDay'),
      recovering: t(lang, 'today.muscleRecovering'),
      rested: t(lang, 'today.muscleRested'),
      week: t(lang, 'today.bodyLegendWeek')
    };

    const bodySvg = buildInteractiveBodyMap({
      states: muscleStates,
      labels: groupLabels,
      stateLabels,
      frontLabel: t(lang, 'today.bodyFront'),
      backLabel: t(lang, 'today.bodyBack'),
      onSelectGroup: openMuscle
    });

    const bodyChips = MUSCLE_GROUPS.map((g) => {
      const state = muscleStates[g.id];
      const isFocus = state === 'ready';
      const isWeek = state === 'week';
      return el('button', {
        type: 'button',
        className: 'bodymap-chip',
        dataset: { muscleJump: g.id },
        onClick: () => openMuscle(g.id)
      }, [
        el('span', { className: 'bodymap-chip-left' }, [
          el('span', { className: `zone-dot is-${state}` }),
          el('span', { text: groupLabels[g.id] }),
          el('span', { className: 'bodymap-chip-state', text: stateLabels[state] })
        ]),
        el('span', { style: 'color:var(--ink-muted);font-size:0.78rem;', text: lang === 'ar' ? '‹' : '›' })
      ]);
    });

    const bodyMapCard = el('article', {
      className: 'card bodymap-widget stagger-item',
      id: 'muscle-bodymap-widget',
      style: 'animation-delay:70ms;'
    }, [
      el('div', { className: 'card-head', style: 'margin-bottom:0;' }, [
        el('div', {}, [
          el('h2', { className: 'section-title', text: t(lang, 'today.bodyMapTitle') }),
          el('p', { className: 'card-subtitle', text: t(lang, 'today.bodyMapSub') })
        ])
      ]),
      el('div', { className: 'bodymap-layout' }, [
        el('div', { className: 'bodymap-stage' }, bodySvg),
        el('div', { className: 'bodymap-pills' }, bodyChips)
      ]),
      el('div', { className: 'calendar-legend', style: 'margin-top:0;padding-top:10px;' }, [
        el('span', { className: 'legend-item' }, [el('span', { className: 'zone-dot is-ready' }), el('span', { text: t(lang, 'today.bodyLegendDay') })]),
        el('span', { className: 'legend-item' }, [el('span', { className: 'zone-dot is-recovering' }), el('span', { text: t(lang, 'today.muscleRecovering') })]),
        el('span', { className: 'legend-item' }, [el('span', { className: 'zone-dot is-rested' }), el('span', { text: t(lang, 'today.muscleRested') })])
      ])
    ]);

    wrap.appendChild(el('div', { className: 'today-hero-grid' }, [heroCard, bodyMapCard]));

    // 5. Widget Row: Weekly Volume Sparkline + Quick Timer | Tactile Big-3 PR Cards
    const maxSets = Math.max(12, ...DAYS.map((d) => stats.perDay[d.id]?.sets || 0));
    const sparkCols = DAYS.map((day, idx) => {
      const dObj = new Date(weekStart);
      dObj.setDate(weekStart.getDate() + idx);
      const isDone = Boolean(completedDateMap[toDateKey(dObj)]);
      const setsCount = stats.perDay[day.id]?.sets || 0;
      const pct = setsCount > 0 ? Math.max(18, Math.round((setsCount / maxSets) * 100)) : 8;

      const fill = el('div', {
        className: `spark-bar-fill${setsCount === 0 ? ' is-zero' : (isDone ? ' is-done' : '')}`,
        style: `height:${pct}%;animation-delay:${idx * 55}ms;`
      });

      return el('button', {
        type: 'button',
        className: day.id === selectedDayId ? 'spark-col is-selected' : 'spark-col',
        onClick: () => {
          selectedDayId = day.id;
          render();
        }
      }, [
        el('span', { className: 'spark-val', text: setsCount > 0 ? String(setsCount) : '' }),
        el('div', { className: 'spark-bar-wrap' }, fill),
        el('span', { className: 'spark-lbl', text: lang === 'en' ? day.shortEn.slice(0, 2) : day.letterAr })
      ]);
    });

    const repsCountBadge = el('span', { className: 'tag tag-accent tabular-nums' });
    tweenNumberText(repsCountBadge, stats.totalReps, {
      format: (v) => `${Math.round(v)} ${t(lang, 'today.metricWeeklyReps')}`
    });

    const snap = quickTimer.getSnapshot();
    const isTimerActive = snap.status === 'running' || snap.status === 'paused';
    quickClockEl = el('span', {
      id: 'home-quick-timer-clock',
      className: isTimerActive ? 'quick-timer-clock is-active' : 'quick-timer-clock',
      text: isTimerActive ? formatDurationClock(snap.remainingSec) : '00:00'
    });
    quickSkipBtn = el('button', {
      type: 'button',
      className: 'btn btn-ghost btn-sm',
      hidden: !isTimerActive,
      text: t(lang, 'workout.restSkip'),
      onClick: () => quickTimer.skip()
    });

    const volumeCard = el('article', {
      className: 'card stagger-item',
      id: 'volume-timer-widget',
      style: 'animation-delay:120ms;display:flex;flex-direction:column;justify-content:space-between;'
    }, [
      el('div', {}, [
        el('div', { className: 'card-head' }, [
          el('div', {}, [
            el('h2', { className: 'section-title', text: t(lang, 'today.volumeTitle') }),
            el('p', { className: 'card-subtitle', text: t(lang, 'today.volumeSub') })
          ]),
          repsCountBadge
        ]),
        el('div', { className: 'spark-bars', id: 'weekly-volume-bars' }, sparkCols)
      ]),
      el('div', { className: 'quick-timer-widget' }, [
        el('div', { className: 'quick-timer-row' }, [
          el('div', { className: 'quick-timer-readout' }, [
            el('span', { className: 'tag tag-sky' }, [svgIcon('timer', 14), el('span', { text: t(lang, 'today.quickTimerTitle') })]),
            quickClockEl
          ]),
          el('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
            ...[60, 90, 120].map((sec) =>
              el('button', {
                type: 'button',
                className: 'filter-chip tabular-nums',
                text: `${sec}s`,
                onClick: () => quickTimer.start(sec)
              })
            ),
            quickSkipBtn
          ])
        ])
      ])
    ]);

    // Tactile Big-3 PR Widget (+/- 2.5 kg steppers + Milestone progress bar)
    const prSpecs = [
      { key: 'bench', titleKey: 'today.prBench', subKey: 'today.prBenchSub' },
      { key: 'deadlift', titleKey: 'today.prDeadlift', subKey: 'today.prDeadliftSub' },
      { key: 'squat', titleKey: 'today.prSquat', subKey: 'today.prSquatSub' }
    ];

    const totalEl = el('span', { className: 'pr-total-val tabular-nums', id: 'pr-total-value' });
    function refreshPrTotal() {
      const current = store.getPRs();
      const sum = Math.round(((Number(current.bench) || 0) + (Number(current.deadlift) || 0) + (Number(current.squat) || 0)) * 10) / 10;
      totalEl.textContent = sum > 0 ? `${sum} ${lang === 'en' ? 'kg' : 'كغ'}` : '—';
    }
    refreshPrTotal();

    const prRows = prSpecs.map((spec) => {
      const valNum = Number(prs[spec.key]) || 0;
      const goalKg = computeNextMilestone(valNum);
      const pct = valNum > 0 ? Math.min(100, Math.round((valNum / goalKg) * 100)) : 0;

      const barFill = el('div', { className: 'pr-bar-fill', style: `width:${pct}%;` });
      const goalSub = el('span', {
        className: 'pr-sub',
        text: valNum > 0 ? t(lang, 'today.prNextGoal', { kg: goalKg }) : t(lang, spec.subKey)
      });

      const input = el('input', {
        type: 'number',
        id: `pr-${spec.key}-input`,
        className: 'pr-input',
        min: '0',
        max: '500',
        step: '2.5',
        inputmode: 'decimal',
        placeholder: '—',
        value: prs[spec.key] || '',
        'aria-label': t(lang, spec.titleKey)
      });

      const commitVal = (raw, silent = false) => {
        const saved = store.savePR(spec.key, raw);
        input.value = saved;
        const nextNum = Number(saved) || 0;
        const nextGoal = computeNextMilestone(nextNum);
        barFill.style.width = `${nextNum > 0 ? Math.min(100, Math.round((nextNum / nextGoal) * 100)) : 0}%`;
        goalSub.textContent = nextNum > 0 ? t(lang, 'today.prNextGoal', { kg: nextGoal }) : t(lang, spec.subKey);
        refreshPrTotal();
        if (saved) {
          input.classList.remove('just-saved');
          void input.offsetWidth;
          input.classList.add('just-saved');
          if (!silent) showToast(t(lang, 'today.prSaved'));
        }
      };

      input.addEventListener('change', () => commitVal(input.value, false));

      return el('div', { className: 'pr-tile' }, [
        el('div', { className: 'pr-tile-top' }, [
          el('div', { className: 'pr-label-group' }, [
            el('span', { className: 'pr-name', text: t(lang, spec.titleKey) }),
            goalSub
          ]),
          el('div', { className: 'pr-stepper' }, [
            el('button', {
              type: 'button',
              className: 'pr-step-btn',
              'aria-label': `-2.5 ${t(lang, spec.titleKey)}`,
              text: '−',
              onClick: () => commitVal(Math.max(0, (Number(input.value) || 0) - 2.5), true)
            }),
            input,
            el('button', {
              type: 'button',
              className: 'pr-step-btn',
              'aria-label': `+2.5 ${t(lang, spec.titleKey)}`,
              text: '+',
              onClick: () => commitVal((Number(input.value) || 0) + 2.5, true)
            }),
            el('span', { className: 'pr-unit', text: lang === 'en' ? 'kg' : 'كغ' })
          ])
        ]),
        el('div', { className: 'pr-bar-track' }, barFill)
      ]);
    });

    const prCard = el('article', {
      className: 'card pr-card stagger-item',
      style: 'animation-delay:170ms;'
    }, [
      el('div', { className: 'card-head', style: 'margin-bottom:0;' }, [
        el('div', {}, [
          el('h2', { className: 'section-title', text: t(lang, 'today.prTitle') }),
          el('p', { className: 'card-subtitle', text: t(lang, 'today.prSub') })
        ]),
        el('span', { className: 'tag tag-warm' }, [svgIcon('trophy', 14), el('span', { text: 'PR' })])
      ]),
      el('div', { className: 'pr-rows' }, prRows),
      el('div', { className: 'pr-total-bar' }, [
        el('span', { text: t(lang, 'today.prTotal') }),
        totalEl
      ])
    ]);

    // Stat tiles: active days, real weekly volume, deadlift PR
    const weekStartMs = (() => { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return d.getTime(); })();
    const weeklyVolumeKg = allHistory
      .filter((h) => h.completedAt >= weekStartMs)
      .reduce((sum, h) => sum + (h.totalVolumeKg || 0), 0);
    const statTiles = el('div', { className: 'stat-tiles stagger-item', id: 'today-stat-tiles', style: 'animation-delay:100ms;' }, [
      el('div', { className: 'stat-tile' }, [
        el('span', { className: 'stat-tile-value is-accent tabular-nums', text: `${completedThisWeek}/${stats.activeDays || 3}` }),
        el('span', { className: 'stat-tile-label', text: t(lang, 'today.statActiveDays') })
      ]),
      el('div', { className: 'stat-tile' }, [
        el('span', { className: 'stat-tile-value tabular-nums', text: weeklyVolumeKg > 0 ? formatVolume(weeklyVolumeKg, lang) : '—' }),
        el('span', { className: 'stat-tile-label', text: t(lang, 'today.statWeeklyVolume') })
      ]),
      el('div', { className: 'stat-tile' }, [
        el('span', { className: 'stat-tile-value tabular-nums', text: prs.deadlift ? `${prs.deadlift} ${lang === 'en' ? 'kg' : 'كغ'}` : '—' }),
        el('span', { className: 'stat-tile-label', text: t(lang, 'today.statDeadlift') })
      ])
    ]);
    wrap.appendChild(statTiles);

    wrap.appendChild(el('div', { className: 'widgets-grid' }, [volumeCard, prCard]));

    // 6. Monthly Activity Calendar + Quick Starter Plans
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDow = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayDateKey = toDateKey(now);

    const weekdayHeaders = DAYS.map((d) =>
      el('span', { className: 'calendar-weekday', text: lang === 'en' ? d.shortEn.slice(0, 2) : d.letterAr })
    );

    const calCells = [];
    for (let b = 0; b < firstDow; b += 1) {
      calCells.push(el('span', { className: 'cal-cell is-blank', 'aria-hidden': 'true' }));
    }
    for (let dayNum = 1; dayNum <= daysInMonth; dayNum += 1) {
      const cellDate = new Date(year, month, dayNum);
      const dk = toDateKey(cellDate);
      const dowDayId = DAYS[cellDate.getDay()].id;
      const isCompleted = Boolean(completedDateMap[dk]);
      const isPlanned = (stats.perDay[dowDayId]?.count || 0) > 0;
      const isTodayCell = dk === todayDateKey;

      let cls = 'cal-cell';
      if (isCompleted) cls += ' is-completed';
      else if (isPlanned) cls += ' is-planned';
      if (isTodayCell) cls += ' is-today';

      calCells.push(el('span', { className: cls, title: dk, text: String(dayNum) }));
    }

    const recentList = recentHistory.length
      ? el('div', { className: 'history-list' }, recentHistory.map((item) =>
          el('div', { className: 'history-row' }, [
            el('div', {}, [
              el('div', { className: 'history-row-title', text: lang === 'en' ? item.splitLabelEn : item.splitLabelAr }),
              el('div', { className: 'history-row-meta tabular-nums', text: `${item.dateKey} · ${formatDurationClock(item.durationSec)}` })
            ]),
            el('span', {
              className: 'tag tag-success tabular-nums',
              text: item.totalVolumeKg > 0 ? formatVolume(item.totalVolumeKg, lang) : `${item.completedSets}/${item.totalSets}`
            })
          ])
        ))
      : el('p', { className: 'card-subtitle', style: 'margin-top:12px;', text: t(lang, 'today.noHistory') });

    const calendarCard = el('article', {
      className: 'card stagger-item',
      style: 'animation-delay:220ms;margin-top:16px;'
    }, [
      el('div', { className: 'card-head' }, [
        el('div', {}, [
          el('h2', { className: 'section-title', text: t(lang, 'today.calendarTitle') }),
          el('p', { className: 'card-subtitle', text: t(lang, 'today.calendarSub') })
        ]),
        el('span', { className: 'tag', text: getMonthLabel(month, year, lang) })
      ]),
      el('div', { className: 'calendar-weekdays' }, weekdayHeaders),
      el('div', { className: 'calendar-grid', id: 'monthly-activity-calendar' }, calCells),
      el('div', { className: 'calendar-legend' }, [
        el('span', { className: 'legend-item' }, [el('span', { className: 'legend-swatch is-done' }), el('span', { text: t(lang, 'today.legendDone') })]),
        el('span', { className: 'legend-item' }, [el('span', { className: 'legend-swatch is-plan' }), el('span', { text: t(lang, 'today.legendPlanned') })]),
        el('span', { className: 'legend-item' }, [el('span', { className: 'legend-swatch is-today' }), el('span', { text: t(lang, 'today.legendToday') })])
      ]),
      recentList
    ]);

    wrap.appendChild(calendarCard);

    // 7. Quick One-Tap Starter Plans Strip
    const quickPlans = el('section', {
      className: 'today-templates-strip stagger-item',
      style: 'animation-delay:260ms;'
    }, [
      el('div', { className: 'card-head', style: 'margin-bottom:0;' }, [
        el('div', {}, [
          el('h2', { className: 'section-title', text: t(lang, 'today.quickPlansTitle') }),
          el('p', { className: 'card-subtitle', text: t(lang, 'today.quickPlansSub') })
        ]),
        el('button', {
          type: 'button',
          className: 'btn btn-ghost btn-sm',
          onClick: () => navigate('planner', { plannerTab: 'templates' })
        }, [el('span', { text: t(lang, 'today.viewAllPlans') })])
      ]),
      el('div', { className: 'quick-templates-row' }, STARTER_TEMPLATES.map((tpl) =>
        el('button', {
          type: 'button',
          className: 'quick-tpl-card',
          onClick: () => applyTemplateQuick(tpl.id)
        }, [
          el('div', { style: 'display:flex;flex-direction:column;gap:6px;' }, [
            el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;' }, [
              el('span', {
                className: tpl.mode === 'home' ? 'tag tag-success' : 'tag tag-accent',
                text: t(lang, tpl.mode === 'home' ? 'planner.modeHomeBadge' : 'planner.modeGymBadge')
              }),
              el('span', {
                className: 'tag tabular-nums',
                text: t(lang, 'planner.daysPerWeek', { count: tpl.daysPerWeek })
              })
            ]),
            el('span', { className: 'quick-tpl-title', text: lang === 'en' ? tpl.titleEn : tpl.titleAr }),
            el('span', { className: 'quick-tpl-meta', text: lang === 'en' ? tpl.levelEn : tpl.levelAr })
          ]),
          el('span', {
            className: 'btn btn-secondary btn-sm btn-block',
            text: t(lang, 'planner.applyPlan')
          })
        ])
      ))
    ]);

    wrap.appendChild(quickPlans);
    container.appendChild(wrap);
  }

  return { render };
}
