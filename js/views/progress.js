// Progress & Analytics View — Weekly Sets Bar Chart, Interactive Muscle Recovery Map,
// Personal Records (PRs), Monthly Activity Heatmap & Recent Completed Sessions

import {
  DAYS, t, getDayLabel, getMonthLabel, formatDurationClock, formatVolume, formatSetCount
} from '../i18n.js';
import { MUSCLE_GROUPS, getExercises } from '../data/exercises.js';
import { getTodayDayId, toDateKey } from '../store.js';
import { el, clearNode, svgIcon, attachSheetSwipeToClose } from '../icons.js';
import { buildInteractiveBodyMap } from '../bodymap.js';
import { hapticTap } from '../pwa.js';

function computeNextMilestone(kg) {
  const n = Number(kg) || 0;
  if (n <= 0) return 60;
  return Math.ceil((n + 1) / 20) * 20;
}

export function createProgressView({ container, store, navigate, openExerciseModal, showToast }) {
  function openMuscleSheet(groupId, ctx) {
    const { lang, muscleStates, stateLabels, groupLabels } = ctx;
    document.querySelector('.muscle-sheet-backdrop')?.remove();
    const exercises = getExercises({ mode: 'gym', groupId });
    const state = muscleStates[groupId] || 'rested';

    const close = () => {
      document.body.classList.remove('modal-open');
      backdrop.remove();
    };

    const panel = el('div', {
      className: 'sheet-panel',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': groupLabels[groupId]
    }, [
      el('div', { className: 'sheet-grab-bar', 'aria-hidden': 'true' }),
      el('div', { className: 'sheet-head' }, [
        el('div', {}, [
          el('h2', { className: 'page-title', style: 'font-size:1.25rem;', text: groupLabels[groupId] }),
          el('span', { className: 'tag tag-azure', style: 'margin-top:6px;', text: stateLabels[state] })
        ]),
        el('button', {
          type: 'button',
          className: 'icon-btn',
          'aria-label': t(lang, 'a11y.close'),
          onClick: close
        }, svgIcon('close', 18))
      ]),
      el('div', { className: 'today-ex-list', style: 'margin-bottom:14px;' }, exercises.slice(0, 8).map((ex) =>
        el('button', {
          type: 'button',
          className: 'glass-subcard compact-ex-row tap-press',
          onClick: () => {
            close();
            openExerciseModal(ex, { focusAdd: false });
          }
        }, [
          el('div', { className: 'ex-row-info' }, [
            el('div', { className: 'ex-row-title', text: lang === 'ar' ? ex.nameAr : ex.name }),
            el('div', { className: 'ex-row-sub font-en', text: ex.name })
          ]),
          svgIcon(lang === 'ar' ? 'chevronLeft' : 'chevronRight', 16)
        ])
      )),
      el('button', {
        type: 'button',
        className: 'btn btn-primary btn-block',
        text: t(lang, 'today.browseExercises'),
        onClick: () => {
          close();
          navigate('exercises', { groupId });
        }
      })
    ]);

    const backdrop = el('div', { className: 'sheet-backdrop muscle-sheet-backdrop' }, panel);
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) close();
    });
    attachSheetSwipeToClose(panel, close);
    document.body.classList.add('modal-open');
    document.body.appendChild(backdrop);
  }

  function render() {
    clearNode(container);
    const { lang } = store.getPrefs();
    const now = new Date();
    const todayId = getTodayDayId(now);
    const stats = store.getWeekStats();
    const prs = store.getPRs();
    const history = store.getHistory(60);
    const completedDateMap = store.getCompletedDateMap();

    const wrap = el('div', { className: 'container progress-stack' });

    /* ── Header ── */
    wrap.appendChild(el('div', { className: 'page-head stagger-item stagger-1' }, [
      el('div', {}, [
        el('h1', { className: 'page-title', text: t(lang, 'progress.title') }),
        el('p', { className: 'page-sub', text: t(lang, 'progress.subtitle') })
      ]),
      el('span', {
        className: 'tag tag-azure tabular-nums',
        text: `${history.length} ${t(lang, 'progress.sessionsLabel')}`
      })
    ]));

    /* ── 1. WEEKLY SETS BAR CHART ── */
    const maxSets = Math.max(12, ...DAYS.map((d) => stats.perDay[d.id]?.sets || 0));
    const chartCard = el('section', { className: 'glass-hero volume-chart-card stagger-item stagger-2' }, [
      el('div', { className: 'week-strip-head', style: 'margin-bottom:4px;' }, [
        el('span', { className: 'week-strip-title', text: t(lang, 'progress.weeklySetsChart') }),
        el('span', {
          className: 'tag tag-azure tabular-nums',
          text: formatSetCount(stats.totalSets, lang)
        })
      ]),
      el('div', { className: 'bar-chart-row' }, DAYS.map((day) => {
        const daySets = stats.perDay[day.id]?.sets || 0;
        const pct = daySets > 0 ? Math.max(12, Math.round((daySets / maxSets) * 100)) : 8;
        const isToday = day.id === todayId;
        return el('div', { className: 'bar-col' }, [
          el('span', { className: 'bar-val tabular-nums', text: daySets > 0 ? String(daySets) : '' }),
          el('div', { className: 'bar-track' }, [
            el('div', {
              className: isToday ? 'bar-fill is-active' : 'bar-fill',
              style: `height:${pct}%`
            })
          ]),
          el('span', {
            className: 'bar-val',
            style: isToday ? 'color:var(--azure-light);font-weight:800;' : '',
            text: lang === 'en' ? day.letterEn : day.letterAr
          })
        ]);
      }))
    ]);
    wrap.appendChild(chartCard);

    /* ── 2. INTERACTIVE MUSCLE RECOVERY BODY MAP ── */
    const focusGroups = new Set(store.getDay(todayId).map((e) => e.groupId));
    const weekGroups = new Set();
    for (const d of DAYS) {
      for (const item of store.getDay(d.id)) weekGroups.add(item.groupId);
    }

    const cutoff48h = now.getTime() - 48 * 3600 * 1000;
    const muscleStates = {};
    for (const h of history) {
      if ((h.completedAt || 0) >= cutoff48h && Array.isArray(h.exercises)) {
        for (const ex of h.exercises) {
          if (ex.groupId && ex.sets?.some((s) => s.completed)) {
            muscleStates[ex.groupId] = 'recovering';
          }
        }
      }
    }
    for (const g of weekGroups) if (!muscleStates[g]) muscleStates[g] = 'week';
    for (const g of focusGroups) muscleStates[g] = 'ready';

    const groupLabels = {};
    for (const g of MUSCLE_GROUPS) {
      groupLabels[g.id] = lang === 'en' ? g.labelEn : g.labelAr;
    }
    const stateLabels = {
      ready: t(lang, 'today.bodyLegendDay'),
      recovering: t(lang, 'today.muscleRecovering'),
      week: t(lang, 'today.bodyLegendWeek'),
      rested: t(lang, 'today.muscleRested')
    };

    const bodyMapWidget = buildInteractiveBodyMap({
      states: muscleStates,
      focusGroups,
      weekGroups,
      labels: groupLabels,
      stateLabels,
      frontLabel: t(lang, 'today.bodyFront'),
      backLabel: t(lang, 'today.bodyBack'),
      onSelectGroup: (groupId) => {
        hapticTap(10);
        openMuscleSheet(groupId, { lang, muscleStates, stateLabels, groupLabels });
      }
    });

    wrap.appendChild(el('section', { className: 'glass-card bodymap-card stagger-item stagger-3' }, [
      el('div', { style: 'margin-bottom:12px;' }, [
        el('h2', { className: 'section-bar-title', text: t(lang, 'today.bodyMapTitle') }),
        el('p', { className: 'page-sub', text: t(lang, 'today.bodyMapSub') })
      ]),
      bodyMapWidget,
      el('div', { className: 'bodymap-legend' }, [
        el('span', {}, [el('span', { className: 'legend-dot', style: 'background:var(--body-ready);' }), t(lang, 'today.bodyLegendDay')]),
        el('span', {}, [el('span', { className: 'legend-dot', style: 'background:var(--body-recovering);' }), t(lang, 'today.muscleRecovering')]),
        el('span', {}, [el('span', { className: 'legend-dot', style: 'background:var(--body-week);' }), t(lang, 'today.bodyLegendWeek')])
      ])
    ]));

    /* ── 3. PERSONAL RECORDS (PR) ── */
    const prDefs = [
      { key: 'bench', title: t(lang, 'today.prBench'), sub: 'Bench Press' },
      { key: 'squat', title: t(lang, 'today.prSquat'), sub: 'Back Squat' },
      { key: 'deadlift', title: t(lang, 'today.prDeadlift'), sub: 'Deadlift' }
    ];

    const prTotal = prDefs.reduce((s, d) => s + (Number(prs[d.key]) || 0), 0);
    const kgUnit = lang === 'ar' ? 'كغ' : 'kg';
    wrap.appendChild(el('div', { className: 'section-bar stagger-item stagger-4' }, [
      el('h2', { className: 'section-bar-title', text: t(lang, 'today.prTitle') }),
      prTotal > 0
        ? el('span', { className: 'tag tag-azure tabular-nums', text: `${prTotal} ${kgUnit}` })
        : null
    ]));

    wrap.appendChild(el('section', { className: 'pr-grid stagger-item stagger-4' }, prDefs.map((def) => {
      const val = Number(prs[def.key]) || 0;
      const goal = computeNextMilestone(val);
      const pct = Math.min(100, Math.round((val / goal) * 100));

      const input = el('input', {
        type: 'number',
        className: 'pr-input tabular-nums',
        min: '0',
        max: '500',
        step: '2.5',
        value: prs[def.key] || '',
        placeholder: '0',
        'aria-label': def.title,
        onChange: (ev) => {
          const saved = store.savePR(def.key, ev.target.value);
          ev.target.value = saved;
          showToast(t(lang, 'today.prSaved'));
          render();
        }
      });

      return el('div', { className: 'glass-card pr-card' }, [
        el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;' }, [
          el('div', {}, [
            el('div', { className: 'ex-row-title', text: def.title }),
            el('div', { className: 'ex-row-sub font-en', text: def.sub })
          ]),
          el('div', { className: 'pr-input-row' }, [
            input,
            el('span', { className: 'page-sub', text: kgUnit })
          ])
        ]),
        el('div', { className: 'progress-track' }, [
          el('div', { className: 'progress-fill', style: `width:${pct}%` })
        ]),
        el('span', { className: 'page-sub tabular-nums', text: t(lang, 'today.prNextGoal', { kg: goal }) })
      ]);
    })));

    /* ── 4. MONTHLY ACTIVITY HEATMAP CALENDAR ── */
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDow = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayKey = toDateKey(now);

    const calCells = [];
    for (const d of DAYS) {
      calCells.push(el('div', { className: 'cal-dow', text: lang === 'en' ? d.letterEn : d.letterAr }));
    }
    for (let i = 0; i < firstDow; i += 1) {
      calCells.push(el('div', { className: 'cal-cell is-empty' }));
    }
    for (let dayNum = 1; dayNum <= daysInMonth; dayNum += 1) {
      const cellDate = new Date(year, month, dayNum);
      const key = toDateKey(cellDate);
      const dowId = DAYS[cellDate.getDay()].id;
      const isDone = Boolean(completedDateMap[key]);
      const isPlanned = (stats.perDay[dowId]?.count || 0) > 0;
      const isCurrent = key === todayKey;

      const cls = [
        'cal-cell tabular-nums',
        isDone ? 'is-done' : (isPlanned ? 'is-planned' : ''),
        isCurrent ? 'is-today' : ''
      ].filter(Boolean).join(' ');

      calCells.push(el('div', { className: cls, text: String(dayNum) }));
    }

    wrap.appendChild(el('section', { className: 'glass-card bodymap-card stagger-item stagger-5' }, [
      el('div', { className: 'week-strip-head', style: 'margin-bottom:4px;' }, [
        el('span', { className: 'section-bar-title', text: t(lang, 'today.calendarTitle') }),
        el('span', { className: 'page-sub', text: getMonthLabel(month, year, lang) })
      ]),
      el('div', { className: 'calendar-grid' }, calCells)
    ]));

    /* ── 5. RECENT COMPLETED SESSIONS ── */
    wrap.appendChild(el('div', { className: 'section-bar stagger-item stagger-6' }, [
      el('h2', { className: 'section-bar-title', text: t(lang, 'today.recentTitle') })
    ]));

    if (history.length === 0) {
      wrap.appendChild(el('div', { className: 'glass-card empty-state stagger-item stagger-6' }, [
        el('div', { className: 'empty-state-icon' }, svgIcon('activity', 22)),
        el('p', { className: 'page-sub', text: t(lang, 'today.noHistory') })
      ]));
    } else {
      wrap.appendChild(el('div', { className: 'today-ex-list stagger-item stagger-6' }, history.slice(0, 6).map((h) => {
        const title = lang === 'en' ? h.splitLabelEn : h.splitLabelAr;
        const meta = `${h.dateKey} · ${formatDurationClock(h.durationSec)} · ${formatSetCount(h.completedSets, lang)}`;
        return el('div', { className: 'glass-card history-row' }, [
          el('div', { className: 'ex-row-info' }, [
            el('div', { className: 'ex-row-title', text: title || getDayLabel(h.dayId, lang) }),
            el('div', { className: 'ex-row-sub tabular-nums', text: meta })
          ]),
          h.totalVolumeKg > 0
            ? el('span', { className: 'tag tag-azure tabular-nums', text: formatVolume(h.totalVolumeKg, lang) })
            : el('span', { className: 'tag tag-emerald', text: '✓' })
        ]);
      })));
    }

    container.appendChild(wrap);
  }

  return { render };
}
