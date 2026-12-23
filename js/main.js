// Tamrini — Application Bootstrap, 4-Tab Liquid Glass Router, Ambient Glow & PWA Lifecycle

import { store } from './store.js';
import { t, applyDocumentLocale, formatDurationClock } from './i18n.js';
import { getTemplateById } from './data/templates.js';
import { el, clearNode, svgIcon } from './icons.js';
import { initPWA, acquireWakeLock, releaseWakeLock, hapticTap } from './pwa.js';
import { createExerciseModal } from './views/exercise-modal.js';
import { createTodayView } from './views/today.js';
import { createExercisesView } from './views/exercises.js';
import { createPlannerView } from './views/planner.js';
import { createProgressView } from './views/progress.js';
import { createWorkoutView } from './views/workout.js';

let activeView = 'today';
let miniClockInterval = null;
let celebrateGlowTimer = null;

const dom = {
  header: document.getElementById('site-header'),
  skipLink: document.getElementById('skip-link'),
  brandBtn: document.getElementById('brand-btn'),
  brandTitle: document.getElementById('brand-title'),
  installAppBtn: document.getElementById('install-app-btn'),
  quickAddBtn: document.getElementById('header-quick-add-btn'),
  langToggleBtn: document.getElementById('lang-toggle-btn'),
  langToggleLabel: document.getElementById('lang-toggle-label'),
  themeToggleBtn: document.getElementById('theme-toggle-btn'),
  themeToggleIcon: document.getElementById('theme-toggle-icon'),
  headerLivePill: document.getElementById('header-live-pill'),
  headerLiveLabel: document.getElementById('header-live-label'),
  headerLiveTime: document.getElementById('header-live-time'),
  desktopWeekBadge: document.getElementById('desktop-week-badge'),
  mobileWeekBadge: document.getElementById('mobile-week-badge'),
  mobileNav: document.getElementById('mobile-nav'),
  mobileNavCapsule: document.getElementById('mobile-nav-capsule'),
  navButtons: Array.from(document.querySelectorAll('[data-view]')),
  viewToday: document.getElementById('view-today'),
  viewExercises: document.getElementById('view-exercises'),
  viewPlanner: document.getElementById('view-planner'),
  viewProgress: document.getElementById('view-progress'),
  viewWorkout: document.getElementById('view-workout'),
  miniWorkoutBar: document.getElementById('mini-workout-bar'),
  miniWorkoutResume: document.getElementById('mini-workout-resume'),
  miniWorkoutTitle: document.getElementById('mini-workout-title'),
  miniWorkoutMeta: document.getElementById('mini-workout-meta'),
  miniWorkoutClock: document.getElementById('mini-workout-clock'),
  exerciseModalRoot: document.getElementById('exercise-modal-root'),
  summaryModalRoot: document.getElementById('summary-modal-root'),
  installModalRoot: document.getElementById('install-modal-root'),
  toastRegion: document.getElementById('toast-region'),
  metaThemeColor: document.getElementById('meta-theme-color'),
  metaAppleStatusBar: document.getElementById('meta-apple-status-bar')
};

function showToast(message, isNeutral = false) {
  if (!dom.toastRegion || !message) return;
  const toast = el('div', {
    className: isNeutral ? 'toast is-neutral' : 'toast',
    role: 'status'
  }, [
    el('span', { className: 'toast-icon' }, svgIcon(isNeutral ? 'calendar' : 'check', 16)),
    el('span', { text: message })
  ]);

  dom.toastRegion.appendChild(toast);
  while (dom.toastRegion.children.length > 3) {
    dom.toastRegion.removeChild(dom.toastRegion.firstChild);
  }

  setTimeout(() => {
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), 220);
  }, 2400);
}

function pulseCelebrateGlow(durationMs = 4500) {
  document.body.classList.add('glow-celebrate');
  clearTimeout(celebrateGlowTimer);
  celebrateGlowTimer = setTimeout(() => {
    document.body.classList.remove('glow-celebrate');
  }, durationMs);
}

const exerciseModal = createExerciseModal({
  root: dom.exerciseModalRoot,
  store,
  showToast
});

let todayView = null;
let exercisesView = null;
let plannerView = null;
let progressView = null;
let workoutView = null;
let pwaController = null;

function applyTheme(theme) {
  const safe = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', safe);
  if (dom.metaThemeColor) {
    dom.metaThemeColor.setAttribute('content', safe === 'dark' ? '#000000' : '#EEF4F9');
  }
  if (dom.metaAppleStatusBar) {
    dom.metaAppleStatusBar.setAttribute('content', safe === 'dark' ? 'black-translucent' : 'default');
  }
  if (dom.themeToggleIcon) {
    clearNode(dom.themeToggleIcon);
    dom.themeToggleIcon.appendChild(svgIcon(safe === 'dark' ? 'sun' : 'moon', 17));
  }
}

