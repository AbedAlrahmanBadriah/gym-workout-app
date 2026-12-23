// Weekly Planner View — Day Editor, Full-Week Matrix & One-Tap Starter Plans Gallery

import { DAYS, t, getDayLabel, formatExerciseCount, formatSetCount } from '../i18n.js';
import { translateEquipment, translateMuscle } from '../data/exercises.js';
import { STARTER_TEMPLATES, getTemplateById } from '../data/templates.js';
import { getTodayDayId } from '../store.js';
import { el, clearNode, svgIcon, populateMediaStage } from '../icons.js';
import { launchConfetti } from '../confetti.js';

export function createPlannerView({ container, store, navigate, startWorkout, openExerciseModal, showToast }) {
  const ui = {
    tab: 'day', // 'day' | 'week' | 'templates'
    selectedDayId: getTodayDayId(),
    confirmClearDay: false,
    pendingTemplateId: null
  };

  let suppressNextWeekRender = false;
  let summaryExEl = null;
  let summarySetsEl = null;
  let summaryDaysEl = null;
  let dayMetaEl = null;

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

  function updateSummaryNumbersInPlace() {
    const { lang } = store.getPrefs();
    const stats = store.getWeekStats();
    if (summaryExEl) summaryExEl.textContent = String(stats.totalExercises);
    if (summarySetsEl) summarySetsEl.textContent = String(stats.totalSets);
    if (summaryDaysEl) {
      clearNode(summaryDaysEl);
      summaryDaysEl.appendChild(document.createTextNode(String(stats.activeDays)));
      summaryDaysEl.appendChild(el('span', { className: 'metric-denom', text: '/7' }));
    }
    if (dayMetaEl) {
      const info = stats.perDay[ui.selectedDayId] || { count: 0, sets: 0 };
      dayMetaEl.textContent = `${formatExerciseCount(info.count, lang)} · ${formatSetCount(info.sets, lang)}`;
    }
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

    // 7-day interactive rail
    const rail = el('div', { className: 'day-rail', role: 'tablist' }, DAYS.map((day) => {
      const isActive = day.id === ui.selectedDayId;
      const isToday = day.id === todayId;
      const info = stats.perDay[day.id] || { count: 0, sets: 0 };

      return el('button', {
        type: 'button',
        className: isActive ? 'day-tab is-active' : 'day-tab',
        role: 'tab',
        'aria-selected': isActive ? 'true' : 'false',
        onClick: () => {
          ui.selectedDayId = day.id;
          ui.confirmClearDay = false;
          render();
        }
      }, [
        el('span', { className: 'day-tab-name', text: getDayLabel(day.id, lang, true) }),
        el('span', { className: 'day-tab-meta' }, info.count > 0
          ? [el('span', { className: 'day-tab-dot' }), el('span', { text: String(info.count) })]
          : [el('span', { text: '—' })]
        ),
        isToday ? el('span', { className: 'day-tab-today-bar', 'aria-hidden': 'true' }) : null
      ]);
    }));

    wrap.appendChild(rail);

    const entries = store.getDay(ui.selectedDayId);
    const info = stats.perDay[ui.selectedDayId] || { count: 0, sets: 0 };
    const dayLabel = getDayLabel(ui.selectedDayId, lang);

    dayMetaEl = el('span', {
      className: 'card-subtitle',
      text: `${formatExerciseCount(info.count, lang)} · ${formatSetCount(info.sets, lang)}`
    });

    const toolbarActions = [];
    if (entries.length > 0) {
      toolbarActions.push(el('button', {
        type: 'button',
        id: 'planner-start-day-btn',
        className: 'btn btn-primary btn-sm',
        onClick: () => startWorkout(ui.selectedDayId)
      }, [svgIcon('play', 15), el('span', { text: t(lang, 'planner.startThisDay') })]));

      toolbarActions.push(el('button', {
        type: 'button',
        className: 'btn btn-ghost-danger btn-sm',
        onClick: () => {
          ui.confirmClearDay = !ui.confirmClearDay;
          render();
        }
      }, [svgIcon('trash', 15), el('span', { text: t(lang, 'planner.clearDay') })]));
    }

    wrap.appendChild(el('div', { className: 'day-toolbar' }, [
      el('div', {}, [
        el('div', { className: 'day-toolbar-title' }, [
          el('h2', { className: 'section-title', style: 'font-size:1.2rem;', text: dayLabel }),
          ui.selectedDayId === todayId
            ? el('span', { className: 'tag tag-accent', text: t(lang, 'planner.todayBadge') })
            : null
        ]),
        dayMetaEl
      ]),
      el('div', { className: 'day-toolbar-actions' }, toolbarActions)
    ]));

    if (ui.confirmClearDay && entries.length > 0) {
      wrap.appendChild(el('div', { className: 'confirm-bar', role: 'alert' }, [
        el('span', { text: t(lang, 'planner.clearConfirm', { day: dayLabel }) }),
        el('div', { className: 'confirm-bar-actions' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-danger btn-sm',
            text: t(lang, 'planner.confirmDelete'),
            onClick: () => {
              ui.confirmClearDay = false;
              store.clearDay(ui.selectedDayId);
              showToast(t(lang, 'toast.dayCleared', { day: dayLabel }), true);
            }
          }),
          el('button', {
            type: 'button',
            className: 'btn btn-secondary btn-sm',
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
      wrap.appendChild(el('div', { className: 'empty-state' }, [
        el('div', { className: 'empty-state-icon' }, svgIcon('calendar', 24)),
        el('h3', { className: 'empty-state-title', text: t(lang, 'planner.emptyDayTitle', { day: dayLabel }) }),
        el('p', { className: 'empty-state-desc', text: t(lang, 'planner.emptyDayDesc') }),
        el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px;' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-primary',
            onClick: () => navigate('exercises')
          }, [svgIcon('dumbbell', 17), el('span', { text: t(lang, 'today.browseExercises') })]),
          el('button', {
            type: 'button',
            className: 'btn btn-secondary',
            onClick: () => {
              ui.tab = 'templates';
              render();
            }
          }, [svgIcon('sparkles', 17), el('span', { text: t(lang, 'today.pickStarterPlan') })])
        ])
      ]));
      return wrap;
    }

    const listEl = el('div', { className: 'planner-list' }, entries.map((entry, idx) => {
      const thumb = el('button', {
        type: 'button',
        className: 'planner-thumb',
        'aria-label': entry.name,
        onClick: () => openExerciseModal(entry, { defaultDayId: ui.selectedDayId })
      });
      populateMediaStage(thumb, {
        gifUrl: entry.gifUrl,
        alt: entry.name,
        groupId: entry.groupId,
        compact: true
      });

      const setsInput = el('input', {
        type: 'number',
        className: 'stepper-input tabular-nums',
        min: '1',
        max: '30',
        value: String(entry.sets),
        inputmode: 'numeric',
        'aria-label': t(lang, 'modal.sets')
      });

      const commitSets = (nextVal) => {
        const clean = Math.max(1, Math.min(30, parseInt(nextVal, 10) || 1));
        setsInput.value = String(clean);
        suppressNextWeekRender = true;
        store.updateEntry(ui.selectedDayId, entry.entryId, { sets: clean });
        suppressNextWeekRender = false;
        updateSummaryNumbersInPlace();
      };

      setsInput.addEventListener('change', () => commitSets(setsInput.value));

      const repsInput = el('input', {
        type: 'text',
        className: 'input-field reps-input tabular-nums',
        dir: 'ltr',
        value: entry.reps,
        maxlength: '20',
        'aria-label': t(lang, 'modal.reps'),
        onChange: (ev) => {
          const clean = ev.target.value.trim() || '10';
          ev.target.value = clean;
          suppressNextWeekRender = true;
          store.updateEntry(ui.selectedDayId, entry.entryId, { reps: clean });
          suppressNextWeekRender = false;
          updateSummaryNumbersInPlace();
        }
      });

      const moveSelect = el('select', {
        className: 'select-field move-select',
        'aria-label': t(lang, 'planner.moveTo'),
        onChange: (ev) => {
          const toDay = ev.target.value;
          if (!toDay) return;
          if (store.moveEntry(ui.selectedDayId, toDay, entry.entryId)) {
            showToast(t(lang, 'toast.moved', { day: getDayLabel(toDay, lang) }), true);
          }
        }
      }, [
        el('option', { value: '', text: t(lang, 'planner.moveTo') }),
        ...DAYS.filter((d) => d.id !== ui.selectedDayId).map((d) =>
          el('option', { value: d.id, text: getDayLabel(d.id, lang) })
        )
      ]);

      return el('article', { className: 'planner-row', dataset: { entryId: entry.entryId } }, [
        el('div', { className: 'planner-row-main' }, [
          thumb,
          el('div', { className: 'planner-row-copy' }, [
            el('button', {
              type: 'button',
              className: 'planner-row-title font-en',
              text: entry.name,
              onClick: () => openExerciseModal(entry, { defaultDayId: ui.selectedDayId })
            }),
            lang === 'ar' && entry.nameAr && entry.nameAr !== entry.name
              ? el('span', { className: 'exercise-title-ar', text: entry.nameAr })
              : null,
            el('div', { className: 'exercise-tags' }, [
              entry.equipments[0] ? el('span', { className: 'tag tag-accent', text: translateEquipment(entry.equipments[0], lang) }) : null,
              entry.targetMuscles[0] ? el('span', { className: 'tag', text: translateMuscle(entry.targetMuscles[0], lang) }) : null
            ])
          ])
        ]),
        el('div', { className: 'planner-row-controls' }, [
          el('div', { className: 'control-group' }, [
            el('div', { className: 'field-stack' }, [
              el('span', { className: 'field-caption', text: t(lang, 'modal.sets') }),
              el('div', { className: 'stepper' }, [
                el('button', {
                  type: 'button',
                  className: 'stepper-btn',
                  'aria-label': '-',
                  onClick: () => commitSets((parseInt(setsInput.value, 10) || entry.sets) - 1)
                }, svgIcon('minus', 14)),
                setsInput,
                el('button', {
                  type: 'button',
                  className: 'stepper-btn',
                  'aria-label': '+',
                  onClick: () => commitSets((parseInt(setsInput.value, 10) || entry.sets) + 1)
                }, svgIcon('plus', 14))
              ])
            ]),
            el('div', { className: 'field-stack' }, [
              el('span', { className: 'field-caption', text: t(lang, 'modal.reps') }),
              repsInput
            ])
          ]),
          el('div', { className: 'row-actions' }, [
            moveSelect,
            el('button', {
              type: 'button',
              className: 'icon-btn row-action-btn',
              'aria-label': t(lang, 'planner.moveUp'),
              disabled: idx === 0,
              onClick: () => store.reorderEntry(ui.selectedDayId, entry.entryId, -1)
            }, svgIcon('arrowUp', 16)),
            el('button', {
              type: 'button',
              className: 'icon-btn row-action-btn',
              'aria-label': t(lang, 'planner.moveDown'),
              disabled: idx === entries.length - 1,
              onClick: () => store.reorderEntry(ui.selectedDayId, entry.entryId, 1)
            }, svgIcon('arrowDown', 16)),
            el('button', {
              type: 'button',
              className: 'icon-btn row-action-btn is-danger',
              'aria-label': t(lang, 'planner.remove'),
              onClick: () => {
                store.removeEntry(ui.selectedDayId, entry.entryId);
                showToast(t(lang, 'toast.removed'), true);
              }
            }, svgIcon('trash', 16))
          ])
        ])
      ]);
    }));

    wrap.appendChild(listEl);
    return wrap;
  }

  function buildWeekMatrix(lang, stats, todayId) {
    const week = store.getWeek();
    return el('div', { className: 'week-matrix-grid' }, DAYS.map((day) => {
      const entries = week[day.id] || [];
      const info = stats.perDay[day.id] || { count: 0, sets: 0 };
      const isToday = day.id === todayId;

      const body = entries.length === 0
        ? el('p', { className: 'card-subtitle', text: t(lang, 'planner.restDayLabel') })
        : el('div', { style: 'display:flex;flex-direction:column;gap:6px;' }, [
            el('ul', { className: 'week-day-list' }, entries.slice(0, 5).map((item) =>
              el('li', { className: 'week-day-item' }, [
                el('span', { className: 'week-day-item-name font-en', text: item.name }),
                el('span', { className: 'week-day-item-rx', dir: 'ltr', text: `${item.sets}×${item.reps}` })
              ])
            )),
            entries.length > 5
              ? el('span', {
                  className: 'results-meta tabular-nums',
                  text: t(lang, 'today.moreExercises', { count: entries.length - 5 })
                })
              : null
          ]);

      return el('div', { className: isToday ? 'week-day-card is-today' : 'week-day-card' }, [
        el('div', { style: 'display:flex;flex-direction:column;gap:10px;' }, [
          el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;' }, [
            el('div', { style: 'display:flex;align-items:center;gap:6px;' }, [
              el('strong', { text: getDayLabel(day.id, lang) }),
              isToday ? el('span', { className: 'tag tag-accent', text: t(lang, 'planner.todayBadge') }) : null
            ]),
            el('span', {
              className: info.count > 0 ? 'tag tag-success tabular-nums' : 'tag',
              text: info.count > 0 ? `${info.count} · ${formatSetCount(info.sets, lang)}` : '—'
            })
          ]),
          body
        ]),
        el('div', { style: 'display:flex;gap:8px;margin-top:4px;' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-secondary btn-sm',
            style: 'flex:1;',
            text: t(lang, 'today.editDay'),
            onClick: () => {
              ui.selectedDayId = day.id;
              ui.tab = 'day';
              render();
            }
          }),
          entries.length > 0
            ? el('button', {
                type: 'button',
                className: 'btn btn-primary btn-sm',
                'aria-label': `${t(lang, 'planner.startThisDay')} — ${getDayLabel(day.id, lang)}`,
                title: t(lang, 'planner.startThisDay'),
                onClick: () => startWorkout(day.id)
              }, [svgIcon('play', 14)])
            : null
        ])
      ]);
    }));
  }

  function buildTemplatesGallery(lang) {
    const wrap = el('div');

    if (ui.pendingTemplateId) {
      const pendingTpl = getTemplateById(ui.pendingTemplateId);
      if (pendingTpl) {
        const name = lang === 'en' ? pendingTpl.titleEn : pendingTpl.titleAr;
        wrap.appendChild(el('div', { className: 'confirm-bar is-accent', role: 'alert' }, [
          el('span', { text: t(lang, 'planner.replaceConfirm', { name }) }),
          el('div', { className: 'confirm-bar-actions' }, [
            el('button', {
              type: 'button',
              id: 'confirm-replace-plan-btn',
              className: 'btn btn-primary btn-sm',
              text: t(lang, 'planner.confirmReplace'),
              onClick: () => commitTemplateApply(ui.pendingTemplateId)
            }),
            el('button', {
              type: 'button',
              className: 'btn btn-secondary btn-sm',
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

    const grid = el('div', { className: 'templates-grid' }, STARTER_TEMPLATES.map((tpl) => {
      const scheduleRows = Object.entries(tpl.days).map(([dayId, info]) =>
        el('div', { className: 'template-day-row' }, [
          el('span', { className: 'template-day-name', text: getDayLabel(dayId, lang) }),
          el('span', { className: 'template-day-focus', text: lang === 'en' ? info.focusEn : info.focusAr }),
          el('span', { className: 'template-day-count', text: formatExerciseCount(info.items.length, lang) })
        ])
      );

      return el('article', { className: 'template-card', dataset: { templateId: tpl.id } }, [
        el('div', { className: 'template-card-top' }, [
          el('div', { className: 'template-badges' }, [
            el('span', {
              className: tpl.mode === 'home' ? 'tag tag-success' : 'tag tag-accent',
              text: t(lang, tpl.mode === 'home' ? 'planner.modeHomeBadge' : 'planner.modeGymBadge')
            }),
            el('span', {
              className: 'tag tabular-nums',
              text: t(lang, 'planner.daysPerWeek', { count: tpl.daysPerWeek })
            }),
            el('span', {
              className: 'tag',
              text: lang === 'en' ? tpl.levelEn : tpl.levelAr
            })
          ]),
          el('h3', { className: 'template-title', text: lang === 'en' ? tpl.titleEn : tpl.titleAr }),
          el('p', { className: 'template-desc', text: lang === 'en' ? tpl.descEn : tpl.descAr }),
          el('div', { className: 'template-schedule' }, scheduleRows)
        ]),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-block',
          dataset: { applyTemplate: tpl.id },
          onClick: () => requestApplyTemplate(tpl.id)
        }, [svgIcon('sparkles', 17), el('span', { text: t(lang, 'planner.applyPlan') })])
      ]);
    }));

    wrap.appendChild(grid);
    return wrap;
  }

  function render() {
    if (suppressNextWeekRender) return;
    clearNode(container);

    const { lang } = store.getPrefs();
    const stats = store.getWeekStats();
    const todayId = getTodayDayId();

    const wrap = el('div', { className: 'container animate-in' });

    const tabs = el('div', { className: 'segmented', role: 'tablist' }, [
      { id: 'day', key: 'planner.tabDay', icon: 'calendar' },
      { id: 'week', key: 'planner.tabWeek', icon: 'layers' },
      { id: 'templates', key: 'planner.tabTemplates', icon: 'sparkles' }
    ].map((tabItem) =>
      el('button', {
        type: 'button',
        id: `planner-tab-${tabItem.id}`,
        className: ui.tab === tabItem.id ? 'segmented-btn is-active' : 'segmented-btn',
        role: 'tab',
        'aria-selected': ui.tab === tabItem.id ? 'true' : 'false',
        onClick: () => {
          ui.tab = tabItem.id;
          ui.confirmClearDay = false;
          render();
        }
      }, [svgIcon(tabItem.icon, 15), el('span', { text: t(lang, tabItem.key) })])
    ));

    wrap.appendChild(el('div', { className: 'view-header' }, [
      el('div', { className: 'view-header-copy' }, [
        el('h1', { className: 'page-heading', text: t(lang, 'planner.title') }),
        el('p', { className: 'page-lead', text: t(lang, 'planner.subtitle') })
      ]),
      tabs
    ]));

    if (!store.isPersisted()) {
      wrap.appendChild(el('div', { className: 'confirm-bar', role: 'status' }, [
        el('span', { text: t(lang, 'planner.storageNotice') })
      ]));
    }

    summaryExEl = el('span', { className: 'metric-value tabular-nums', text: String(stats.totalExercises) });
    summarySetsEl = el('span', { className: 'metric-value tabular-nums', text: String(stats.totalSets) });
    summaryDaysEl = el('span', { className: 'metric-value tabular-nums is-accent' }, [
      String(stats.activeDays),
      el('span', { className: 'metric-denom', text: '/7' })
    ]);

    wrap.appendChild(el('div', { className: 'planner-summary-grid' }, [
      el('div', { className: 'planner-summary-card' }, [
        el('span', { className: 'metric-label', text: t(lang, 'planner.totalExercises') }),
        summaryExEl
      ]),
      el('div', { className: 'planner-summary-card' }, [
        el('span', { className: 'metric-label', text: t(lang, 'planner.totalSets') }),
        summarySetsEl
      ]),
      el('div', { className: 'planner-summary-card' }, [
        el('span', { className: 'metric-label', text: t(lang, 'planner.activeDays') }),
        summaryDaysEl
      ])
    ]));

    if (ui.tab === 'day') {
      wrap.appendChild(buildDayView(lang, stats, todayId));
    } else if (ui.tab === 'week') {
      wrap.appendChild(buildWeekMatrix(lang, stats, todayId));
    } else {
      wrap.appendChild(buildTemplatesGallery(lang));
    }

    container.appendChild(wrap);
  }

  return {
    render,
    setOptions,
    requestApplyTemplate
  };
}
