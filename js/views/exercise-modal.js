// Drag-to-Dismiss iOS Liquid Glass Exercise Detail & Quick-Add Bottom Sheet

import { DAYS, t, getDayLabel } from '../i18n.js';
import { translateMuscle, translateEquipment, getExerciseById } from '../data/exercises.js';
import { getTodayDayId } from '../store.js';
import { el, clearNode, svgIcon, populateMediaStage, attachSheetSwipeToClose } from '../icons.js';
import { hapticTap } from '../pwa.js';

const REPS_PRESETS = ['8', '10', '8-12', '12-15', '30s'];

export function createExerciseModal({ root, store, showToast }) {
  let activeExercise = null;
  let selectedDayId = getTodayDayId();
  let setsVal = 3;
  let repsVal = '10';
  let readOnlyMode = false;
  let lastFocused = null;
  let addedTimer = null;

  function isOpen() {
    return Boolean(activeExercise);
  }

  function close() {
    if (!activeExercise) return;
    clearTimeout(addedTimer);
    activeExercise = null;
    clearNode(root);
    document.body.classList.remove('modal-open');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
      lastFocused = null;
    }
  }

  function open(exerciseInput, { focusAdd = false, defaultDayId = null, readOnly = false } = {}) {
    const id = exerciseInput?.id || exerciseInput?.exerciseId;
    const canonical = id ? getExerciseById(id) : null;
    const exercise = canonical ? { ...canonical, ...exerciseInput, id: canonical.id } : exerciseInput;
    if (!exercise) return;

    lastFocused = document.activeElement;
    activeExercise = exercise;
    selectedDayId = defaultDayId || getTodayDayId();
    setsVal = 3;
    repsVal = '10';
    readOnlyMode = Boolean(readOnly);

    render({ focusAdd });
    document.body.classList.add('modal-open');
  }

  function render() {
    clearNode(root);
    if (!activeExercise) return;

    const { lang } = store.getPrefs();
    const ex = activeExercise;
    const schedDays = store.getExerciseDays(ex.id);
    const schedText = schedDays.map((d) => getDayLabel(d, lang, true)).join(lang === 'ar' ? '، ' : ', ');

    const stage = el('div', { className: 'media-stage' });
    populateMediaStage(stage, {
      gifUrl: ex.gifUrl,
      alt: ex.name,
      groupId: ex.groupId,
      fallbackLabel: t(lang, 'exercises.fallbackCaption')
    });

    const targetText = (ex.targetMuscles || []).map((m) => translateMuscle(m, lang)).join(', ') || '—';
    const equipText = (ex.equipments || []).map((eq) => translateEquipment(eq, lang)).join(', ') || '—';
    const coaching = lang === 'en' ? (ex.descriptionEn || ex.descriptionAr || '') : (ex.descriptionAr || ex.descriptionEn || '');

    let addBlock = null;
    if (!readOnlyMode) {
      const repsInput = el('input', {
        type: 'text',
        className: 'stepper-input tabular-nums',
        style: 'width:76px;',
        value: repsVal,
        onChange: (ev) => {
          repsVal = ev.target.value.trim() || '10';
        }
      });

      addBlock = el('div', { className: 'glass-subcard', style: 'padding:14px;margin-top:14px;' }, [
        el('div', { className: 'section-bar-title', style: 'font-size:0.88rem;', text: t(lang, 'modal.addTitle') }),
        el('div', { className: 'modal-days-grid', role: 'radiogroup' }, DAYS.map((day) => {
          const selected = day.id === selectedDayId;
          return el('button', {
            type: 'button',
            className: selected ? 'modal-day-btn is-selected' : 'modal-day-btn',
            role: 'radio',
            'aria-checked': selected ? 'true' : 'false',
            text: getDayLabel(day.id, lang, true),
            onClick: () => {
              hapticTap(8);
              selectedDayId = day.id;
              render();
            }
          });
        })),
        el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;' }, [
          el('div', { className: 'stepper-group' }, [
            el('span', { className: 'page-sub', style: 'margin:0;padding-inline:4px;', text: t(lang, 'modal.sets') }),
            el('button', {
              type: 'button',
              className: 'stepper-mini-btn',
              text: '−',
              onClick: () => {
                setsVal = Math.max(1, setsVal - 1);
                render();
              }
            }),
            el('span', { className: 'tabular-nums', style: 'font-weight:800;min-width:26px;text-align:center;', text: String(setsVal) }),
            el('button', {
              type: 'button',
              className: 'stepper-mini-btn',
              text: '+',
              onClick: () => {
                setsVal = Math.min(20, setsVal + 1);
                render();
              }
            })
          ]),
          el('div', { className: 'stepper-group' }, [
            el('span', { className: 'page-sub', style: 'margin:0;padding-inline:4px;', text: t(lang, 'modal.reps') }),
            repsInput
          ])
        ]),
        el('div', { className: 'reps-presets-row' }, REPS_PRESETS.map((preset) =>
          el('button', {
            type: 'button',
            className: repsVal === preset ? 'mini-day-chip is-active' : 'mini-day-chip',
            text: preset,
            onClick: () => {
              repsVal = preset;
              render();
            }
          })
        )),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-block',
          style: 'margin-top:14px;',
          text: t(lang, 'modal.addBtn'),
          onClick: () => {
            hapticTap(16);
            store.addExercise(selectedDayId, ex, { sets: setsVal, reps: repsVal });
            showToast(t(lang, 'toast.added', { day: getDayLabel(selectedDayId, lang) }));
            close();
          }
        })
      ]);
    }

    const panel = el('div', {
      className: 'sheet-panel',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'exercise-modal-title'
    }, [
      el('div', { className: 'sheet-grab-bar', 'aria-hidden': 'true' }),
      el('div', { className: 'sheet-head' }, [
        el('div', { style: 'min-width:0;' }, [
          el('h2', {
            id: 'exercise-modal-title',
            className: 'page-title',
            style: 'font-size:1.2rem;',
            text: lang === 'ar' ? (ex.nameAr || ex.name) : ex.name
          }),
          lang === 'ar' && ex.name
            ? el('p', { className: 'page-sub font-en', text: ex.name })
            : null
        ]),
        el('button', {
          type: 'button',
          className: 'icon-btn',
          'aria-label': t(lang, 'a11y.close'),
          onClick: close
        }, svgIcon('close', 18))
      ]),
      stage,
      schedDays.length
        ? el('div', { style: 'margin-top:12px;' }, [
            el('span', { className: 'tag tag-emerald' }, [
              svgIcon('check', 13),
              el('span', { text: t(lang, 'modal.scheduledIn', { days: schedText }) })
            ])
          ])
        : null,
      el('dl', { className: 'modal-details-grid' }, [
        el('div', { className: 'detail-box' }, [
          el('dt', { text: t(lang, 'modal.targetMuscle') }),
          el('dd', { text: targetText })
        ]),
        el('div', { className: 'detail-box' }, [
          el('dt', { text: t(lang, 'modal.equipment') }),
          el('dd', { text: equipText })
        ])
      ]),
      coaching
        ? el('div', { className: 'glass-subcard', style: 'padding:14px;' }, [
            el('div', { className: 'section-bar-title', style: 'font-size:0.86rem;margin-bottom:6px;', text: t(lang, 'modal.coachingTitle') }),
            el('p', { style: 'font-size:0.84rem;color:var(--text-secondary);line-height:1.6;', text: coaching })
          ])
        : null,
      addBlock
    ]);

    const backdrop = el('div', { className: 'sheet-backdrop' }, panel);
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) close();
    });
    attachSheetSwipeToClose(panel, close);
    root.appendChild(backdrop);
  }

  return {
    open,
    close,
    isOpen,
    rerender: () => { if (activeExercise) render(); }
  };
}
