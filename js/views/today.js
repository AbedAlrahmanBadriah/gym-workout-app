// Home / Today View — Reference-Faithful Liquid Glass OLED Dashboard
// Hero Glass Card · Zero-Friction Onboarding · Interactive "This Week" Capsule Strip ·
// 2x2 Summary Bento Grid (with Electric Azure Volume Hero) · Compact Day Exercise Preview

import {
  DAYS, t, getDayLabel, formatExerciseCount, formatSetCount
} from '../i18n.js';
import { STARTER_TEMPLATES } from '../data/templates.js';
import { getTodayDayId } from '../store.js';
import { el, clearNode, svgIcon, populateMediaStage } from '../icons.js';
import { tweenNumberText } from '../confetti.js';
import { hapticTap } from '../pwa.js';

function formatCompactDuration(totalSec) {
  const mins = Math.round((Number(totalSec) || 0) / 60);
  if (mins <= 0) return { h: 0, m: 0 };
  return { h: Math.floor(mins / 60), m: mins % 60 };
}

function formatCompactVolume(kg, lang = 'ar') {
  const n = Math.round(Number(kg) || 0);
  if (n >= 1000) {
    return { val: (n / 1000).toFixed(1), unit: lang === 'ar' ? 'طن' : 't' };
  }
  return { val: String(n), unit: lang === 'ar' ? 'كغ' : 'kg' };
}

