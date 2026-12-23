// PWA Lifecycle: Service Worker Registration, iPhone Install Guide, Screen Wake Lock & Haptics

import { t } from './i18n.js';
import { el, clearNode, svgIcon } from './icons.js';

let deferredPrompt = null;
let wakeLockSentinel = null;
let wakeLockWanted = false;

export function isStandaloneMode() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.navigator.standalone === true ||
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
  );
}

export function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function hapticTap(ms = 12) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Haptics unsupported on iOS Safari; fail silently
  }
}

export function hapticSuccess() {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([18, 45, 24]);
    }
  } catch {
    // Ignore
  }
}

export async function acquireWakeLock() {
  wakeLockWanted = true;
  if (typeof navigator === 'undefined' || !navigator.wakeLock) return;
  try {
    if (!wakeLockSentinel) {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => {
        wakeLockSentinel = null;
      });
    }
  } catch {
    // Wake lock can fail if tab is backgrounded or low-power mode is on
  }
}

export async function releaseWakeLock() {
  wakeLockWanted = false;
  if (!wakeLockSentinel) return;
  try {
    await wakeLockSentinel.release();
  } catch {
    // Ignore
  }
  wakeLockSentinel = null;
}

function iosShareSvg() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  for (const d of ['M12 3v12', 'm7 8 5-5 5 5', 'M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7']) {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  }
  return svg;
}

