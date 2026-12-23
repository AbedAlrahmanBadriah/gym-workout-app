// Weekly Planner View — Liquid Glass Day Editor, Full-Week Matrix & One-Tap Starter Splits

import { DAYS, t, getDayLabel, formatExerciseCount, formatSetCount } from '../i18n.js';
import { translateEquipment, translateMuscle } from '../data/exercises.js';
import { STARTER_TEMPLATES, getTemplateById } from '../data/templates.js';
import { getTodayDayId } from '../store.js';
import { el, clearNode, svgIcon, populateMediaStage } from '../icons.js';
import { launchConfetti } from '../confetti.js';
import { hapticTap } from '../pwa.js';

export function createPlannerView({ container, store, navigate, startWorkout, openExerciseModal, showToast }) {
  const ui = {
    tab: 'day', // 'day' | 'week' | 'templates'
    selectedDayId: getTodayDayId(),
    confirmClearDay: false,
    pendingTemplateId: null
  };

  let segWrap = null;
  let segThumb = null;

  function syncSegThumb() {
    if (!segWrap || !segThumb) return;
    const active = segWrap.querySelector('.segment-btn.is-active');
    if (!active) return;
    requestAnimationFrame(() => {
      segThumb.style.width = `${active.offsetWidth}px`;
      segThumb.style.transform = `translateX(${active.offsetLeft}px)`;
    });
  }

  function setOptions({ plannerTab, dayId } = {}) {
    if (plannerTab && ['day', 'week', 'templates'].includes(plannerTab)) {
      ui.tab = plannerTab;
    }
    if (dayId) {
      ui.selectedDayId = dayId;
    }
    ui.confirmClearDay = false;
    ui.pendingTemplateId = null;
  }

  function commitTemplateApply(templateId) {
    const { lang } = store.getPrefs();
    const tpl = getTemplateById(templateId);
    if (!tpl) return;
    store.applyTemplate(templateId);
    ui.pendingTemplateId = null;
    ui.tab = 'week';
    const name = lang === 'en' ? tpl.titleEn : tpl.titleAr;
    launchConfetti({ count: 44 });
    showToast(t(lang, 'planner.planApplied', { name }));
    render();
  }

  function requestApplyTemplate(templateId) {
    const stats = store.getWeekStats();
    if (stats.totalExercises === 0) {
      commitTemplateApply(templateId);
      return;
    }
    ui.pendingTemplateId = templateId;
    ui.tab = 'templates';
    render();
  }

  function buildDayView(lang, stats, todayId) {
    const wrap = el('div');

    // 7-day selector rail
    wrap.appendChild(el('div', { className: 'day-rail', role: 'tablist' }, DAYS.map((day) => {
      const isActive = day.id === ui.selectedDayId;
      const info = stats.perDay[day.id] || { count: 0, sets: 0 };
      return el('button', {
        type: 'button',
        className: isActive ? 'day-tab is-active' : 'day-tab',
        role: 'tab',
        'aria-selected': isActive ? 'true' : 'false',
        onClick: () => {
          hapticTap(8);
          ui.selectedDayId = day.id;
          ui.confirmClearDay = false;
          render();
        }
      }, [
        el('span', { className: 'day-tab-name', text: lang === 'en' ? day.letterEn : day.shortAr }),
        el('span', { className: 'day-tab-count tabular-nums', text: info.count > 0 ? String(info.count) : '·' })
      ]);
    })));

    const entries = store.getDay(ui.selectedDayId);
    const info = stats.perDay[ui.selectedDayId] || { count: 0, sets: 0 };
    const dayLabel = getDayLabel(ui.selectedDayId, lang);

    // Day toolbar
    wrap.appendChild(el('div', { className: 'section-bar', style: 'margin-top:8px;' }, [
      el('div', {}, [
        el('div', { style: 'display:flex;align-items:center;gap:8px;' }, [
          el('h2', { className: 'section-bar-title', text: dayLabel }),
          ui.selectedDayId === todayId
            ? el('span', { className: 'tag tag-azure', text: t(lang, 'planner.todayBadge') })
            : null
        ]),
        el('p', {
          className: 'page-sub',
          text: `${formatExerciseCount(info.count, lang)} · ${formatSetCount(info.sets, lang)}`
        })
      ]),
      el('div', { style: 'display:flex;align-items:center;gap:8px;' }, [
        entries.length > 0
          ? el('button', {
              type: 'button',
              id: 'planner-start-day-btn',
              className: 'btn btn-primary btn-sm',
              onClick: () => startWorkout(ui.selectedDayId)
            }, [svgIcon('play', 13), el('span', { text: t(lang, 'planner.startThisDay') })])
          : null,
        entries.length > 0
          ? el('button', {
              type: 'button',
              className: 'icon-btn',
              'aria-label': t(lang, 'planner.clearDay'),
              onClick: () => {
                ui.confirmClearDay = !ui.confirmClearDay;
                render();
              }
            }, svgIcon('trash', 16))
          : null
      ])
    ]));

    if (ui.confirmClearDay && entries.length > 0) {
      wrap.appendChild(el('div', { className: 'confirm-banner' }, [
        el('span', { style: 'font-size:0.86rem;font-weight:700;', text: t(lang, 'planner.clearConfirm', { day: dayLabel }) }),
        el('div', { style: 'display:flex;gap:8px;' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-danger btn-sm',
            text: t(lang, 'planner.confirmDelete'),
            onClick: () => {
              store.clearDay(ui.selectedDayId);
              ui.confirmClearDay = false;
              showToast(t(lang, 'toast.dayCleared', { day: dayLabel }), true);
              render();
            }
          }),
          el('button', {
            type: 'button',
            className: 'btn btn-glass btn-sm',
            text: t(lang, 'planner.cancel'),
            onClick: () => {
              ui.confirmClearDay = false;
              render();
            }
          })
        ])
      ]));
    }

    if (!entries.length) {
      wrap.appendChild(el('div', { className: 'glass-card empty-state' }, [
        el('div', { className: 'empty-state-icon' }, svgIcon('calendar', 22)),
        el('h3', { className: 'section-bar-title', text: t(lang, 'planner.emptyDayTitle', { day: dayLabel }) }),
        el('p', { className: 'page-sub', text: t(lang, 'planner.emptyDayDesc') }),
        el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px;' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-primary btn-sm',
            text: t(lang, 'today.browseExercises'),
            onClick: () => navigate('exercises', { dayId: ui.selectedDayId })
          }),
          el('button', {
            type: 'button',
            className: 'btn btn-glass btn-sm',
            text: t(lang, 'planner.tabTemplates'),
            onClick: () => {
              ui.tab = 'templates';
              render();
            }
          })
        ])
      ]));
      return wrap;
    }

    wrap.appendChild(el('div', { className: 'today-ex-list' }, entries.map((entry, idx) => {
      const thumb = el('div', { className: 'ex-badge-box' });
      populateMediaStage(thumb, {
        gifUrl: entry.gifUrl,
        alt: entry.name,
        groupId: entry.groupId,
        compact: true
      });

      const moveSelect = el('select', {
        className: 'select-pill',
        'aria-label': t(lang, 'planner.moveTo'),
        onChange: (ev) => {
          const target = ev.target.value;
          if (!target || target === ui.selectedDayId) return;
          store.moveEntry(ui.selectedDayId, target, entry.entryId);
          showToast(t(lang, 'toast.moved', { day: getDayLabel(target, lang) }));
          render();
        }
      }, [
        el('option', { value: '', text: t(lang, 'planner.moveTo') }),
        ...DAYS.filter((d) => d.id !== ui.selectedDayId).map((d) =>
          el('option', { value: d.id, text: getDayLabel(d.id, lang) })
        )
      ]);

      return el('article', {
        className: 'glass-card planner-entry-card stagger-item',
        style: `animation-delay:${Math.min(idx, 8) * 30}ms;`
      }, [
        el('div', { className: 'planner-entry-head' }, [
          thumb,
          el('button', {
            type: 'button',
            className: 'ex-row-info',
            style: 'text-align:start;',
            onClick: () => openExerciseModal(entry, { defaultDayId: ui.selectedDayId })
          }, [
            el('div', { className: 'ex-row-title', text: lang === 'ar' ? (entry.nameAr || entry.name) : entry.name }),
            el('div', {
              className: 'ex-row-sub',
              text: `${translateMuscle(entry.targetMuscles?.[0] || '', lang)} · ${translateEquipment(entry.equipments?.[0] || '', lang)}`
            })
          ]),
          el('button', {
            type: 'button',
            className: 'icon-btn',
            style: 'width:34px;height:34px;color:var(--danger);',
            'aria-label': t(lang, 'planner.remove'),
            onClick: () => {
              hapticTap(10);
              store.removeEntry(ui.selectedDayId, entry.entryId);
              showToast(t(lang, 'toast.removed'), true);
              render();
            }
          }, svgIcon('trash', 15))
        ]),
        el('div', { className: 'planner-entry-controls' }, [
          // Sets Stepper
          el('div', { className: 'stepper-group' }, [
            el('button', {
              type: 'button',
              className: 'stepper-mini-btn',
              text: '−',
              onClick: () => {
                hapticTap(8);
                store.updateEntry(ui.selectedDayId, entry.entryId, { sets: Math.max(1, entry.sets - 1) });
                render();
              }
            }),
            el('span', { className: 'tabular-nums', style: 'font-size:0.82rem;font-weight:800;min-width:44px;text-align:center;', text: `${entry.sets} ${lang === 'ar' ? 'مج' : 'sets'}` }),
            el('button', {
              type: 'button',
              className: 'stepper-mini-btn',
              text: '+',
              onClick: () => {
                hapticTap(8);
                store.updateEntry(ui.selectedDayId, entry.entryId, { sets: Math.min(20, entry.sets + 1) });
                render();
              }
            })
          ]),
          // Reps Input
          el('div', { className: 'stepper-group' }, [
            el('span', { className: 'page-sub', style: 'margin:0;padding-inline:4px;', text: t(lang, 'modal.reps') }),
            el('input', {
              type: 'text',
              className: 'stepper-input tabular-nums',
              value: String(entry.reps),
              onChange: (ev) => {
                store.updateEntry(ui.selectedDayId, entry.entryId, { reps: ev.target.value || '10' });
              }
            })
          ]),
          // Reorder + Move
          el('div', { style: 'display:flex;align-items:center;gap:5px;' }, [
            el('button', {
              type: 'button',
              className: 'stepper-mini-btn',
              disabled: idx === 0,
              'aria-label': t(lang, 'planner.moveUp'),
              onClick: () => {
                store.reorderEntry(ui.selectedDayId, entry.entryId, -1);
                render();
              }
            }, svgIcon('arrowUp', 14)),
            el('button', {
              type: 'button',
              className: 'stepper-mini-btn',
              disabled: idx === entries.length - 1,
              'aria-label': t(lang, 'planner.moveDown'),
              onClick: () => {
                store.reorderEntry(ui.selectedDayId, entry.entryId, 1);
                render();
              }
            }, svgIcon('arrowDown', 14)),
            moveSelect
          ])
        ])
      ]);
    })));

    return wrap;
  }

  function buildWeekView(lang, stats, todayId) {
    return el('div', { className: 'week-matrix' }, DAYS.map((day, idx) => {
      const entries = store.getDay(day.id);
      const info = stats.perDay[day.id] || { count: 0, sets: 0 };
      const isToday = day.id === todayId;
      const splitLabel = store.getDaySplitLabel(day.id, lang);

      return el('div', {
        className: `${isToday ? 'azure-card' : 'glass-card'} planner-entry-card tap-press stagger-item`,
        style: `animation-delay:${idx * 28}ms;cursor:pointer;`,
        onClick: () => {
          hapticTap(10);
          ui.selectedDayId = day.id;
          ui.tab = 'day';
          render();
        }
      }, [
        el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;' }, [
          el('div', {}, [
            el('div', { style: 'font-size:1rem;font-weight:800;', text: getDayLabel(day.id, lang) }),
            el('div', {
              style: `font-size:0.76rem;opacity:${isToday ? '0.88' : '0.6'};margin-top:2px;`,
              text: entries.length ? (splitLabel || formatExerciseCount(info.count, lang)) : t(lang, 'planner.restDayLabel')
            })
          ]),
          entries.length > 0
            ? el('span', {
                className: isToday ? 'tag' : 'tag tag-azure',
                style: isToday ? 'background:rgba(255,255,255,0.22);color:#fff;border-color:rgba(255,255,255,0.35);' : '',
                text: `${info.sets} ${lang === 'ar' ? 'مج' : 'sets'}`
              })
            : null
        ]),
        entries.length > 0
          ? el('div', { style: 'display:flex;flex-wrap:wrap;gap:5px;' }, entries.slice(0, 4).map((e) =>
              el('span', {
                className: 'tag',
                style: isToday ? 'background:rgba(0,0,0,0.18);color:#fff;border-color:rgba(255,255,255,0.2);' : '',
                text: lang === 'ar' ? (e.nameAr || e.name) : e.name
              })
            ))
          : null
      ]);
    }));
  }

  function buildTemplatesView(lang) {
    const wrap = el('div', { className: 'week-matrix' });

    if (ui.pendingTemplateId) {
      const pending = getTemplateById(ui.pendingTemplateId);
      if (pending) {
        const name = lang === 'en' ? pending.titleEn : pending.titleAr;
        wrap.appendChild(el('div', { className: 'confirm-banner', style: 'grid-column:1 / -1;' }, [
          el('span', { style: 'font-size:0.86rem;font-weight:700;', text: t(lang, 'planner.replaceConfirm', { name }) }),
          el('div', { style: 'display:flex;gap:8px;' }, [
            el('button', {
              type: 'button',
              className: 'btn btn-primary btn-sm',
              text: t(lang, 'planner.confirmReplace'),
              onClick: () => commitTemplateApply(pending.id)
            }),
            el('button', {
              type: 'button',
              className: 'btn btn-glass btn-sm',
              text: t(lang, 'planner.cancel'),
              onClick: () => {
                ui.pendingTemplateId = null;
                render();
              }
            })
          ])
        ]));
      }
    }

    STARTER_TEMPLATES.forEach((tpl, idx) => {
      wrap.appendChild(el('article', {
        className: 'glass-card template-card stagger-item',
        style: `animation-delay:${idx * 40}ms;`
      }, [
        el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;' }, [
          el('span', {
            className: 'tag tag-azure',
            text: tpl.mode === 'home' ? t(lang, 'planner.modeHomeBadge') : t(lang, 'planner.modeGymBadge')
          }),
          el('span', {
            className: 'page-sub tabular-nums',
            style: 'margin:0;',
            text: t(lang, 'planner.daysPerWeek', { count: tpl.daysPerWeek })
          })
        ]),
        el('div', {}, [
          el('h3', { className: 'section-bar-title', text: lang === 'en' ? tpl.titleEn : tpl.titleAr }),
          el('p', { className: 'page-sub', text: lang === 'en' ? tpl.subtitleEn : tpl.subtitleAr })
        ]),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-sm btn-block',
          text: t(lang, 'planner.applyPlan'),
          onClick: () => {
            hapticTap(12);
            requestApplyTemplate(tpl.id);
          }
        })
      ]));
    });

    return wrap;
  }

  function render() {
    clearNode(container);
    const { lang } = store.getPrefs();
    const stats = store.getWeekStats();
    const todayId = getTodayDayId();

    const wrap = el('div', { className: 'container' });

    wrap.appendChild(el('div', { className: 'page-head stagger-item stagger-1' }, [
      el('div', {}, [
        el('h1', { className: 'page-title', text: t(lang, 'planner.title') }),
        el('p', { className: 'page-sub', text: t(lang, 'planner.subtitle') })
      ])
    ]));

    // 3 Glass Summary Stats
    wrap.appendChild(el('div', { className: 'planner-stats-row stagger-item stagger-2' }, [
      el('div', { className: 'glass-subcard planner-stat-box' }, [
        el('div', { className: 'planner-stat-val tabular-nums', text: String(stats.totalExercises) }),
        el('div', { className: 'planner-stat-lbl', text: t(lang, 'planner.totalExercises') })
      ]),
      el('div', { className: 'glass-subcard planner-stat-box' }, [
        el('div', { className: 'planner-stat-val tabular-nums', text: String(stats.totalSets) }),
        el('div', { className: 'planner-stat-lbl', text: t(lang, 'planner.totalSets') })
      ]),
      el('div', { className: 'glass-subcard planner-stat-box' }, [
        el('div', { className: 'planner-stat-val tabular-nums', text: `${stats.activeDays}/7` }),
        el('div', { className: 'planner-stat-lbl', text: t(lang, 'planner.activeDays') })
      ])
    ]));

    // Sliding 3-way Segment Control
    segThumb = el('span', { className: 'segment-thumb', 'aria-hidden': 'true' });
    const tabs = [
      { id: 'day', label: t(lang, 'planner.tabDay') },
      { id: 'week', label: t(lang, 'planner.tabWeek') },
      { id: 'templates', label: t(lang, 'planner.tabTemplates') }
    ];
    segWrap = el('div', { className: 'segment-control cols-3 stagger-item stagger-2', style: 'margin-bottom:14px;', role: 'tablist' }, [
      segThumb,
      ...tabs.map((tb) =>
        el('button', {
          type: 'button',
          className: ui.tab === tb.id ? 'segment-btn is-active' : 'segment-btn',
          role: 'tab',
          'aria-selected': ui.tab === tb.id ? 'true' : 'false',
          text: tb.label,
          onClick: () => {
            if (ui.tab === tb.id) return;
            hapticTap(10);
            ui.tab = tb.id;
            ui.confirmClearDay = false;
            render();
          }
        })
      )
    ]);
    wrap.appendChild(segWrap);

    if (ui.tab === 'day') wrap.appendChild(buildDayView(lang, stats, todayId));
    else if (ui.tab === 'week') wrap.appendChild(buildWeekView(lang, stats, todayId));
    else wrap.appendChild(buildTemplatesView(lang));

    container.appendChild(wrap);
    syncSegThumb();
  }

  return { render, setOptions, requestApplyTemplate };
}
