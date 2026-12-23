// Accessible Split-View Exercise Detail & Quick-Add Modal

import { DAYS, t, getDayLabel } from '../i18n.js';
import { translateMuscle, translateEquipment, getExerciseById } from '../data/exercises.js';
import { getTodayDayId } from '../store.js';
import { el, clearNode, svgIcon, populateMediaStage } from '../icons.js';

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

  function render({ focusAdd = false } = {}) {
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

    const closeBtn = el('button', {
      type: 'button',
      className: 'icon-btn',
      'aria-label': t(lang, 'a11y.close'),
      onClick: close
    }, svgIcon('close', 20));

    const targetText = (ex.targetMuscles || []).map((m) => translateMuscle(m, lang)).join(', ') || '—';
    const equipText = (ex.equipments || []).map((eq) => translateEquipment(eq, lang)).join(', ') || '—';

    const metaCol = el('div', { style: 'display:flex;flex-direction:column;gap:12px;' }, [
      el('div', { style: 'display:flex;flex-direction:column;gap:4px;' }, [
        el('h2', {
          id: 'exercise-modal-title',
          className: 'section-title font-en',
          style: 'font-size:1.25rem;text-align:start;',
          text: ex.name
        }),
        ex.nameAr && ex.nameAr !== ex.name
          ? el('p', { className: 'card-subtitle', text: ex.nameAr })
          : null
      ]),
      schedDays.length
        ? el('span', { className: 'tag tag-success', style: 'align-self:flex-start;' }, [
            svgIcon('check', 13),
            el('span', { text: t(lang, 'modal.scheduledIn', { days: schedText }) })
          ])
        : null,
      el('dl', { className: 'modal-details-grid' }, [
        el('div', { className: 'detail-item' }, [
          el('dt', { text: t(lang, 'modal.targetMuscle') }),
          el('dd', { text: targetText })
        ]),
        el('div', { className: 'detail-item' }, [
          el('dt', { text: t(lang, 'modal.equipment') }),
          el('dd', { text: equipText })
        ])
      ])
    ]);

    let addSection = null;
    let submitBtnRef = null;

    if (!readOnlyMode) {
      const dayButtons = DAYS.map((day) => {
        const selected = day.id === selectedDayId;
        return el('button', {
          type: 'button',
          className: selected ? 'modal-day-btn is-selected' : 'modal-day-btn',
          role: 'radio',
          'aria-checked': selected ? 'true' : 'false',
          text: getDayLabel(day.id, lang, true),
          onClick: () => {
            selectedDayId = day.id;
            render();
          }
        });
      });

      const setsInput = el('input', {
        type: 'number',
        id: 'modal-sets-input',
        className: 'stepper-input tabular-nums',
        min: '1',
        max: '20',
        value: String(setsVal),
        inputmode: 'numeric',
        onChange: (ev) => {
          const parsed = Math.max(1, Math.min(20, parseInt(ev.target.value, 10) || 3));
          setsVal = parsed;
          ev.target.value = String(parsed);
        }
      });

      const repsInput = el('input', {
        type: 'text',
        id: 'modal-reps-input',
        className: 'input-field tabular-nums',
        style: 'width:130px;text-align:center;font-weight:600;',
        dir: 'ltr',
        value: repsVal,
        maxlength: '20',
        onInput: (ev) => {
          repsVal = ev.target.value;
        }
      });

      const presetRow = el('div', { className: 'reps-presets' }, REPS_PRESETS.map((preset) =>
        el('button', {
          type: 'button',
          className: repsVal === preset ? 'filter-chip is-active tabular-nums' : 'filter-chip tabular-nums',
          text: preset,
          onClick: () => {
            repsVal = preset;
            repsInput.value = preset;
            presetRow.querySelectorAll('.filter-chip').forEach((chip) => {
              chip.classList.toggle('is-active', chip.textContent === preset);
            });
          }
        })
      ));

      submitBtnRef = el('button', {
        type: 'submit',
        id: 'modal-add-submit',
        className: 'btn btn-primary btn-block'
      }, [
        svgIcon('plus', 18),
        el('span', { text: t(lang, 'modal.addBtn') })
      ]);

      const form = el('form', {
        style: 'display:flex;flex-direction:column;gap:14px;',
        onSubmit: (ev) => {
          ev.preventDefault();
          const finalSets = Math.max(1, Math.min(20, parseInt(setsInput.value, 10) || 3));
          const finalReps = (repsInput.value || '').trim() || '10';
          setsVal = finalSets;
          repsVal = finalReps;
          store.addExercise(selectedDayId, ex, { sets: finalSets, reps: finalReps });

          const dayName = getDayLabel(selectedDayId, lang);
          showToast(t(lang, 'toast.added', { day: dayName }));

          if (submitBtnRef) {
            submitBtnRef.className = 'btn btn-success btn-block';
            clearNode(submitBtnRef);
            submitBtnRef.appendChild(svgIcon('check', 18));
            submitBtnRef.appendChild(el('span', { text: t(lang, 'modal.addedBtn') }));
            clearTimeout(addedTimer);
            addedTimer = setTimeout(() => {
              if (activeExercise) render();
            }, 1100);
          }
        }
      }, [
        el('div', { className: 'field-stack' }, [
          el('span', { className: 'field-caption', text: t(lang, 'modal.chooseDay') }),
          el('div', { className: 'modal-day-grid', role: 'radiogroup' }, dayButtons)
        ]),
        el('div', { className: 'modal-form-row' }, [
          el('div', { className: 'field-stack' }, [
            el('label', { for: 'modal-sets-input', className: 'field-caption', text: t(lang, 'modal.sets') }),
            el('div', { className: 'stepper' }, [
              el('button', {
                type: 'button',
                className: 'stepper-btn',
                'aria-label': '-',
                onClick: () => {
                  setsVal = Math.max(1, setsVal - 1);
                  setsInput.value = String(setsVal);
                }
              }, svgIcon('minus', 15)),
              setsInput,
              el('button', {
                type: 'button',
                className: 'stepper-btn',
                'aria-label': '+',
                onClick: () => {
                  setsVal = Math.min(20, setsVal + 1);
                  setsInput.value = String(setsVal);
                }
              }, svgIcon('plus', 15))
            ])
          ]),
          el('div', { className: 'field-stack', style: 'flex:1;min-width:140px;' }, [
            el('label', { for: 'modal-reps-input', className: 'field-caption', text: t(lang, 'modal.reps') }),
            repsInput
          ])
        ]),
        presetRow,
        submitBtnRef
      ]);

      addSection = el('section', { className: 'modal-add-box', id: 'modal-add-box' }, [
        el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;' }, [
          el('h3', { className: 'section-title', style: 'font-size:0.96rem;', text: t(lang, 'modal.addTitle') })
        ]),
        form
      ]);
    }

    const coachingText = lang === 'en'
      ? (ex.descriptionEn || ex.descriptionAr || '')
      : (ex.descriptionAr || ex.descriptionEn || '');

    const coachingSection = el('section', { style: 'display:flex;flex-direction:column;gap:8px;' }, [
      el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;' }, [
        el('h3', { className: 'section-title', style: 'font-size:0.96rem;', text: t(lang, 'modal.coachingTitle') }),
        el('span', { className: 'tag', text: t(lang, 'modal.coachingLangBadge') })
      ]),
      el('p', { className: 'coaching-copy', text: coachingText })
    ]);

    const dialog = el('div', {
      className: 'modal-dialog',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'exercise-modal-title',
      tabindex: '-1'
    }, [
      el('div', { className: 'modal-head' }, [
        el('span', { className: 'eyebrow', text: t(lang, 'modal.detailsTitle') }),
        closeBtn
      ]),
      el('div', { className: 'modal-body' }, [
        el('div', { className: 'modal-hero-grid' }, [stage, metaCol]),
        addSection,
        coachingSection
      ])
    ]);

    const overlay = el('div', { className: 'modal-overlay', id: 'exercise-modal' }, [
      el('div', { className: 'modal-backdrop', onClick: close }),
      dialog
    ]);

    root.appendChild(overlay);

    requestAnimationFrame(() => {
      if (focusAdd && submitBtnRef) {
        submitBtnRef.scrollIntoView({ block: 'nearest' });
        submitBtnRef.focus();
      } else {
        closeBtn.focus();
      }
    });
  }

  return { open, close, isOpen, rerender: () => { if (activeExercise) render(); } };
}
