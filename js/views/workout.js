// Live Workout Runner View — Glowing Circular Rest Timer, Dynamic Island Compact Pill,
// Previous Lift Progressive Overload Hint, One-Handed +/- Steppers & Celebration Summary Sheet

import { t, formatDurationClock, formatVolume } from '../i18n.js';
import { getExerciseById } from '../data/exercises.js';
import { RestTimer } from '../timer.js';
import { el, clearNode, svgIcon, attachSheetSwipeToClose } from '../icons.js';
import { launchConfetti } from '../confetti.js';
import { hapticTap, hapticSuccess } from '../pwa.js';

const REST_PRESETS = [60, 90, 120];
const RING_RADIUS = 46;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function createWorkoutView({ container, summaryRoot, store, navigate, openExerciseModal, showToast, pulseCelebrateGlow }) {
  let confirmDiscard = false;
  let elapsedClockEl = null;
  let progressFillEl = null;
  let progressTextEl = null;
  let restRingFg = null;
  let restRingTime = null;
  let restStatusText = null;
  let restPauseBtn = null;
  let islandEl = null;
  let islandClockEl = null;
  let clockTimerId = null;
  let lastSnap = { status: 'idle', remainingSec: 0, progress: 0 };

  const restTimer = new RestTimer({
    isSoundEnabled: () => store.getPrefs().soundEnabled,
    onTick: (snap) => {
      lastSnap = snap;
      updateRestUi(snap);
    },
    onComplete: () => {
      hapticSuccess();
      const { lang } = store.getPrefs();
      showToast(t(lang, 'workout.restDone'));
    }
  });

  function syncDynamicIsland() {
    if (!islandEl) return;
    const isRunningOrPaused = lastSnap.status === 'running' || lastSnap.status === 'paused';
    const isScrolledPastHero = typeof window !== 'undefined' && window.scrollY > 180;
    const isWorkoutActive = document.body.classList.contains('in-workout');
    islandEl.hidden = !(isWorkoutActive && isRunningOrPaused && isScrolledPastHero);
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', syncDynamicIsland, { passive: true });
  }

  function updateRestUi(snap) {
    const { lang } = store.getPrefs();
    const isRunning = snap.status === 'running';
    const isPaused = snap.status === 'paused';
    const sec = snap.status === 'idle' ? store.getPrefs().restDurationSec : snap.remainingSec;
    const formatted = formatDurationClock(sec);

    if (restRingFg) {
      const ratio = (isRunning || isPaused) ? snap.progress : 0;
      restRingFg.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
    }
    if (restRingTime) restRingTime.textContent = formatted;
    if (islandClockEl) islandClockEl.textContent = formatted;

    if (restStatusText) {
      if (isRunning) restStatusText.textContent = t(lang, 'workout.restRunning');
      else if (snap.status === 'done') restStatusText.textContent = t(lang, 'workout.restDone');
      else restStatusText.textContent = t(lang, 'workout.restReady');
    }
    if (restPauseBtn) {
      restPauseBtn.hidden = !isRunning && !isPaused;
      restPauseBtn.textContent = isPaused ? t(lang, 'workout.restResume') : t(lang, 'workout.restPause');
    }
    syncDynamicIsland();
  }

  function updateLiveProgressAndClock() {
    const session = store.getActiveSession();
    if (!session) return;
    const { lang } = store.getPrefs();

    if (elapsedClockEl) {
      const elapsedSec = Math.floor((Date.now() - session.startedAt) / 1000);
      elapsedClockEl.textContent = formatDurationClock(elapsedSec);
    }

    const totalSets = session.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
    const doneSets = session.exercises.reduce((sum, ex) => sum + ex.sets.filter((s) => s.completed).length, 0);
    const pct = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0;

    if (progressFillEl) progressFillEl.style.width = `${pct}%`;
    if (progressTextEl) {
      progressTextEl.textContent = t(lang, 'workout.setsProgress', { done: doneSets, total: totalSets });
    }
  }

  function ensureClockRunning() {
    if (clockTimerId) return;
    clockTimerId = setInterval(() => {
      if (store.getActiveSession()) {
        updateLiveProgressAndClock();
      } else {
        clearInterval(clockTimerId);
        clockTimerId = null;
      }
    }, 1000);
  }

  function openSummaryModal({ logEntry, prCandidates }) {
    clearNode(summaryRoot);
    const { lang } = store.getPrefs();
    document.body.classList.add('modal-open');
    hapticSuccess();
    launchConfetti({ count: 76 });
    if (typeof pulseCelebrateGlow === 'function') pulseCelebrateGlow(5500);

    const closeSummary = () => {
      clearNode(summaryRoot);
      document.body.classList.remove('modal-open');
      navigate('today');
    };

    const liftNameMap = {
      bench: t(lang, 'today.prBench'),
      deadlift: t(lang, 'today.prDeadlift'),
      squat: t(lang, 'today.prSquat')
    };

    const prBox = prCandidates.length
      ? el('div', { className: 'summary-pr-box' }, [
          el('div', { style: 'display:flex;align-items:center;gap:8px;font-weight:800;color:var(--emerald);' }, [
            svgIcon('trophy', 18),
            el('span', { text: t(lang, 'summary.prDetectedTitle') })
          ]),
          ...prCandidates.map((cand) => {
            const btn = el('button', {
              type: 'button',
              className: 'btn btn-primary btn-sm',
              text: t(lang, 'summary.prUpdateBtn'),
              onClick: () => {
                store.savePR(cand.key, cand.weightKg);
                btn.textContent = t(lang, 'summary.prUpdated');
                btn.disabled = true;
                hapticSuccess();
              }
            });
            return el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;' }, [
              el('span', {
                style: 'font-size:0.84rem;color:var(--text);',
                text: t(lang, 'summary.prDetectedDesc', {
                  kg: cand.weightKg,
                  lift: liftNameMap[cand.key] || cand.key,
                  prev: cand.previousKg || 0
                })
              }),
              btn
            ]);
          })
        ])
      : null;

    const panel = el('div', {
      className: 'sheet-panel',
      role: 'dialog',
      'aria-modal': 'true'
    }, [
      el('div', { className: 'sheet-grab-bar', 'aria-hidden': 'true' }),
      el('div', { style: 'text-align:center;margin-bottom:8px;' }, [
        el('div', { className: 'empty-state-icon', style: 'margin:0 auto 10px;' }, svgIcon('trophy', 24)),
        el('h2', { className: 'page-title', style: 'font-size:1.35rem;', text: t(lang, 'summary.title') }),
        el('p', { className: 'page-sub', text: t(lang, 'summary.subtitle') })
      ]),
      el('div', { className: 'summary-metrics-grid' }, [
        el('div', { className: 'glass-subcard summary-metric-tile' }, [
          el('div', { className: 'planner-stat-val tabular-nums', text: formatDurationClock(logEntry.durationSec) }),
          el('div', { className: 'planner-stat-lbl', text: t(lang, 'summary.duration') })
        ]),
        el('div', { className: 'glass-subcard summary-metric-tile' }, [
          el('div', { className: 'planner-stat-val tabular-nums', text: `${logEntry.completedSets}/${logEntry.totalSets}` }),
          el('div', { className: 'planner-stat-lbl', text: t(lang, 'summary.setsDone') })
        ]),
        el('div', { className: 'glass-subcard summary-metric-tile' }, [
          el('div', { className: 'planner-stat-val tabular-nums', text: formatVolume(logEntry.totalVolumeKg, lang) }),
          el('div', { className: 'planner-stat-lbl', text: t(lang, 'summary.volume') })
        ])
      ]),
      prBox,
      el('button', {
        type: 'button',
        className: 'btn btn-primary btn-lg btn-block',
        text: t(lang, 'summary.doneBtn'),
        onClick: closeSummary
      })
    ]);

    const backdrop = el('div', { className: 'sheet-backdrop' }, panel);
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) closeSummary();
    });
    attachSheetSwipeToClose(panel, closeSummary);
    summaryRoot.appendChild(backdrop);
  }

  function stepNumberValue(raw, delta, min = 0, max = 500) {
    const parsed = parseFloat(String(raw || '0').replace(/[^\d.]/g, '')) || 0;
    const next = Math.max(min, Math.min(max, Math.round((parsed + delta) * 10) / 10));
    return String(next);
  }

  function render() {
    clearNode(container);
    const session = store.getActiveSession();
    if (!session) return;

    const { lang, restDurationSec, soundEnabled } = store.getPrefs();
    ensureClockRunning();

    // Dynamic Island Compact Floating Rest Timer Pill
    islandClockEl = el('span', { className: 'dynamic-island-clock tabular-nums', text: formatDurationClock(lastSnap.remainingSec || restDurationSec) });
    islandEl = el('div', { className: 'dynamic-island-timer', hidden: true }, [
      svgIcon('timer', 16),
      islandClockEl,
      el('button', {
        type: 'button',
        className: 'dynamic-island-skip',
        text: t(lang, 'workout.restSkip'),
        onClick: () => {
          hapticTap(10);
          restTimer.skip();
        }
      })
    ]);
    container.appendChild(islandEl);

    /* ── Sticky Glass Header ── */
    elapsedClockEl = el('div', {
      className: 'workout-clock-sub tabular-nums',
      text: formatDurationClock(Math.floor((Date.now() - session.startedAt) / 1000))
    });

    const header = el('div', { className: 'workout-header' }, [
      el('div', { className: 'workout-header-inner' }, [
        el('button', {
          type: 'button',
          className: 'icon-btn',
          'aria-label': t(lang, 'workout.minimize'),
          onClick: () => {
            hapticTap(10);
            navigate('today');
          }
        }, svgIcon('minimize', 18)),
        el('div', { className: 'workout-title-center' }, [
          el('div', { className: 'workout-title-main' }, [
            el('span', { className: 'live-dot', style: 'background:var(--azure-light);', 'aria-hidden': 'true' }),
            el('span', { text: lang === 'en' ? session.splitLabelEn : session.splitLabelAr })
          ]),
          elapsedClockEl
        ]),
        el('button', {
          type: 'button',
          id: 'workout-finish-btn',
          className: 'btn btn-primary btn-sm',
          text: t(lang, 'workout.finish'),
          onClick: () => {
            restTimer.skip();
            const result = store.finishSession(new Date());
            if (result) {
              showToast(t(lang, 'toast.workoutSaved'));
              openSummaryModal(result);
            }
          }
        })
      ])
    ]);
    container.appendChild(header);

    const body = el('div', { className: 'container' });

    /* ── Circular Glowing Rest Timer Hero Card ── */
    const svgNs = 'http://www.w3.org/2000/svg';
    const ringSvg = document.createElementNS(svgNs, 'svg');
    ringSvg.setAttribute('viewBox', '0 0 112 112');
    ringSvg.setAttribute('class', 'rest-ring-svg');

    const defs = document.createElementNS(svgNs, 'defs');
    const grad = document.createElementNS(svgNs, 'linearGradient');
    grad.setAttribute('id', 'tamriniRestGrad');
    grad.setAttribute('x1', '0%');
    grad.setAttribute('y1', '0%');
    grad.setAttribute('x2', '100%');
    grad.setAttribute('y2', '100%');
    const s1 = document.createElementNS(svgNs, 'stop');
    s1.setAttribute('offset', '0%');
    s1.setAttribute('stop-color', '#5AC8FF');
    const s2 = document.createElementNS(svgNs, 'stop');
    s2.setAttribute('offset', '100%');
    s2.setAttribute('stop-color', '#0074F0');
    grad.appendChild(s1);
    grad.appendChild(s2);
    defs.appendChild(grad);
    ringSvg.appendChild(defs);

    const bgCircle = document.createElementNS(svgNs, 'circle');
    bgCircle.setAttribute('cx', '56');
    bgCircle.setAttribute('cy', '56');
    bgCircle.setAttribute('r', String(RING_RADIUS));
    bgCircle.setAttribute('fill', 'none');
    bgCircle.setAttribute('stroke', 'rgba(255,255,255,0.1)');
    bgCircle.setAttribute('stroke-width', '7');
    ringSvg.appendChild(bgCircle);

    restRingFg = document.createElementNS(svgNs, 'circle');
    restRingFg.setAttribute('cx', '56');
    restRingFg.setAttribute('cy', '56');
    restRingFg.setAttribute('r', String(RING_RADIUS));
    restRingFg.setAttribute('fill', 'none');
    restRingFg.setAttribute('stroke', 'url(#tamriniRestGrad)');
    restRingFg.setAttribute('stroke-width', '7');
    restRingFg.setAttribute('stroke-linecap', 'round');
    restRingFg.setAttribute('stroke-dasharray', String(RING_CIRCUMFERENCE));
    restRingFg.setAttribute('stroke-dashoffset', String(RING_CIRCUMFERENCE));
    restRingFg.style.transition = 'stroke-dashoffset 0.35s linear';
    ringSvg.appendChild(restRingFg);

    restRingTime = el('span', { className: 'rest-ring-time tabular-nums', text: formatDurationClock(restDurationSec) });
    restStatusText = el('div', { style: 'font-size:0.78rem;font-weight:700;color:var(--text-secondary);', text: t(lang, 'workout.restReady') });

    restPauseBtn = el('button', {
      type: 'button',
      className: 'rest-chip',
      hidden: true,
      text: t(lang, 'workout.restPause'),
      onClick: () => {
        hapticTap(10);
        if (restTimer.getSnapshot().status === 'paused') restTimer.resume();
        else restTimer.pause();
      }
    });

    const restCard = el('section', { className: 'glass-hero rest-hero-card stagger-item stagger-1' }, [
      el('div', { className: 'rest-ring-box' }, [
        ringSvg,
        el('div', { className: 'rest-ring-center' }, [
          el('span', { className: 'rest-ring-label', text: lang === 'ar' ? 'الراحة' : 'REST' }),
          restRingTime
        ])
      ]),
      el('div', { className: 'rest-controls-col' }, [
        restStatusText,
        el('div', { className: 'rest-presets-row' }, [
          ...REST_PRESETS.map((sec) =>
            el('button', {
              type: 'button',
              className: restDurationSec === sec ? 'rest-chip is-active tabular-nums' : 'rest-chip tabular-nums',
              text: `${sec}s`,
              onClick: () => {
                hapticTap(10);
                store.updatePrefs({ restDurationSec: sec });
                restTimer.start(sec);
              }
            })
          ),
          el('button', {
            type: 'button',
            className: 'icon-btn',
            style: 'width:34px;height:34px;flex-shrink:0;',
            'aria-label': soundEnabled ? t(lang, 'workout.soundOn') : t(lang, 'workout.soundOff'),
            onClick: () => {
              hapticTap(8);
              store.updatePrefs({ soundEnabled: !soundEnabled });
            }
          }, svgIcon(soundEnabled ? 'volumeOn' : 'volumeOff', 15))
        ]),
        el('div', { className: 'rest-actions-row' }, [
          el('button', {
            type: 'button',
            className: 'rest-chip tabular-nums',
            text: '-15s',
            onClick: () => {
              hapticTap(8);
              restTimer.adjust(-15);
            }
          }),
          el('button', {
            type: 'button',
            className: 'rest-chip tabular-nums',
            text: '+15s',
            onClick: () => {
              hapticTap(8);
              restTimer.adjust(15);
            }
          }),
          restPauseBtn,
          el('button', {
            type: 'button',
            className: 'rest-chip',
            text: t(lang, 'workout.restSkip'),
            onClick: () => {
              hapticTap(8);
              restTimer.skip();
            }
          })
        ])
      ])
    ]);
    body.appendChild(restCard);

    /* ── Find First Incomplete Set (for Auto-Highlight) ── */
    let nextSetCoord = null;
    for (let eIdx = 0; eIdx < session.exercises.length && !nextSetCoord; eIdx += 1) {
      for (let sIdx = 0; sIdx < session.exercises[eIdx].sets.length; sIdx += 1) {
        if (!session.exercises[eIdx].sets[sIdx].completed) {
          nextSetCoord = `${eIdx}-${sIdx}`;
          break;
        }
      }
    }

    /* ── Exercise Set-Logging Cards ── */
    session.exercises.forEach((ex, exIdx) => {
      const prevLift = store.getLastPerformance(ex.exerciseId);
      const catalogEx = getExerciseById(ex.exerciseId);

      const card = el('article', {
        className: 'glass-card workout-ex-card stagger-item',
        style: `animation-delay:${Math.min(exIdx + 1, 6) * 40}ms;`
      }, [
        el('div', { className: 'workout-ex-head' }, [
          el('div', { style: 'min-width:0;' }, [
            el('h2', {
              className: 'section-bar-title',
              style: 'font-size:1.02rem;',
              text: lang === 'ar' ? (ex.nameAr || ex.name) : ex.name
            }),
            lang === 'ar' && ex.name
              ? el('div', { className: 'page-sub font-en', text: ex.name })
              : null,
            prevLift
              ? el('span', {
                  className: 'prev-lift-hint tabular-nums',
                  text: t(lang, 'workout.prevLift', { weight: prevLift.weightKg, reps: prevLift.reps || ex.targetReps || '10' })
                })
              : null
          ]),
          el('button', {
            type: 'button',
            className: 'btn btn-glass btn-sm',
            onClick: () => openExerciseModal(catalogEx || ex, { readOnly: true })
          }, [svgIcon('info', 14), el('span', { text: t(lang, 'workout.viewGuide') })])
        ]),

        el('div', { className: 'set-rows-stack' }, ex.sets.map((row, setIdx) => {
          const coord = `${exIdx}-${setIdx}`;
          const isNext = coord === nextSetCoord;

          const weightInput = el('input', {
            type: 'number',
            className: 'set-input tabular-nums',
            inputmode: 'decimal',
            step: '2.5',
            min: '0',
            placeholder: prevLift ? prevLift.weightKg : '0',
            value: row.weightKg || '',
            'aria-label': t(lang, 'workout.colWeight'),
            onChange: (ev) => {
              store.updateSessionSet(exIdx, setIdx, { weightKg: ev.target.value });
            }
          });

          const repsInput = el('input', {
            type: 'text',
            className: 'set-input tabular-nums',
            inputmode: 'numeric',
            value: row.reps || '',
            'aria-label': t(lang, 'workout.colReps'),
            onChange: (ev) => {
              store.updateSessionSet(exIdx, setIdx, { reps: ev.target.value });
            }
          });

          const checkBtn = el('button', {
            type: 'button',
            className: row.completed ? 'set-check-btn is-checked' : 'set-check-btn',
            'aria-label': t(lang, 'workout.colDone'),
            'aria-pressed': row.completed ? 'true' : 'false',
            onClick: () => {
              const nowDone = store.toggleSessionSet(exIdx, setIdx);
              if (nowDone) {
                hapticTap(16);
                restTimer.start(store.getPrefs().restDurationSec);
                // Smoothly scroll next active set into view after re-render
                setTimeout(() => {
                  const nextEl = container.querySelector('.set-row.is-next');
                  if (nextEl) {
                    nextEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }, 90);
              } else {
                hapticTap(8);
              }
            }
          }, svgIcon('check', 18));

          const rowCls = [
            'set-row',
            row.completed ? 'is-done' : '',
            isNext ? 'is-next' : ''
          ].filter(Boolean).join(' ');

          return el('div', { className: rowCls, dataset: { setCoord: coord } }, [
            el('span', { className: 'set-idx-badge tabular-nums', text: `#${setIdx + 1}` }),

            // Weight One-Handed Stepper (-2.5 / +2.5 kg)
            el('div', { className: 'set-stepper' }, [
              el('button', {
                type: 'button',
                className: 'set-step-btn',
                text: '−',
                'aria-label': '-2.5 kg',
                onClick: () => {
                  hapticTap(6);
                  const next = stepNumberValue(weightInput.value || prevLift?.weightKg || '0', -2.5);
                  weightInput.value = next;
                  store.updateSessionSet(exIdx, setIdx, { weightKg: next });
                }
              }),
              el('div', { className: 'set-input-wrap' }, [
                weightInput,
                el('span', { className: 'set-input-unit', text: t(lang, 'workout.weightShort') })
              ]),
              el('button', {
                type: 'button',
                className: 'set-step-btn',
                text: '+',
                'aria-label': '+2.5 kg',
                onClick: () => {
                  hapticTap(6);
                  const next = stepNumberValue(weightInput.value || prevLift?.weightKg || '0', 2.5);
                  weightInput.value = next;
                  store.updateSessionSet(exIdx, setIdx, { weightKg: next });
                }
              })
            ]),

            // Reps One-Handed Stepper (-1 / +1)
            el('div', { className: 'set-stepper' }, [
              el('button', {
                type: 'button',
                className: 'set-step-btn',
                text: '−',
                'aria-label': '-1 rep',
                onClick: () => {
                  hapticTap(6);
                  const next = stepNumberValue(repsInput.value || '10', -1, 1, 100);
                  repsInput.value = next;
                  store.updateSessionSet(exIdx, setIdx, { reps: next });
                }
              }),
              el('div', { className: 'set-input-wrap' }, [
                repsInput,
                el('span', { className: 'set-input-unit', text: t(lang, 'workout.repsShort') })
              ]),
              el('button', {
                type: 'button',
                className: 'set-step-btn',
                text: '+',
                'aria-label': '+1 rep',
                onClick: () => {
                  hapticTap(6);
                  const next = stepNumberValue(repsInput.value || '10', 1, 1, 100);
                  repsInput.value = next;
                  store.updateSessionSet(exIdx, setIdx, { reps: next });
                }
              })
            ]),

            checkBtn
          ]);
        })),

        el('button', {
          type: 'button',
          className: 'btn btn-glass btn-sm',
          style: 'margin-top:12px;',
          text: t(lang, 'workout.addSet'),
          onClick: () => {
            hapticTap(10);
            store.addSessionSet(exIdx);
          }
        })
      ]);

      body.appendChild(card);
    });

    /* ── Discard Session Safeguard ── */
    if (confirmDiscard) {
      body.appendChild(el('div', { className: 'confirm-banner' }, [
        el('span', { style: 'font-size:0.86rem;font-weight:700;', text: t(lang, 'workout.discardConfirm') }),
        el('div', { style: 'display:flex;gap:8px;' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-danger btn-sm',
            text: t(lang, 'workout.confirmDiscard'),
            onClick: () => {
              restTimer.skip();
              confirmDiscard = false;
              store.discardSession();
              navigate('today');
            }
          }),
          el('button', {
            type: 'button',
            className: 'btn btn-glass btn-sm',
            text: t(lang, 'workout.keepGoing'),
            onClick: () => {
              confirmDiscard = false;
              render();
            }
          })
        ])
      ]));
    } else {
      body.appendChild(el('div', { style: 'display:flex;justify-content:center;padding:8px 0 18px;' }, [
        el('button', {
          type: 'button',
          className: 'btn btn-danger btn-sm',
          text: t(lang, 'workout.discard'),
          onClick: () => {
            confirmDiscard = true;
            render();
          }
        })
      ]));
    }

    container.appendChild(body);

    /* ── Floating Bottom Live Progress Dock ── */
    progressTextEl = el('span', { className: 'tabular-nums', style: 'font-size:0.78rem;font-weight:800;' });
    progressFillEl = el('div', { className: 'progress-fill', style: 'width:0%' });

    container.appendChild(el('div', { className: 'workout-bottom-dock' }, [
      el('div', { style: 'display:flex;align-items:center;justify-content:space-between;margin-bottom:7px;' }, [
        el('span', { style: 'font-size:0.76rem;font-weight:700;color:var(--text-secondary);', text: t(lang, 'workout.sessionProgress') }),
        progressTextEl
      ]),
      el('div', { className: 'progress-track' }, progressFillEl)
    ]));

    updateLiveProgressAndClock();
    updateRestUi(restTimer.getSnapshot());
  }

  return { render };
}
