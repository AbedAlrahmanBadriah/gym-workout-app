// Today Hub View — Warm Editorial Daily Overview, Real Completion Calendar & Big-3 PRs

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
import { STARTER_TEMPLATES } from '../data/templates.js';
import { getTodayDayId, toDateKey } from '../store.js';
import { el, clearNode, svgIcon } from '../icons.js';

export function renderTodayView(container, { store, navigate, startWorkout, applyTemplateQuick, showToast }) {
  clearNode(container);

  const { lang } = store.getPrefs();
  const now = new Date();
  const todayId = getTodayDayId(now);
  const stats = store.getWeekStats();
  const todayEntries = store.getDay(todayId);
  const activeSession = store.getActiveSession();
  const completedDateMap = store.getCompletedDateMap();
  const completedThisWeek = store.getCompletedCountThisWeek(now);
  const streak = store.getCurrentStreak(now);
  const recentHistory = store.getHistory(3);
  const prs = store.getPRs();

  const wrap = el('div', { className: 'container animate-in' });

  // Editorial Greeting Header
  wrap.appendChild(el('div', { className: 'view-header' }, [
    el('div', { className: 'view-header-copy' }, [
      el('span', { className: 'eyebrow', text: formatTodayDate(now, lang) }),
      el('h1', { className: 'page-heading', text: getGreeting(lang, now.getHours()) })
    ])
  ]));

  // Find next scheduled day if today is rest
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

  /* -------- 1. Today's Hero Card -------- */
  const heroCard = el('article', { className: 'today-hero', id: 'today-hero-card' });

  if (activeSession) {
    const totalSets = activeSession.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
    const doneSets = activeSession.exercises.reduce((sum, ex) => sum + ex.sets.filter((s) => s.completed).length, 0);
    const splitTitle = lang === 'en' ? activeSession.splitLabelEn : activeSession.splitLabelAr;

    heroCard.appendChild(el('div', { className: 'today-hero-top' }, [
      el('div', { className: 'today-hero-kicker' }, [
        el('span', { className: 'tag tag-success' }, [
          el('span', { className: 'live-dot' }),
          el('span', { text: t(lang, 'today.inProgress') })
        ]),
        el('span', { className: 'tag tabular-nums', text: t(lang, 'workout.setsProgress', { done: doneSets, total: totalSets }) })
      ]),
      el('h2', { className: 'today-hero-title', text: splitTitle }),
      el('div', { className: 'today-preview-list' },
        activeSession.exercises.slice(0, 4).map((ex) =>
          el('span', { className: 'today-preview-chip' }, [
            el('span', { className: 'font-en', text: ex.name }),
            el('span', { className: 'chip-rx', text: `${ex.sets.filter((s) => s.completed).length}/${ex.sets.length}` })
          ])
        )
      )
    ]));

    heroCard.appendChild(el('div', { className: 'today-hero-actions' }, [
      el('button', {
        type: 'button',
        id: 'hero-resume-workout-btn',
        className: 'btn btn-success btn-lg',
        onClick: () => navigate('workout')
      }, [svgIcon('play', 18), el('span', { text: t(lang, 'today.resumeWorkout') })])
    ]));
  } else if (todayEntries.length > 0) {
    const todaySets = stats.perDay[todayId]?.sets || 0;
    const estMinutes = Math.max(15, Math.round(todaySets * 2.8));
    const splitTitle = store.getDaySplitLabel(todayId, lang) || getDayLabel(todayId, lang);

    const chips = todayEntries.slice(0, 4).map((entry) =>
      el('span', { className: 'today-preview-chip' }, [
        el('span', { className: 'font-en', text: entry.name }),
        el('span', { className: 'chip-rx', dir: 'ltr', text: `${entry.sets}×${entry.reps}` })
      ])
    );
    if (todayEntries.length > 4) {
      chips.push(el('span', {
        className: 'today-preview-chip',
        text: t(lang, 'today.moreExercises', { count: todayEntries.length - 4 })
      }));
    }

    heroCard.appendChild(el('div', { className: 'today-hero-top' }, [
      el('div', { className: 'today-hero-kicker' }, [
        el('span', { className: 'tag tag-accent', text: t(lang, 'today.eyebrow') }),
        el('span', { className: 'tag', text: formatExerciseCount(todayEntries.length, lang) }),
        el('span', { className: 'tag', text: formatSetCount(todaySets, lang) }),
        el('span', { className: 'tag tabular-nums', text: t(lang, 'today.estimatedMin', { min: estMinutes }) })
      ]),
      el('h2', { className: 'today-hero-title', text: splitTitle }),
      el('div', { className: 'today-preview-list' }, chips)
    ]));

    heroCard.appendChild(el('div', { className: 'today-hero-actions' }, [
      el('button', {
        type: 'button',
        id: 'hero-start-workout-btn',
        className: 'btn btn-primary btn-lg',
        onClick: () => startWorkout(todayId)
      }, [svgIcon('play', 18), el('span', { text: t(lang, 'today.startWorkout') })]),
      el('button', {
        type: 'button',
        className: 'btn btn-secondary',
        onClick: () => navigate('planner', { plannerTab: 'day', dayId: todayId })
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

    heroCard.appendChild(el('div', { className: 'today-hero-top' }, [
      el('div', { className: 'today-hero-kicker' }, [
        el('span', { className: 'tag', text: getDayLabel(todayId, lang) })
      ]),
      el('h2', { className: 'today-hero-title', text: t(lang, 'today.restTitle') }),
      el('p', { className: 'today-hero-desc', text: desc })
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
      className: 'btn btn-secondary',
      onClick: () => navigate('exercises')
    }, [svgIcon('dumbbell', 17), el('span', { text: t(lang, 'today.browseExercises') })]));

    heroCard.appendChild(el('div', { className: 'today-hero-actions' }, actions));
  }

  /* -------- 2. Weekly Momentum Card -------- */
  const weekStart = new Date(now);
  weekStart.setHours(12, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());

  const miniDays = DAYS.map((day, idx) => {
    const dObj = new Date(weekStart);
    dObj.setDate(weekStart.getDate() + idx);
    const dk = toDateKey(dObj);
    const isCompleted = Boolean(completedDateMap[dk]);
    const isPlanned = (stats.perDay[day.id]?.count || 0) > 0;
    const isToday = day.id === todayId;

    let cls = 'week-mini-day';
    if (isCompleted) cls += ' is-completed';
    else if (isPlanned) cls += ' is-planned';
    if (isToday) cls += ' is-today';

    return el('button', {
      type: 'button',
      className: cls,
      title: getDayLabel(day.id, lang),
      onClick: () => navigate('planner', { plannerTab: 'day', dayId: day.id })
    }, [
      el('span', { text: lang === 'en' ? day.shortEn.slice(0, 2) : day.letterAr }),
      el('span', { className: 'week-mini-dot', 'aria-hidden': 'true' })
    ]);
  });

  const momentumCard = el('article', { className: 'card momentum-card' }, [
    el('div', { className: 'card-head', style: 'margin-bottom:0;' }, [
      el('div', {}, [
        el('h2', { className: 'section-title', text: t(lang, 'today.momentumTitle') }),
        el('p', { className: 'card-subtitle', text: t(lang, 'today.momentumSub') })
      ]),
      streak > 0
        ? el('span', { className: 'tag tag-warm tabular-nums' }, [
            svgIcon('flame', 14),
            el('span', { text: String(streak) })
          ])
        : null
    ]),
    el('div', { className: 'momentum-metrics' }, [
      el('div', { className: 'metric-tile' }, [
        el('span', { className: 'metric-value tabular-nums is-accent' }, [
          String(stats.activeDays),
          el('span', { className: 'metric-denom', text: '/7' })
        ]),
        el('span', { className: 'metric-label', text: t(lang, 'today.metricActiveDays') })
      ]),
      el('div', { className: 'metric-tile' }, [
        el('span', { className: 'metric-value tabular-nums is-success', text: String(completedThisWeek) }),
        el('span', { className: 'metric-label', text: t(lang, 'today.metricCompletedWeek') })
      ]),
      el('div', { className: 'metric-tile' }, [
        el('span', { className: 'metric-value tabular-nums', text: String(streak) }),
        el('span', { className: 'metric-label', text: t(lang, 'today.metricStreak') })
      ]),
      el('div', { className: 'metric-tile' }, [
        el('span', { className: 'metric-value tabular-nums', text: String(stats.totalReps) }),
        el('span', { className: 'metric-label', text: t(lang, 'today.metricWeeklyReps') })
      ])
    ]),
    el('div', { className: 'week-strip-mini' }, miniDays)
  ]);

  wrap.appendChild(el('div', { className: 'today-grid' }, [heroCard, momentumCard]));

  /* -------- 3. Monthly Activity Calendar & Personal Records -------- */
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

  const calendarCard = el('article', { className: 'card' }, [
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

  /* Big-3 Personal Records Card */
  const prSpecs = [
    { key: 'bench', titleKey: 'today.prBench', subKey: 'today.prBenchSub' },
    { key: 'deadlift', titleKey: 'today.prDeadlift', subKey: 'today.prDeadliftSub' },
    { key: 'squat', titleKey: 'today.prSquat', subKey: 'today.prSquatSub' }
  ];

  const totalEl = el('span', { className: 'pr-total-val tabular-nums', id: 'pr-total-value' });
  function refreshPrTotal() {
    const current = store.getPRs();
    const sum = (Number(current.bench) || 0) + (Number(current.deadlift) || 0) + (Number(current.squat) || 0);
    totalEl.textContent = sum > 0 ? formatVolume(sum, lang) : '—';
  }
  refreshPrTotal();

  const prRows = prSpecs.map((spec) => {
    const input = el('input', {
      type: 'number',
      id: `pr-${spec.key}-input`,
      className: 'pr-input',
      min: '0',
      max: '500',
      step: '0.5',
      inputmode: 'decimal',
      placeholder: '—',
      value: prs[spec.key] || '',
      'aria-label': t(lang, spec.titleKey)
    });

    const commit = () => {
      const saved = store.savePR(spec.key, input.value);
      input.value = saved;
      refreshPrTotal();
      if (saved) {
        input.classList.remove('just-saved');
        void input.offsetWidth;
        input.classList.add('just-saved');
        showToast(t(lang, 'today.prSaved'));
      }
    };

    input.addEventListener('change', commit);

    return el('label', { className: 'pr-item', for: `pr-${spec.key}-input` }, [
      el('span', { className: 'pr-label-group' }, [
        el('span', { className: 'pr-name', text: t(lang, spec.titleKey) }),
        el('span', { className: 'pr-sub', text: t(lang, spec.subKey) })
      ]),
      el('span', { className: 'pr-input-wrap' }, [
        input,
        el('span', { className: 'pr-unit', text: lang === 'en' ? 'kg' : 'كغ' })
      ])
    ]);
  });

  const prCard = el('article', { className: 'card pr-card' }, [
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

  wrap.appendChild(el('div', { className: 'today-secondary-grid' }, [calendarCard, prCard]));

  /* -------- 4. One-Tap Starter Plans Strip -------- */
  const quickPlans = el('section', { className: 'today-templates-strip' }, [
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