function syncChromeStrings() {
  const { lang, theme } = store.getPrefs();
  applyDocumentLocale(lang);
  applyTheme(theme);

  if (dom.skipLink) dom.skipLink.textContent = t(lang, 'a11y.skip');
  if (dom.brandTitle) dom.brandTitle.textContent = t(lang, 'brand.title');
  if (dom.installAppBtn) dom.installAppBtn.setAttribute('aria-label', t(lang, 'pwa.installAria'));
  if (dom.langToggleLabel) dom.langToggleLabel.textContent = lang === 'ar' ? 'EN' : 'ع';
  if (dom.langToggleBtn) dom.langToggleBtn.setAttribute('aria-label', t(lang, 'a11y.switchLang'));
  if (dom.themeToggleBtn) dom.themeToggleBtn.setAttribute('aria-label', t(lang, 'a11y.toggleTheme'));
  if (dom.headerLiveLabel) dom.headerLiveLabel.textContent = t(lang, 'nav.livePill');

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    node.textContent = t(lang, node.dataset.i18n);
  });

  const stats = store.getWeekStats();
  [dom.desktopWeekBadge, dom.mobileWeekBadge].forEach((badge) => {
    if (!badge) return;
    badge.textContent = String(stats.totalExercises);
    badge.classList.toggle('has-items', stats.totalExercises > 0);
  });

  syncMiniWorkoutBar();
  syncNavCapsule(activeView);
}

function syncMiniWorkoutBar() {
  const session = store.getActiveSession();
  const { lang } = store.getPrefs();
  const showMini = Boolean(session && activeView !== 'workout');

  if (dom.headerLivePill) dom.headerLivePill.hidden = !showMini;
  if (dom.miniWorkoutBar) dom.miniWorkoutBar.hidden = !showMini;
  document.body.classList.toggle('has-mini-bar', showMini);

  if (session) {
    const elapsed = formatDurationClock(Math.floor((Date.now() - session.startedAt) / 1000));
    const totalSets = session.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
    const doneSets = session.exercises.reduce((sum, ex) => sum + ex.sets.filter((s) => s.completed).length, 0);

    if (dom.headerLiveTime) dom.headerLiveTime.textContent = elapsed;
    if (dom.miniWorkoutTitle) dom.miniWorkoutTitle.textContent = lang === 'en' ? session.splitLabelEn : session.splitLabelAr;
    if (dom.miniWorkoutMeta) dom.miniWorkoutMeta.textContent = t(lang, 'workout.setsProgress', { done: doneSets, total: totalSets });
    if (dom.miniWorkoutClock) dom.miniWorkoutClock.textContent = elapsed;

    if (!miniClockInterval) {
      miniClockInterval = setInterval(() => {
        if (!store.getActiveSession()) {
          clearInterval(miniClockInterval);
          miniClockInterval = null;
          return;
        }
        const s = store.getActiveSession();
        const clk = formatDurationClock(Math.floor((Date.now() - s.startedAt) / 1000));
        if (dom.headerLiveTime) dom.headerLiveTime.textContent = clk;
        if (dom.miniWorkoutClock) dom.miniWorkoutClock.textContent = clk;
      }, 1000);
    }
  }
}

function renderActiveView() {
  if (activeView === 'today') {
    todayView.render();
  } else if (activeView === 'exercises') {
    exercisesView.render();
  } else if (activeView === 'planner') {
    plannerView.render();
  } else if (activeView === 'progress') {
    progressView.render();
  } else if (activeView === 'workout') {
    if (!store.getActiveSession()) {
      navigate('today');
      return;
    }
    workoutView.render();
  }
}

function syncNavCapsule(viewName) {
  const nav = dom.mobileNav;
  const capsule = dom.mobileNavCapsule;
  if (!nav || !capsule) return;
  const active = nav.querySelector(`[data-view="${viewName}"]`) || nav.querySelector('[data-view="today"]');
  if (!active) return;
  requestAnimationFrame(() => {
    capsule.style.width = `${active.offsetWidth}px`;
    capsule.style.transform = `translateX(${active.offsetLeft}px)`;
  });
}

