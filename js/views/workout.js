// Live Workout Runner View — Set Check-Offs, Weight/Reps Logging, Circular Rest Timer & Summary Modal

import { t, formatDurationClock, formatVolume } from '../i18n.js';
import { getExerciseById } from '../data/exercises.js';
import { RestTimer } from '../timer.js';
import { el, clearNode, svgIcon, populateMediaStage } from '../icons.js';
import { launchConfetti } from '../confetti.js';
import { hapticTap, hapticSuccess } from '../pwa.js';

const REST_PRESETS = [60, 90, 120];
const RING_RADIUS = 20;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function createWorkoutView({ container, summaryRoot, store, navigate, openExerciseModal, showToast }) {
  let confirmDiscard = false;
  let elapsedClockEl = null;
  let progressFillEl = null;
  let progressTextEl = null;
  let restRingFg = null;
  let restRingTime = null;
  let restStatusText = null;
  let restPauseBtn = null;
  let suppressSessionRender = false;
  let clockTimerId = null;

  const restTimer = new RestTimer({
    isSoundEnabled: () => store.getPrefs().soundEnabled,
    onTick: (snap) => updateRestUi(snap),
    onComplete: () => {
      const { lang } = store.getPrefs();
      showToast(t(lang, 'workout.restDone'));
    }
  });

  function updateRestUi(snap) {
    const { lang } = store.getPrefs();
    if (restRingFg) {
      const ratio = snap.status === 'idle' ? 0 : (snap.status === 'done' ? 0 : snap.progress);
      restRingFg.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
    }
    if (restRingTime) {
      const sec = snap.status === 'idle' ? store.getPrefs().restDurationSec : snap.remainingSec;
      restRingTime.textContent = formatDurationClock(sec);
    }
    if (restStatusText) {
      if (snap.status === 'running') restStatusText.textContent = t(lang, 'workout.restRunning');
      else if (snap.status === 'done') restStatusText.textContent = t(lang, 'workout.restDone');
      else restStatusText.textContent = t(lang, 'workout.restReady');
    }
    if (restPauseBtn) {
      const isRunning = snap.status === 'running';
      const isPaused = snap.status === 'paused';
      restPauseBtn.hidden = !isRunning && !isPaused;
      restPauseBtn.textContent = isPaused ? t(lang, 'workout.restResume') : t(lang, 'workout.restPause');
    }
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
    launchConfetti({ count: 72 });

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
          el('div', { style: 'display:flex;align-items:center;gap:8px;font-weight:700;color:var(--accent-warm);' }, [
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
                btn.disabled = true;
                btn.className = 'btn btn-success btn-sm';
                btn.textContent = t(lang, 'summary.prUpdated');
              }
            });
            return el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;' }, [
              el('span', {
                style: 'font-size:0.86rem;',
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

    const dialog = el('div', {
      className: 'modal-dialog is-compact',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'summary-modal-title'
    }, [
      el('div', { className: 'modal-head' }, [
        el('span', { className: 'tag tag-success' }, [svgIcon('check', 14), el('span', { text: t(lang, 'workout.liveLabel') })]),
        el('button', {
          type: 'button',
          className: 'icon-btn',
          'aria-label': t(lang, 'a11y.close'),
          onClick: closeSummary
        }, svgIcon('close', 20))
      ]),
      el('div', { className: 'modal-body' }, [
        el('div', { style: 'display:flex;flex-direction:column;gap:6px;' }, [
          el('h2', { id: 'summary-modal-title', className: 'page-heading', style: 'font-size:1.5rem;', text: t(lang, 'summary.title') }),
          el('p', { className: 'page-lead', text: t(lang, 'summary.subtitle') })
        ]),
        el('div', { className: 'summary-stats-grid' }, [
          el('div', { className: 'metric-tile' }, [
            el('span', { className: 'metric-value tabular-nums', style: 'font-size:1.3rem;', text: formatDurationClock(logEntry.durationSec) }),
            el('span', { className: 'metric-label', text: t(lang, 'summary.duration') })
          ]),
          el('div', { className: 'metric-tile' }, [
            el('span', { className: 'metric-value tabular-nums is-success', style: 'font-size:1.3rem;', text: `${logEntry.completedSets}/${logEntry.totalSets}` }),
            el('span', { className: 'metric-label', text: t(lang, 'summary.setsDone') })
          ]),
          el('div', { className: 'metric-tile' }, [
            el('span', { className: 'metric-value tabular-nums is-accent', style: 'font-size:1.15rem;', text: formatVolume(logEntry.totalVolumeKg, lang) }),
            el('span', { className: 'metric-label', text: t(lang, 'summary.volume') })
          ])
        ]),
        prBox,
        el('button', {
          type: 'button',
          id: 'summary-done-btn',
          className: 'btn btn-primary btn-lg btn-block',
          text: t(lang, 'summary.doneBtn'),
          onClick: closeSummary
        })
      ])
    ]);

    summaryRoot.appendChild(el('div', { className: 'modal-overlay', id: 'summary-modal' }, [
      el('div', { className: 'modal-backdrop', onClick: closeSummary }),
      dialog
    ]));
  }

  function render() {
    if (suppressSessionRender) return;
    clearNode(container);

    const session = store.getActiveSession();
    if (!session) {
      restTimer.skip();
      return;
    }

    ensureClockRunning();
    const prefs = store.getPrefs();
    const { lang } = prefs;
    const title = lang === 'en' ? session.splitLabelEn : session.splitLabelAr;

    elapsedClockEl = el('span', { className: 'tabular-nums', id: 'workout-elapsed-clock', text: formatDurationClock(Math.floor((Date.now() - session.startedAt) / 1000)) });
    progressTextEl = el('span', { className: 'tabular-nums', id: 'workout-progress-text' });
    progressFillEl = el('div', { className: 'workout-progress-fill', style: 'width:0%;' });

    const topBar = el('header', { className: 'workout-topbar' }, [
      el('div', { className: 'container' }, [
        el('div', { className: 'workout-topbar-inner' }, [
          el('div', { style: 'display:flex;align-items:center;gap:10px;min-width:0;' }, [
            el('button', {
              type: 'button',
              id: 'workout-minimize-btn',
              className: 'icon-btn',
              'aria-label': t(lang, 'workout.minimize'),
              title: t(lang, 'workout.minimize'),
              onClick: () => navigate('today')
            }, svgIcon('minimize', 20)),
            el('div', { className: 'workout-topbar-title' }, [
              el('h1', { text: title }),
              el('div', { className: 'workout-clock-row' }, [
                el('span', { className: 'live-dot' }),
                elapsedClockEl,
                el('span', { text: '·' }),
                progressTextEl
              ])
            ])
          ]),
          el('div', { style: 'display:flex;align-items:center;gap:8px;flex-shrink:0;' }, [
            el('button', {
              type: 'button',
              className: 'btn btn-ghost-danger btn-sm',
              text: t(lang, 'workout.discard'),
              onClick: () => {
                confirmDiscard = !confirmDiscard;
                render();
              }
            }),
            el('button', {
              type: 'button',
              id: 'workout-finish-btn',
              className: 'btn btn-success btn-sm',
              onClick: () => {
                restTimer.skip();
                const result = store.finishSession();
                confirmDiscard = false;
                if (result) {
                  showToast(t(lang, 'toast.workoutSaved'));
                  openSummaryModal(result);
                } else {
                  navigate('today');
                }
              }
            }, [svgIcon('check', 16), el('span', { text: t(lang, 'workout.finish') })])
          ])
        ]),
        el('div', { className: 'workout-progress-track' }, progressFillEl)
      ])
    ]);

    const body = el('div', { className: 'container workout-body' });

    if (confirmDiscard) {
      body.appendChild(el('div', { className: 'confirm-bar', role: 'alert' }, [
        el('span', { text: t(lang, 'workout.discardConfirm') }),
        el('div', { className: 'confirm-bar-actions' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-danger btn-sm',
            text: t(lang, 'workout.confirmDiscard'),
            onClick: () => {
              confirmDiscard = false;
              restTimer.skip();
              store.discardSession();
              navigate('today');
            }
          }),
          el('button', {
            type: 'button',
            className: 'btn btn-secondary btn-sm',
            text: t(lang, 'workout.keepGoing'),
            onClick: () => {
              confirmDiscard = false;
              render();
            }
          })
        ])
      ]));
    }

    // Exercise checklist cards
    session.exercises.forEach((ex, exIdx) => {
      const doneInEx = ex.sets.filter((s) => s.completed).length;
      const allDone = ex.sets.length > 0 && doneInEx === ex.sets.length;

      const thumb = el('div', { className: 'planner-thumb', style: 'width:56px;height:48px;' });
      populateMediaStage(thumb, {
        gifUrl: ex.gifUrl,
        alt: ex.name,
        groupId: ex.groupId,
        compact: true
      });

      const openGuide = () => {
        const canonical = getExerciseById(ex.exerciseId) || ex;
        openExerciseModal(canonical, { readOnly: true });
      };

      const setRows = ex.sets.map((set, setIdx) => {
        const weightInput = el('input', {
          type: 'number',
          className: 'set-num-input',
          min: '0',
          max: '500',
          step: '0.5',
          inputmode: 'decimal',
          placeholder: '0',
          value: set.weightKg,
          'aria-label': `${t(lang, 'workout.colWeight')} ${setIdx + 1}`,
          onInput: (ev) => {
            suppressSessionRender = true;
            store.updateSessionSet(exIdx, setIdx, { weightKg: ev.target.value });
            suppressSessionRender = false;
          }
        });

        const repsInput = el('input', {
          type: 'text',
          className: 'set-num-input',
          dir: 'ltr',
          value: set.reps,
          maxlength: '12',
          'aria-label': `${t(lang, 'workout.colReps')} ${setIdx + 1}`,
          onInput: (ev) => {
            suppressSessionRender = true;
            store.updateSessionSet(exIdx, setIdx, { reps: ev.target.value });
            suppressSessionRender = false;
          }
        });

        const checkBtn = el('button', {
          type: 'button',
          className: set.completed ? 'set-check-btn is-checked' : 'set-check-btn',
          'aria-pressed': set.completed ? 'true' : 'false',
          'aria-label': `${t(lang, 'workout.colDone')} ${setIdx + 1}`,
          onClick: () => {
            const nowDone = store.toggleSessionSet(exIdx, setIdx);
            hapticTap();
            if (nowDone) {
              restTimer.start(store.getPrefs().restDurationSec);
            }
          }
        }, svgIcon('check', 18));

        return el('div', { className: set.completed ? 'set-row is-done' : 'set-row' }, [
          el('span', { className: 'set-index', text: String(setIdx + 1) }),
          weightInput,
          repsInput,
          checkBtn
        ]);
      });

      const card = el('article', { className: allDone ? 'workout-ex-card is-all-done' : 'workout-ex-card' }, [
        el('div', { className: 'workout-ex-head' }, [
          el('button', {
            type: 'button',
            className: 'workout-ex-head-btn',
            onClick: openGuide
          }, [
            thumb,
            el('div', { style: 'min-width:0;' }, [
              el('h2', { className: 'exercise-title-en', text: ex.name }),
              lang === 'ar' && ex.nameAr && ex.nameAr !== ex.name
                ? el('span', { className: 'exercise-title-ar', text: ex.nameAr })
                : null
            ])
          ]),
          el('button', {
            type: 'button',
            className: 'btn btn-soft btn-sm',
            onClick: openGuide
          }, [svgIcon('info', 15), el('span', { text: t(lang, 'workout.viewGuide') })])
        ]),
        el('div', { className: 'set-table' }, [
          el('div', { className: 'set-header-row' }, [
            el('span', { text: t(lang, 'workout.colSet') }),
            el('span', { text: t(lang, 'workout.colWeight') }),
            el('span', { text: t(lang, 'workout.colReps') }),
            el('span', { style: 'text-align:center;', text: t(lang, 'workout.colDone') })
          ]),
          ...setRows
        ]),
        el('div', { className: 'workout-ex-foot' }, [
          el('span', {
            className: allDone ? 'tag tag-success tabular-nums' : 'tag tabular-nums',
            text: `${doneInEx} / ${ex.sets.length}`
          }),
          el('button', {
            type: 'button',
            className: 'btn btn-ghost btn-sm',
            text: t(lang, 'workout.addSet'),
            onClick: () => store.addSessionSet(exIdx)
          })
        ])
      ]);

      body.appendChild(card);
    });

    // Docked Circular Rest Timer Bar
    const svgNs = 'http://www.w3.org/2000/svg';
    const ringSvg = document.createElementNS(svgNs, 'svg');
    ringSvg.setAttribute('viewBox', '0 0 48 48');
    ringSvg.setAttribute('class', 'rest-ring-svg');

    const bgCircle = document.createElementNS(svgNs, 'circle');
    bgCircle.setAttribute('cx', '24');
    bgCircle.setAttribute('cy', '24');
    bgCircle.setAttribute('r', String(RING_RADIUS));
    bgCircle.setAttribute('class', 'rest-ring-bg');

    restRingFg = document.createElementNS(svgNs, 'circle');
    restRingFg.setAttribute('cx', '24');
    restRingFg.setAttribute('cy', '24');
    restRingFg.setAttribute('r', String(RING_RADIUS));
    restRingFg.setAttribute('class', 'rest-ring-fg');
    restRingFg.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    restRingFg.style.strokeDashoffset = String(RING_CIRCUMFERENCE);

    ringSvg.appendChild(bgCircle);
    ringSvg.appendChild(restRingFg);

    restRingTime = el('span', { className: 'rest-ring-time', id: 'rest-timer-display', text: formatDurationClock(prefs.restDurationSec) });
    restStatusText = el('span', { className: 'card-subtitle', style: 'margin:0;', text: t(lang, 'workout.restReady') });

    restPauseBtn = el('button', {
      type: 'button',
      id: 'rest-pause-btn',
      className: 'btn btn-secondary btn-sm',
      hidden: true,
      text: t(lang, 'workout.restPause'),
      onClick: () => {
        const snap = restTimer.getSnapshot();
        if (snap.status === 'running') restTimer.pause();
        else if (snap.status === 'paused') restTimer.resume();
      }
    });

    const soundBtn = el('button', {
      type: 'button',
      className: 'icon-btn',
      'aria-label': prefs.soundEnabled ? t(lang, 'workout.soundOn') : t(lang, 'workout.soundOff'),
      title: prefs.soundEnabled ? t(lang, 'workout.soundOn') : t(lang, 'workout.soundOff'),
      onClick: () => {
        store.updatePrefs({ soundEnabled: !store.getPrefs().soundEnabled });
      }
    }, svgIcon(prefs.soundEnabled ? 'volumeOn' : 'volumeOff', 18));

    const restDock = el('div', { className: 'rest-dock', id: 'rest-timer-dock' }, [
      el('div', { className: 'rest-dock-inner' }, [
        el('div', { className: 'rest-dial-wrap' }, [
          el('div', { className: 'rest-ring-box' }, [ringSvg, restRingTime]),
          el('div', {}, [
            el('div', { style: 'font-size:0.86rem;font-weight:700;', text: t(lang, 'workout.restTitle') }),
            restStatusText
          ])
        ]),
        el('div', { className: 'rest-controls' }, [
          ...REST_PRESETS.map((sec) =>
            el('button', {
              type: 'button',
              className: prefs.restDurationSec === sec ? 'filter-chip is-active tabular-nums' : 'filter-chip tabular-nums',
              text: `${sec}s`,
              onClick: () => {
                store.updatePrefs({ restDurationSec: sec });
                restTimer.start(sec);
              }
            })
          ),
          el('button', {
            type: 'button',
            className: 'btn btn-soft btn-sm tabular-nums',
            text: '+15s',
            onClick: () => restTimer.adjust(15)
          }),
          restPauseBtn,
          el('button', {
            type: 'button',
            id: 'rest-skip-btn',
            className: 'btn btn-ghost btn-sm',
            text: t(lang, 'workout.restSkip'),
            onClick: () => restTimer.skip()
          }),
          soundBtn
        ])
      ])
    ]);

    container.appendChild(el('div', { className: 'workout-shell' }, [topBar, body, restDock]));
    updateLiveProgressAndClock();
    updateRestUi(restTimer.getSnapshot());
  }

  return {
    render,
    startRest: (sec) => restTimer.start(sec ?? store.getPrefs().restDurationSec)
  };
}
