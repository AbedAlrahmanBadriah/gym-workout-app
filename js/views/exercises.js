// Exercises Library View — Liquid Glass Search, Sliding Gym/Home Segment,
// Muscle Filter Pills & 1-Tap Quick-Add to Target Day

import { DAYS, t, getDayLabel, formatExerciseCount } from '../i18n.js';
import {
  MUSCLE_GROUPS,
  EQUIPMENT_FILTERS,
  getExercises,
  getGroupCounts,
  translateEquipment,
  translateMuscle
} from '../data/exercises.js';
import { getTodayDayId } from '../store.js';
import { el, clearNode, svgIcon, populateMediaStage } from '../icons.js';
import { hapticTap } from '../pwa.js';

export function createExercisesView({ container, store, openExerciseModal, showToast }) {
  const ui = {
    mode: 'gym',
    groupId: 'all',
    equipment: '',
    query: '',
    targetDayId: getTodayDayId()
  };

  let gridEl = null;
  let resultsMetaEl = null;
  let clearSearchBtn = null;
  let searchInputEl = null;
  let segmentWrap = null;
  let segmentThumb = null;

  function syncSegmentThumb() {
    if (!segmentWrap || !segmentThumb) return;
    const active = segmentWrap.querySelector('.segment-btn.is-active');
    if (!active) return;
    requestAnimationFrame(() => {
      segmentThumb.style.width = `${active.offsetWidth}px`;
      segmentThumb.style.transform = `translateX(${active.offsetLeft}px)`;
    });
  }

  function buildQuickAddBtn(ex, lang) {
    const schedDays = store.getExerciseDays(ex.id);
    const inTarget = schedDays.includes(ui.targetDayId);
    const isSched = schedDays.length > 0;
    const labelDay = inTarget
      ? getDayLabel(ui.targetDayId, lang, true)
      : (isSched ? getDayLabel(schedDays[0], lang, true) : '');

    return el('button', {
      type: 'button',
      className: isSched ? 'quick-add-btn is-scheduled' : 'quick-add-btn',
      'aria-label': t(lang, 'modal.addBtn'),
      onClick: (ev) => {
        ev.stopPropagation();
        hapticTap(14);
        store.addExercise(ui.targetDayId, ex, { sets: 3, reps: '10' });
        if (showToast) {
          showToast(t(lang, 'exercises.quickAdded', { day: getDayLabel(ui.targetDayId, lang) }));
        }
        refreshBadges();
      }
    }, isSched
      ? [svgIcon('check', 13), el('span', { text: labelDay })]
      : [svgIcon('plus', 16)]
    );
  }

  function renderResultsOnly() {
    if (!gridEl) return;
    const { lang } = store.getPrefs();
    const list = getExercises({
      mode: ui.mode,
      groupId: ui.groupId,
      equipment: ui.equipment,
      query: ui.query
    });

    if (resultsMetaEl) {
      resultsMetaEl.textContent = t(lang, 'exercises.resultsCount', {
        count: formatExerciseCount(list.length, lang)
      });
    }

    clearNode(gridEl);

    if (!list.length) {
      gridEl.style.display = 'block';
      gridEl.appendChild(el('div', { className: 'glass-card empty-state' }, [
        el('div', { className: 'empty-state-icon' }, svgIcon('search', 22)),
        el('h3', { className: 'section-bar-title', text: t(lang, 'exercises.emptyTitle') }),
        el('p', { className: 'page-sub', text: t(lang, 'exercises.emptyDesc') }),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-sm',
          text: t(lang, 'exercises.resetFilters'),
          onClick: () => {
            ui.groupId = 'all';
            ui.equipment = '';
            ui.query = '';
            renderFull();
          }
        })
      ]));
      return;
    }

    gridEl.style.display = '';
    const frag = document.createDocumentFragment();

    list.forEach((ex, idx) => {
      const thumb = el('div', { className: 'exercise-thumb' });
      populateMediaStage(thumb, {
        gifUrl: ex.gifUrl,
        alt: ex.name,
        groupId: ex.groupId,
        compact: true
      });

      const primary = lang === 'ar' ? (ex.nameAr || ex.name) : ex.name;
      const secondary = lang === 'ar' ? ex.name : '';

      const card = el('article', {
        className: 'glass-card exercise-card stagger-item',
        style: `animation-delay:${Math.min(idx, 10) * 24}ms;`,
        dataset: { exerciseId: ex.id }
      }, [
        el('button', {
          type: 'button',
          className: 'exercise-card-main',
          onClick: () => {
            hapticTap(10);
            openExerciseModal(ex, { focusAdd: false, defaultDayId: ui.targetDayId });
          }
        }, [
          thumb,
          el('div', { className: 'exercise-copy' }, [
            el('div', { className: 'exercise-title-primary', text: primary }),
            secondary && secondary !== primary
              ? el('div', { className: 'exercise-title-secondary font-en', text: secondary })
              : null,
            el('div', { className: 'exercise-meta-line' }, [
              ex.targetMuscles[0]
                ? el('span', { className: 'tag tag-azure', text: translateMuscle(ex.targetMuscles[0], lang) })
                : null,
              ex.equipments[0]
                ? el('span', { className: 'tag', text: translateEquipment(ex.equipments[0], lang) })
                : null
            ])
          ])
        ]),
        buildQuickAddBtn(ex, lang)
      ]);

      frag.appendChild(card);
    });

    gridEl.appendChild(frag);
  }

  function refreshBadges() {
    if (!gridEl) return;
    const { lang } = store.getPrefs();
    gridEl.querySelectorAll('.exercise-card').forEach((card) => {
      const exId = card.dataset.exerciseId;
      const oldBtn = card.querySelector('.quick-add-btn');
      if (!exId || !oldBtn) return;
      const schedDays = store.getExerciseDays(exId);
      const isSched = schedDays.length > 0;
      const inTarget = schedDays.includes(ui.targetDayId);
      const labelDay = inTarget
        ? getDayLabel(ui.targetDayId, lang, true)
        : (isSched ? getDayLabel(schedDays[0], lang, true) : '');

      oldBtn.className = isSched ? 'quick-add-btn is-scheduled check-pop' : 'quick-add-btn';
      clearNode(oldBtn);
      if (isSched) {
        oldBtn.appendChild(svgIcon('check', 13));
        oldBtn.appendChild(el('span', { text: labelDay }));
      } else {
        oldBtn.appendChild(svgIcon('plus', 16));
      }
    });
  }

  function renderFull() {
    clearNode(container);
    const { lang } = store.getPrefs();
    const counts = getGroupCounts(ui.mode);

    const wrap = el('div', { className: 'container' });

    // Top Header + Sliding Gym/Home Segment Control
    segmentThumb = el('span', { className: 'segment-thumb', 'aria-hidden': 'true' });
    segmentWrap = el('div', { className: 'segment-control', role: 'tablist' }, [
      segmentThumb,
      el('button', {
        type: 'button',
        className: ui.mode === 'gym' ? 'segment-btn is-active' : 'segment-btn',
        role: 'tab',
        'aria-selected': ui.mode === 'gym' ? 'true' : 'false',
        text: t(lang, 'exercises.modeGym'),
        onClick: () => {
          if (ui.mode === 'gym') return;
          hapticTap(10);
          ui.mode = 'gym';
          ui.equipment = '';
          renderFull();
        }
      }),
      el('button', {
        type: 'button',
        className: ui.mode === 'home' ? 'segment-btn is-active' : 'segment-btn',
        role: 'tab',
        'aria-selected': ui.mode === 'home' ? 'true' : 'false',
        text: t(lang, 'exercises.modeHome'),
        onClick: () => {
          if (ui.mode === 'home') return;
          hapticTap(10);
          ui.mode = 'home';
          ui.equipment = '';
          renderFull();
        }
      })
    ]);

    resultsMetaEl = el('p', { className: 'page-sub' });

    wrap.appendChild(el('div', { className: 'page-head stagger-item stagger-1' }, [
      el('div', {}, [
        el('h1', { className: 'page-title', text: t(lang, 'exercises.title') }),
        resultsMetaEl
      ]),
      segmentWrap
    ]));

    // Search Bar
    clearSearchBtn = el('button', {
      type: 'button',
      className: 'icon-btn',
      style: 'width:28px;height:28px;',
      'aria-label': t(lang, 'exercises.clearSearch'),
      hidden: !ui.query,
      onClick: () => {
        ui.query = '';
        if (searchInputEl) {
          searchInputEl.value = '';
          searchInputEl.focus();
        }
        clearSearchBtn.hidden = true;
        renderResultsOnly();
      }
    }, svgIcon('close', 14));

    searchInputEl = el('input', {
      type: 'search',
      id: 'exercises-search-input',
      className: 'search-input',
      value: ui.query,
      placeholder: t(lang, 'exercises.searchPlaceholder'),
      onInput: (ev) => {
        ui.query = ev.target.value;
        clearSearchBtn.hidden = !ui.query;
        renderResultsOnly();
      }
    });

    wrap.appendChild(el('div', { className: 'search-glass stagger-item stagger-2' }, [
      svgIcon('search', 18),
      searchInputEl,
      clearSearchBtn
    ]));

    // Muscle Filter Pills
    const muscleItems = [
      { id: 'all', label: t(lang, 'exercises.allMuscles'), count: counts.all || 0 },
      ...MUSCLE_GROUPS.map((g) => ({
        id: g.id,
        label: lang === 'en' ? g.labelEn : g.labelAr,
        count: counts[g.id] || 0
      }))
    ];

    wrap.appendChild(el('div', { className: 'filter-rail stagger-item stagger-2' }, muscleItems.map((m) =>
      el('button', {
        type: 'button',
        className: ui.groupId === m.id ? 'filter-pill is-active' : 'filter-pill',
        onClick: () => {
          hapticTap(8);
          ui.groupId = m.id;
          renderFull();
        }
      }, [
        el('span', { text: m.label }),
        el('span', { className: 'filter-pill-count tabular-nums', text: String(m.count) })
      ])
    )));

    // Equipment filter row (Gym mode only)
    if (ui.mode === 'gym') {
      wrap.appendChild(el('div', { className: 'filter-rail stagger-item stagger-3', style: 'margin-top:-2px;' }, EQUIPMENT_FILTERS.map((eq) =>
        el('button', {
          type: 'button',
          className: ui.equipment === eq.id ? 'filter-pill is-active' : 'filter-pill',
          style: 'padding:6px 12px;font-size:0.74rem;',
          text: lang === 'en' ? eq.labelEn : eq.labelAr,
          onClick: () => {
            hapticTap(8);
            ui.equipment = eq.id;
            renderFull();
          }
        })
      )));
    }

    // 1-Tap Quick-Add Target Day Selector Bar
    wrap.appendChild(el('div', { className: 'glass-subcard quick-target-bar stagger-item stagger-3' }, [
      el('span', { className: 'page-sub', style: 'margin:0;white-space:nowrap;', text: t(lang, 'exercises.quickTarget') }),
      el('div', { className: 'quick-target-days' }, DAYS.map((day) =>
        el('button', {
          type: 'button',
          className: ui.targetDayId === day.id ? 'mini-day-chip is-active' : 'mini-day-chip',
          text: getDayLabel(day.id, lang, true),
          onClick: () => {
            hapticTap(8);
            ui.targetDayId = day.id;
            renderFull();
          }
        })
      ))
    ]));

    // Results Grid
    gridEl = el('div', { className: 'exercises-grid', id: 'exercises-grid' });
    wrap.appendChild(gridEl);

    container.appendChild(wrap);
    renderResultsOnly();
    syncSegmentThumb();
  }

  function setOptions({ groupId, dayId } = {}) {
    if (groupId) ui.groupId = groupId;
    if (dayId) ui.targetDayId = dayId;
  }

  return {
    render: renderFull,
    refreshBadges,
    setOptions
  };
}