function navigate(viewName, options = {}) {
  if (!['today', 'exercises', 'planner', 'progress', 'workout'].includes(viewName)) return;
  if (viewName === 'workout' && !store.getActiveSession()) {
    viewName = 'today';
  }

  activeView = viewName;
  if (viewName === 'planner' && plannerView) {
    plannerView.setOptions(options);
  } else if (viewName === 'exercises' && exercisesView && (options.groupId || options.dayId)) {
    exercisesView.setOptions(options);
  }

  // Wake Lock & Dynamic Ambient Glow Mood
  if (viewName === 'workout') {
    acquireWakeLock();
    document.body.classList.add('glow-workout');
  } else {
    releaseWakeLock();
    document.body.classList.remove('glow-workout');
  }

  dom.viewToday.hidden = viewName !== 'today';
  dom.viewExercises.hidden = viewName !== 'exercises';
  dom.viewPlanner.hidden = viewName !== 'planner';
  dom.viewProgress.hidden = viewName !== 'progress';
  dom.viewWorkout.hidden = viewName !== 'workout';
  document.body.classList.toggle('in-workout', viewName === 'workout');

  dom.navButtons.forEach((btn) => {
    const isActive = btn.dataset.view === viewName;
    btn.classList.toggle('is-active', isActive);
    if (isActive) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  syncNavCapsule(viewName);
  syncMiniWorkoutBar();
  renderActiveView();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function startWorkout(dayId) {
  const { lang } = store.getPrefs();
  const existing = store.getActiveSession();
  if (existing) {
    navigate('workout');
    return;
  }
  const session = store.startSession(dayId);
  if (session) {
    hapticTap(16);
    showToast(t(lang, 'toast.workoutStarted'));
    navigate('workout');
  }
}

function getInitialViewFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const v = params.get('view');
    if (v && ['today', 'exercises', 'planner', 'progress'].includes(v)) return v;
  } catch {
    // Ignore malformed query
  }
  return 'today';
}

function init() {
  pwaController = initPWA({
    installBtn: dom.installAppBtn,
    installModalRoot: dom.installModalRoot,
    store,
    showToast
  });

  todayView = createTodayView({
    container: dom.viewToday,
    store,
    navigate,
    startWorkout,
    openExerciseModal: (ex, opts) => exerciseModal.open(ex, opts),
    applyTemplateQuick: (templateId) => {
      const stats = store.getWeekStats();
      if (stats.totalExercises === 0) {
        const tpl = getTemplateById(templateId);
        store.applyTemplate(templateId);
        pulseCelebrateGlow(3200);
        const { lang } = store.getPrefs();
        const name = tpl ? (lang === 'en' ? tpl.titleEn : tpl.titleAr) : templateId;
        showToast(t(lang, 'planner.planApplied', { name }));
        renderActiveView();
        return;
      }
      navigate('planner', { plannerTab: 'templates' });
      plannerView.requestApplyTemplate(templateId);
    },
    showToast
  });

  exercisesView = createExercisesView({
    container: dom.viewExercises,
    store,
    openExerciseModal: (ex, opts) => exerciseModal.open(ex, opts),
    showToast
  });

  plannerView = createPlannerView({
    container: dom.viewPlanner,
    store,
    navigate,
    startWorkout,
    openExerciseModal: (ex, opts) => exerciseModal.open(ex, opts),
    showToast
  });

  progressView = createProgressView({
    container: dom.viewProgress,
    store,
    navigate,
    openExerciseModal: (ex, opts) => exerciseModal.open(ex, opts),
    showToast
  });

  workoutView = createWorkoutView({
    container: dom.viewWorkout,
    summaryRoot: dom.summaryModalRoot,
    store,
    navigate,
    openExerciseModal: (ex, opts) => exerciseModal.open(ex, opts),
    showToast,
    pulseCelebrateGlow
  });

  dom.brandBtn?.addEventListener('click', () => {
    hapticTap(10);
    navigate('today');
  });

  dom.quickAddBtn?.addEventListener('click', () => {
    hapticTap(10);
    navigate('exercises');
  });

  dom.navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      hapticTap(10);
      navigate(btn.dataset.view);
    });
  });

  dom.headerLivePill?.addEventListener('click', () => navigate('workout'));
  dom.miniWorkoutResume?.addEventListener('click', () => navigate('workout'));

  dom.langToggleBtn?.addEventListener('click', () => {
    hapticTap(10);
    const current = store.getPrefs().lang;
    store.updatePrefs({ lang: current === 'ar' ? 'en' : 'ar' });
  });

  dom.themeToggleBtn?.addEventListener('click', () => {
    hapticTap(10);
    const current = store.getPrefs().theme;
    store.updatePrefs({ theme: current === 'dark' ? 'light' : 'dark' });
  });

  window.addEventListener('scroll', () => {
    if (dom.header) {
      dom.header.classList.toggle('is-scrolled', window.scrollY > 12);
    }
  }, { passive: true });

  window.addEventListener('resize', () => syncNavCapsule(activeView));

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && exerciseModal.isOpen()) {
      ev.preventDefault();
      exerciseModal.close();
    }
  });

  store.subscribe((reason) => {
    syncChromeStrings();
    if (reason === 'prefs') {
      renderActiveView();
      exerciseModal.rerender();
      if (pwaController?.isOpen()) pwaController.openInstallGuide();
      return;
    }
    if (reason === 'prs') {
      return;
    }
    if (activeView === 'exercises' && reason === 'week') {
      exercisesView.refreshBadges();
      return;
    }
    renderActiveView();
  });

  syncChromeStrings();
  navigate(getInitialViewFromUrl());
}

init();