export function initPWA({ installBtn, installModalRoot, store, showToast }) {
  // 1. Register offline Service Worker
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    const registerSW = () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    };
    if (typeof document !== 'undefined' && document.readyState === 'complete') {
      registerSW();
    } else {
      window.addEventListener('load', registerSW, { once: true });
    }
  }

  // Re-acquire screen wake lock if user returns mid-workout
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && wakeLockWanted) {
        acquireWakeLock();
      }
    });
  }

  // Capture Android/Desktop native install prompt if supported
  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault();
    deferredPrompt = ev;
    syncInstallButton();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    syncInstallButton();
    const { lang } = store.getPrefs();
    showToast(t(lang, 'pwa.installedToast'));
  });

  function syncInstallButton() {
    if (!installBtn) return;
    // Hide install CTA automatically once running inside installed Home Screen app
    installBtn.hidden = isStandaloneMode();
  }

  function closeModal() {
    if (!installModalRoot) return;
    clearNode(installModalRoot);
    document.body.classList.remove('modal-open');
  }

  function openInstallGuide() {
    if (!installModalRoot) return;
    clearNode(installModalRoot);
    const { lang } = store.getPrefs();
    document.body.classList.add('modal-open');

    const canNativePrompt = Boolean(deferredPrompt);

    const primaryAction = canNativePrompt
      ? el('button', {
          type: 'button',
          id: 'pwa-native-install-btn',
          className: 'btn btn-primary btn-lg btn-block',
          onClick: async () => {
            if (!deferredPrompt) return;
            deferredPrompt.prompt();
            const choice = await deferredPrompt.userChoice.catch(() => null);
            deferredPrompt = null;
            syncInstallButton();
            closeModal();
            if (choice && choice.outcome === 'accepted') {
              showToast(t(lang, 'pwa.installedToast'));
            }
          }
        }, [svgIcon('plus', 18), el('span', { text: t(lang, 'pwa.installNow') })])
      : null;

    const stepsList = el('ol', { style: 'list-style:none;padding:0;margin:14px 0;display:flex;flex-direction:column;gap:10px;' }, [
      el('li', { className: 'glass-subcard', style: 'padding:12px 14px;display:flex;align-items:center;gap:12px;' }, [
        el('span', { className: 'tag tag-azure tabular-nums', text: '1' }),
        el('div', { style: 'flex:1;min-width:0;' }, [
          el('div', { className: 'ex-row-title', text: t(lang, 'pwa.iosStep1Title') }),
          el('div', { className: 'page-sub', text: t(lang, 'pwa.iosStep1Desc') })
        ]),
        el('span', { style: 'color:var(--azure-light);flex-shrink:0;' }, iosShareSvg())
      ]),
      el('li', { className: 'glass-subcard', style: 'padding:12px 14px;display:flex;align-items:center;gap:12px;' }, [
        el('span', { className: 'tag tag-azure tabular-nums', text: '2' }),
        el('div', { style: 'flex:1;min-width:0;' }, [
          el('div', { className: 'ex-row-title', text: t(lang, 'pwa.iosStep2Title') }),
          el('div', { className: 'page-sub', text: t(lang, 'pwa.iosStep2Desc') })
        ]),
        el('span', { style: 'color:var(--azure-light);flex-shrink:0;' }, svgIcon('plus', 18))
      ]),
      el('li', { className: 'glass-subcard', style: 'padding:12px 14px;display:flex;align-items:center;gap:12px;' }, [
        el('span', { className: 'tag tag-azure tabular-nums', text: '3' }),
        el('div', { style: 'flex:1;min-width:0;' }, [
          el('div', { className: 'ex-row-title', text: t(lang, 'pwa.iosStep3Title') }),
          el('div', { className: 'page-sub', text: t(lang, 'pwa.iosStep3Desc') })
        ]),
        el('span', { style: 'color:var(--emerald);flex-shrink:0;' }, svgIcon('check', 18))
      ])
    ]);

    const panel = el('div', {
      className: 'sheet-panel',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'install-modal-title'
    }, [
      el('div', { className: 'sheet-grab-bar', 'aria-hidden': 'true' }),
      el('div', { className: 'sheet-head' }, [
        el('span', { className: 'tag tag-azure', text: t(lang, 'pwa.modalEyebrow') }),
        el('button', {
          type: 'button',
          className: 'icon-btn',
          'aria-label': t(lang, 'a11y.close'),
          onClick: closeModal
        }, svgIcon('close', 18))
      ]),
      el('div', { style: 'display:flex;align-items:center;gap:14px;margin-bottom:14px;' }, [
        el('img', {
          src: 'icons/apple-touch-icon.png?v=20261223-liquid',
          alt: t(lang, 'brand.title'),
          style: 'border-radius:16px;flex-shrink:0;',
          width: '60',
          height: '60'
        }),
        el('div', {}, [
          el('h2', { id: 'install-modal-title', className: 'page-title', style: 'font-size:1.2rem;', text: t(lang, 'pwa.modalTitle') }),
          el('p', { className: 'page-sub', text: t(lang, 'pwa.modalSubtitle') })
        ])
      ]),
      el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;' }, [
        el('span', { className: 'tag tag-emerald' }, [svgIcon('check', 13), el('span', { text: t(lang, 'pwa.perkOffline') })]),
        el('span', { className: 'tag tag-azure' }, [svgIcon('sparkles', 13), el('span', { text: t(lang, 'pwa.perkFullscreen') })]),
        el('span', { className: 'tag' }, [svgIcon('timer', 13), el('span', { text: t(lang, 'pwa.perkWakeLock') })])
      ]),
      primaryAction,
      stepsList,
      el('button', {
        type: 'button',
        className: 'btn btn-glass btn-block',
        onClick: closeModal
      }, el('span', { text: t(lang, 'pwa.gotIt') }))
    ]);

    const backdrop = el('div', { className: 'sheet-backdrop', id: 'install-modal' }, panel);
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) closeModal();
    });
    installModalRoot.appendChild(backdrop);
  }

  installBtn?.addEventListener('click', openInstallGuide);

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && installModalRoot && installModalRoot.firstChild) {
      ev.preventDefault();
      closeModal();
    }
  });

  syncInstallButton();

  return {
    openInstallGuide,
    closeModal,
    syncInstallButton,
    isOpen: () => Boolean(installModalRoot && installModalRoot.firstChild)
  };
}
