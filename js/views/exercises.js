// Inline Exercise Library Explorer — Bilingual Search, Muscle Strip, Equipment Pills & Card Grid

import { t, getDayLabel, formatExerciseCount } from '../i18n.js';
import {
  MUSCLE_GROUPS,
  EQUIPMENT_FILTERS,
  getExercises,
  getGroupCounts,
  translateEquipment,
  translateMuscle
} from '../data/exercises.js';
import { el, clearNode, svgIcon, muscleEmblem, populateMediaStage } from '../icons.js';

export function createExercisesView({ container, store, openExerciseModal }) {
  const ui = {
    mode: 'gym',
    groupId: 'all',
    equipment: '',
    query: ''
  };

  let gridEl = null;
  let resultsMetaEl = null;
  let clearSearchBtn = null;
  let searchInputEl = null;
  let muscleStripEl = null;
  let equipRowEl = null;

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
      gridEl.appendChild(el('div', { className: 'empty-state' }, [
        el('div', { className: 'empty-state-icon' }, svgIcon('search', 24)),
        el('h3', { className: 'empty-state-title', text: t(lang, 'exercises.emptyTitle') }),
        el('p', { className: 'empty-state-desc', text: t(lang, 'exercises.emptyDesc') }),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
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
      const schedDays = store.getExerciseDays(ex.id);
      const isSched = schedDays.length > 0;
      const daysText = schedDays.slice(0, 2).map((d) => getDayLabel(d, lang, true)).join(lang === 'ar' ? '، ' : ', ') +
        (schedDays.length > 2 ? ` +${schedDays.length - 2}` : '');

      const stage = el('div', { className: 'media-stage' });
      populateMediaStage(stage, {
        gifUrl: ex.gifUrl,
        alt: ex.name,
        groupId: ex.groupId,
        fallbackLabel: t(lang, 'exercises.fallbackCaption')
      });

      const primaryTitle = lang === 'en' ? ex.name : ex.name;
      const secondaryTitle = lang === 'en' ? '' : ex.nameAr;

      const card = el('article', {
        className: 'exercise-card stagger-item',
        style: `animation-delay:${Math.min(idx, 10) * 32}ms;`,
        dataset: { exerciseId: ex.id }
      }, [
        el('button', {
          type: 'button',
          className: 'exercise-card-trigger',
          onClick: () => openExerciseModal(ex, { focusAdd: false })
        }, [
          stage,
          el('div', { className: 'exercise-card-body' }, [
            el('h3', { className: 'exercise-title-en', text: primaryTitle }),
            secondaryTitle && secondaryTitle !== primaryTitle
              ? el('span', { className: 'exercise-title-ar', text: secondaryTitle })
              : null,
            el('div', { className: 'exercise-tags' }, [
              ex.equipments[0]
                ? el('span', { className: 'tag tag-accent', text: translateEquipment(ex.equipments[0], lang) })
                : null,
              ex.targetMuscles[0]
                ? el('span', { className: 'tag', text: translateMuscle(ex.targetMuscles[0], lang) })
                : null
            ])
          ])
        ]),
        el('div', { className: 'exercise-card-footer' }, [
          isSched
            ? el('span', { className: 'tag tag-success' }, [
                svgIcon('check', 13),
                el('span', { text: t(lang, 'exercises.inSchedule', { days: daysText }) })
              ])
            : el('span', { className: 'results-meta', text: t(lang, 'exercises.tapDetails') }),
          el('button', {
            type: 'button',
            className: isSched ? 'quick-add-btn is-scheduled' : 'quick-add-btn',
            'aria-label': `${t(lang, 'modal.addBtn')}: ${ex.name}`,
            onClick: (ev) => {
              ev.stopPropagation();
              openExerciseModal(ex, { focusAdd: true });
            }
          }, svgIcon(isSched ? 'check' : 'plus', 18))
        ])
      ]);

      frag.appendChild(card);
    });

    gridEl.appendChild(frag);
  }

  function renderFull() {
    clearNode(container);
    const { lang } = store.getPrefs();
    const counts = getGroupCounts(ui.mode);

    const wrap = el('div', { className: 'container animate-in' });

    // Header + Gym/Home Toggle
    const modeSwitch = el('div', { className: 'segmented', role: 'tablist', 'aria-label': 'Mode' }, [
      el('button', {
        type: 'button',
        id: 'mode-gym-btn',
        className: ui.mode === 'gym' ? 'segmented-btn is-active' : 'segmented-btn',
        role: 'tab',
        'aria-selected': ui.mode === 'gym' ? 'true' : 'false',
        onClick: () => {
          if (ui.mode === 'gym') return;
          ui.mode = 'gym';
          renderFull();
        }
      }, [svgIcon('dumbbell', 16), el('span', { text: t(lang, 'exercises.modeGym') })]),
      el('button', {
        type: 'button',
        id: 'mode-home-btn',
        className: ui.mode === 'home' ? 'segmented-btn is-active' : 'segmented-btn',
        role: 'tab',
        'aria-selected': ui.mode === 'home' ? 'true' : 'false',
        onClick: () => {
          if (ui.mode === 'home') return;
          ui.mode = 'home';
          ui.equipment = '';
          renderFull();
        }
      }, [svgIcon('home', 16), el('span', { text: t(lang, 'exercises.modeHome') })])
    ]);

    wrap.appendChild(el('div', { className: 'view-header' }, [
      el('div', { className: 'view-header-copy' }, [
        el('h1', { className: 'page-heading', text: t(lang, 'exercises.title') }),
        el('p', { className: 'page-lead', text: t(lang, 'exercises.subtitle') })
      ]),
      modeSwitch
    ]));

    // Search Input (remains mounted while typing!)
    clearSearchBtn = el('button', {
      type: 'button',
      id: 'exercises-clear-search',
      className: 'icon-btn',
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
    }, svgIcon('close', 16));

    searchInputEl = el('input', {
      type: 'search',
      id: 'exercises-search-input',
      className: 'search-box-input',
      value: ui.query,
      placeholder: t(lang, 'exercises.searchPlaceholder'),
      autocomplete: 'off',
      onInput: (ev) => {
        ui.query = ev.target.value;
        clearSearchBtn.hidden = !ui.query.length;
        renderResultsOnly();
      }
    });

    const searchBox = el('div', { className: 'search-box', role: 'search' }, [
      el('span', { className: 'search-box-icon' }, svgIcon('search', 18)),
      searchInputEl,
      clearSearchBtn
    ]);

    // Muscle Filter Strip
    const muscleItems = [
      { id: 'all', label: t(lang, 'exercises.allMuscles'), count: counts.all }
    ].concat(
      MUSCLE_GROUPS.map((g) => ({
        id: g.id,
        label: lang === 'en' ? g.labelEn : g.labelAr,
        count: counts[g.id] || 0
      }))
    );

    muscleStripEl = el('div', { className: 'muscle-strip', role: 'tablist' }, muscleItems.map((m) =>
      el('button', {
        type: 'button',
        className: ui.groupId === m.id ? 'muscle-pill is-active' : 'muscle-pill',
        role: 'tab',
        'aria-selected': ui.groupId === m.id ? 'true' : 'false',
        dataset: { groupId: m.id },
        onClick: () => {
          ui.groupId = m.id;
          muscleStripEl.querySelectorAll('.muscle-pill').forEach((btn) => {
            const active = btn.dataset.groupId === m.id;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          renderResultsOnly();
        }
      }, [
        el('span', { className: 'muscle-pill-icon' }, muscleEmblem(m.id, 15)),
        el('span', { text: m.label }),
        el('span', { className: 'muscle-pill-count', text: String(m.count) })
      ])
    ));

    // Equipment Filters & Result Counter
    resultsMetaEl = el('span', { className: 'results-meta', id: 'exercises-results-meta' });

    equipRowEl = ui.mode === 'gym'
      ? el('div', { className: 'chip-row', role: 'tablist' }, EQUIPMENT_FILTERS.map((f) =>
          el('button', {
            type: 'button',
            className: ui.equipment === f.id ? 'filter-chip is-active' : 'filter-chip',
            dataset: { equipId: f.id },
            text: lang === 'en' ? f.labelEn : f.labelAr,
            onClick: () => {
              ui.equipment = f.id;
              equipRowEl.querySelectorAll('.filter-chip').forEach((chip) => {
                chip.classList.toggle('is-active', chip.dataset.equipId === f.id);
              });
              renderResultsOnly();
            }
          })
        ))
      : el('div');

    wrap.appendChild(el('div', { className: 'explorer-toolbar' }, [
      searchBox,
      muscleStripEl,
      el('div', { className: 'equipment-strip' }, [equipRowEl, resultsMetaEl])
    ]));

    gridEl = el('div', { className: 'exercise-grid', id: 'exercises-grid' });
    wrap.appendChild(gridEl);
    container.appendChild(wrap);

    renderResultsOnly();
  }

  function setOptions({ groupId } = {}) {
    if (groupId) {
      ui.groupId = groupId;
      ui.query = '';
    }
  }

  return {
    render: renderFull,
    refreshBadges: renderResultsOnly,
    setOptions
  };
}