export function createTodayView({ container, store, navigate, startWorkout, applyTemplateQuick, openExerciseModal }) {
  let selectedDayId = getTodayDayId();

  function render() {
    clearNode(container);
    const { lang } = store.getPrefs();
    const now = new Date();
    const todayId = getTodayDayId(now);
    const stats = store.getWeekStats();
    const period = store.getPeriodStats(now);
    const streak = store.getCurrentStreak(now);
    const prs = store.getPRs();
    const activeSession = store.getActiveSession();

    const selectedEntries = store.getDay(selectedDayId);
    const selectedDayStats = stats.perDay[selectedDayId] || { count: 0, sets: 0 };
    const splitLabel = store.getDaySplitLabel(selectedDayId, lang);
    const isToday = selectedDayId === todayId;
    const dayLabel = getDayLabel(selectedDayId, lang);

    const wrap = el('div', { className: 'container home-stack' });

    /* ── 1. HERO LIQUID GLASS CARD ── */
    const heroNum = el('span', { className: 'hero-big-num tabular-nums', text: String(selectedDayStats.sets) });
    tweenNumberText(heroNum, selectedDayStats.sets, { duration: 480 });

    let primaryCta = null;
    if (activeSession) {
      primaryCta = el('button', {
        type: 'button',
        className: 'btn btn-primary btn-sm',
        onClick: () => {
          hapticTap(12);
          navigate('workout');
        }
      }, [
        el('span', { text: t(lang, 'today.resumeWorkout') }),
        svgIcon('play', 13)
      ]);
    } else if (selectedEntries.length > 0) {
      primaryCta = el('button', {
        type: 'button',
        id: 'today-start-workout-btn',
        className: 'btn btn-primary btn-sm',
        onClick: () => startWorkout(selectedDayId)
      }, [
        el('span', { text: isToday ? t(lang, 'today.startWorkout') : t(lang, 'today.startSelectedDay', { day: dayLabel }) }),
        svgIcon('play', 13)
      ]);
    } else {
      primaryCta = el('button', {
        type: 'button',
        className: 'btn btn-glass btn-sm',
        onClick: () => {
          hapticTap(10);
          navigate('exercises', { dayId: selectedDayId });
        }
      }, [
        svgIcon('plus', 14),
        el('span', { text: t(lang, 'today.browseExercises') })
      ]);
    }

    const heroSubTitle = selectedEntries.length > 0
      ? `${splitLabel || dayLabel} · ~${Math.max(20, selectedDayStats.sets * 3)}m`
      : t(lang, 'today.restTitle');

    const heroCard = el('section', { className: 'glass-hero hero-card stagger-item stagger-1' }, [
      el('div', { className: 'hero-top' }, [
        el('div', { className: 'hero-metric-block' }, [
          heroNum,
          el('div', { className: 'hero-metric-copy' }, [
            el('div', { className: 'hero-metric-title', text: t(lang, 'today.setsToday') }),
            el('div', { className: 'hero-metric-sub', text: heroSubTitle })
          ])
        ]),
        el('div', { className: 'hero-cta-group' }, primaryCta)
      ]),

      // 3 Nested Period Subcards (matching reference 3-tile row)
      el('div', { className: 'hero-subgrid' }, [
        el('div', { className: 'glass-subcard hero-subtile tap-press' }, [
          el('span', { className: 'hero-sub-val tabular-nums', text: String(period.last7Sessions) }),
          el('span', { className: 'hero-sub-label', text: t(lang, 'today.last7Days') })
        ]),
        el('div', { className: 'glass-subcard hero-subtile tap-press' }, [
          el('span', { className: 'hero-sub-val tabular-nums', text: String(period.thisMonthSessions) }),
          el('span', { className: 'hero-sub-label', text: t(lang, 'today.thisMonth') })
        ]),
        el('div', { className: 'glass-subcard hero-subtile tap-press' }, [
          el('span', { className: 'hero-sub-val tabular-nums', text: String(period.thisYearSessions) }),
          el('span', { className: 'hero-sub-label', text: t(lang, 'today.thisYear') })
        ])
      ])
    ]);

    // Zero-Friction Onboarding (1-Tap Starter Plans when week is empty)
    if (stats.totalExercises === 0) {
      const quickTemplates = STARTER_TEMPLATES.slice(0, 3);
      heroCard.appendChild(el('div', { className: 'onboarding-box' }, [
        el('div', { className: 'onboarding-label' }, [
          svgIcon('sparkles', 14),
          el('span', { text: t(lang, 'today.onboardingHint') })
        ]),
        el('div', { className: 'onboarding-grid' }, quickTemplates.map((tpl) =>
          el('button', {
            type: 'button',
            className: 'onboarding-chip',
            onClick: () => {
              hapticTap(14);
              applyTemplateQuick(tpl.id);
            }
          }, [
            el('span', {
              className: 'onboarding-chip-meta',
              text: `${tpl.mode === 'home' ? t(lang, 'planner.modeHomeBadge') : t(lang, 'planner.modeGymBadge')} · ${tpl.daysPerWeek}D`
            }),
            el('span', {
              className: 'onboarding-chip-title',
              text: lang === 'en' ? tpl.titleEn : tpl.titleAr
            })
          ])
        ))
      ]));
    }

    wrap.appendChild(heroCard);

    /* ── 2. INTERACTIVE "THIS WEEK" CAPSULE STRIP ── */
    const weekCard = el('section', { className: 'glass-card week-strip-card stagger-item stagger-2' }, [
      el('div', { className: 'week-strip-head' }, [
        el('span', { className: 'week-strip-title', text: t(lang, 'today.thisWeek') }),
        el('span', { className: 'week-streak-badge tabular-nums' }, [
          el('span', { text: String(streak) }),
          svgIcon('flame', 16)
        ])
      ]),
      el('div', { className: 'week-days-row', role: 'tablist', 'aria-label': t(lang, 'today.thisWeek') }, DAYS.map((day) => {
        const isSelected = day.id === selectedDayId;
        const isCurrentToday = day.id === todayId;
        const isDone = period.weekCompletedDayIds.has(day.id);
        const isPlanned = (stats.perDay[day.id]?.count || 0) > 0;
        const cls = [
          'day-capsule',
          isSelected ? 'is-active' : '',
          isDone ? 'is-done' : '',
          !isDone && isPlanned ? 'is-planned' : '',
          isCurrentToday ? 'is-today' : ''
        ].filter(Boolean).join(' ');

        return el('button', {
          type: 'button',
          className: cls,
          role: 'tab',
          'aria-selected': isSelected ? 'true' : 'false',
          'aria-label': getDayLabel(day.id, lang),
          onClick: () => {
            if (selectedDayId === day.id) return;
            hapticTap(10);
            selectedDayId = day.id;
            render();
          }
        }, [
          el('span', { className: 'day-capsule-dot', 'aria-hidden': 'true' },
            (isDone || isSelected) ? svgIcon('check', 13) : null
          ),
          el('span', { className: 'day-capsule-letter', text: lang === 'en' ? day.letterEn : day.letterAr })
        ]);
      }))
    ]);
    wrap.appendChild(weekCard);

    /* ── 3. SUMMARY 2×2 BENTO GRID ── */
    const dur = formatCompactDuration(period.weekDurationSec);
    const vol = formatCompactVolume(period.weekVolumeKg, lang);
    const benchPr = prs.bench ? String(prs.bench) : '—';
    const chevronIcon = lang === 'ar' ? 'chevronLeft' : 'chevronRight';

    wrap.appendChild(el('div', { className: 'section-bar stagger-item stagger-3' }, [
      el('h2', { className: 'section-bar-title', text: t(lang, 'today.summary') }),
      el('button', {
        type: 'button',
        className: 'section-bar-link',
        onClick: () => {
          hapticTap(10);
          navigate('progress');
        }
      }, [
        el('span', { text: t(lang, 'today.viewAll') }),
        svgIcon(chevronIcon, 14)
      ])
    ]));

    const hUnit = lang === 'ar' ? 'س ' : 'h ';
    const mUnit = lang === 'ar' ? 'د' : 'm';
    const durationDisplay = dur.h > 0
      ? [
          el('span', { text: String(dur.h) }),
          el('span', { className: 'bento-unit', text: hUnit }),
          el('span', { text: String(dur.m) }),
          el('span', { className: 'bento-unit', text: mUnit })
        ]
      : [
          el('span', { text: String(dur.m) }),
          el('span', { className: 'bento-unit', text: mUnit })
        ];

    const bentoGrid = el('section', { className: 'bento-grid stagger-item stagger-4' }, [
      // Tile 1: Duration
      el('button', {
        type: 'button',
        className: 'glass-card bento-tile',
        onClick: () => navigate('progress')
      }, [
        el('span', { className: 'bento-label', text: t(lang, 'today.duration') }),
        el('div', { className: 'bento-value-row' }, [
          svgIcon('clock', 20, 'bento-icon'),
          el('span', { className: 'bento-val tabular-nums' }, durationDisplay)
        ])
      ]),

      // Tile 2: Signature Electric Azure Volume Load Tile
      el('button', {
        type: 'button',
        className: 'azure-card bento-tile',
        onClick: () => navigate('progress')
      }, [
        el('span', { className: 'bento-label', text: t(lang, 'today.volumeLoad') }),
        el('div', { className: 'bento-value-row' }, [
          svgIcon('dumbbell', 20, 'bento-icon'),
          el('span', { className: 'bento-val tabular-nums' }, [
            el('span', { text: period.weekVolumeKg > 0 ? vol.val : String(stats.totalSets) }),
            el('span', {
              className: 'bento-unit',
              text: period.weekVolumeKg > 0 ? vol.unit : (lang === 'ar' ? 'مج' : 'sets')
            })
          ])
        ])
      ]),

      // Tile 3: Bench PR
      el('button', {
        type: 'button',
        className: 'glass-card bento-tile',
        onClick: () => navigate('progress')
      }, [
        el('span', { className: 'bento-label', text: t(lang, 'today.prBench') }),
        el('div', { className: 'bento-value-row' }, [
          svgIcon('trophy', 20, 'bento-icon'),
          el('span', { className: 'bento-val tabular-nums' }, [
            el('span', { text: benchPr }),
            prs.bench ? el('span', { className: 'bento-unit', text: lang === 'ar' ? 'كغ' : 'kg' }) : null
          ])
        ])
      ]),

      // Tile 4: Streak
      el('button', {
        type: 'button',
        className: 'glass-card bento-tile',
        onClick: () => navigate('progress')
      }, [
        el('span', { className: 'bento-label', text: t(lang, 'today.streakDays') }),
        el('div', { className: 'bento-value-row' }, [
          svgIcon('bolt', 20, 'bento-icon is-azure'),
          el('span', { className: 'bento-val tabular-nums' }, [
            el('span', { text: String(streak) }),
            el('span', { className: 'bento-unit', text: lang === 'ar' ? 'يوم' : 'd' })
          ])
        ])
      ])
    ]);
    wrap.appendChild(bentoGrid);

    /* ── 4. COMPACT SELECTED DAY EXERCISES PREVIEW ── */
    if (selectedEntries.length > 0) {
      wrap.appendChild(el('div', { className: 'section-bar stagger-item stagger-5' }, [
        el('h2', {
          className: 'section-bar-title',
          text: `${t(lang, 'today.sessionExercises')} · ${formatExerciseCount(selectedEntries.length, lang)}`
        }),
        el('button', {
          type: 'button',
          className: 'section-bar-link',
          onClick: () => navigate('planner', { plannerTab: 'day', dayId: selectedDayId })
        }, [
          el('span', { text: t(lang, 'today.editDay') }),
          svgIcon(chevronIcon, 14)
        ])
      ]));

      const list = el('div', { className: 'today-ex-list stagger-item stagger-6' }, selectedEntries.slice(0, 5).map((entry) => {
        const thumb = el('div', { className: 'ex-badge-box' });
        populateMediaStage(thumb, {
          gifUrl: entry.gifUrl,
          alt: entry.name,
          groupId: entry.groupId,
          compact: true
        });
        return el('button', {
          type: 'button',
          className: 'glass-card compact-ex-row tap-press',
          onClick: () => openExerciseModal(entry, { defaultDayId: selectedDayId })
        }, [
          thumb,
          el('div', { className: 'ex-row-info' }, [
            el('div', {
              className: 'ex-row-title',
              text: lang === 'ar' ? (entry.nameAr || entry.name) : entry.name
            }),
            el('div', {
              className: 'ex-row-sub font-en',
              text: lang === 'ar' ? entry.name : formatSetCount(entry.sets, lang)
            })
          ]),
          el('span', { className: 'ex-sets-pill tabular-nums', text: `${entry.sets} × ${entry.reps}` })
        ]);
      }));
      wrap.appendChild(list);
    }

    container.appendChild(wrap);
  }

  return { render };
}
