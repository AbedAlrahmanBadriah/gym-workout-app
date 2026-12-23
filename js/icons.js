// Crisp SVG Icons, Bespoke Muscle-Group Emblems & Safe DOM Builders

const SVG_NS = 'http://www.w3.org/2000/svg';

const ICONS = {
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  check: ['M20 6 9 17l-5-5'],
  close: ['M18 6 6 18', 'm6 6 12 12'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'm20 20-3.5-3.5'],
  play: ['M7 5.5v13l11-6.5-11-6.5z'],
  pause: ['M8 5h3v14H8z', 'M13 5h3v14h-3z'],
  arrowUp: ['m18 15-6-6-6 6'],
  arrowDown: ['m6 9 6 6 6-6'],
  trash: ['M3 6h18', 'M8 6V4h8v2', 'M19 6l-1 14H6L5 6'],
  dumbbell: ['M6.5 6.5v11', 'M3.5 9v6', 'M17.5 6.5v11', 'M20.5 9v6', 'M6.5 12h11'],
  home: ['M3 10.5 12 3l9 7.5', 'M5 9.5V20h14V9.5'],
  calendar: ['M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', 'M16 3v4', 'M8 3v4', 'M3 10h18'],
  sparkles: ['M12 3l1.6 4.8L18.5 9.5l-4.9 1.7L12 16l-1.6-4.8L5.5 9.5l4.9-1.7L12 3z', 'M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z'],
  flame: ['M12 2.5c2 3.2 6 5.8 6 10.7a6 6 0 1 1-12 0c0-2.5 1.2-4.7 2.8-6.4.1 1.7 1.1 2.7 2.2 3.2-.6-2.4-.3-5.2 1-7.5z'],
  trophy: ['M7 4h10v5a5 5 0 0 1-10 0V4z', 'M7 6H4v2a3 3 0 0 0 3 3', 'M17 6h3v2a3 3 0 0 1-3 3', 'M12 14v5', 'M8 20h8'],
  sun: ['M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z', 'M12 2v2', 'M12 20v2', 'm4.9 4.9 1.4 1.4', 'm17.7 17.7 1.4 1.4', 'M2 12h2', 'M20 12h2', 'm4.9 19.1 1.4-1.4', 'm17.7 6.3 1.4-1.4'],
  moon: ['M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z'],
  volumeOn: ['M11 5 6 9H3v6h3l5 4V5z', 'M15.5 8.5a5 5 0 0 1 0 7', 'M18.5 6a8.5 8.5 0 0 1 0 12'],
  volumeOff: ['M11 5 6 9H3v6h3l5 4V5z', 'm22 9-6 6', 'm16 9 6 6'],
  timer: ['M10 2h4', 'M12 14l3-3', 'M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16z'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  activity: ['M3 12h4l3-7 4 14 3-7h4'],
  bolt: ['M13 2 4 14h7l-1 8 10-12h-7l1-8z'],
  chevronRight: ['m9 18 6-6-6-6'],
  chevronLeft: ['m15 18-6-6 6-6'],
  skipForward: ['M5 5l9 7-9 7V5z', 'M19 5v14'],
  minimize: ['M6 9l6 6 6-6'],
  info: ['M12 16v-4', 'M12 8h.01', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'],
  layers: ['M12 3 2 8l10 5 10-5-10-5z', 'm2 13 10 5 10-5', 'm2 18 10 5 10-5']
};

// Minimalist editorial line emblems for each muscle group
const MUSCLE_EMBLEMS = {
  all: ['M4 6h16', 'M4 12h16', 'M4 18h10'],
  chest: ['M4 8c2-2 5-3 8-1 3-2 6-1 8 1v4c0 3-3 5-8 5s-8-2-8-5V8z', 'M12 7v10'],
  back: ['M6 5l6 4 6-4', 'M5 10l7 5 7-5', 'M12 9v10'],
  legs: ['M8 4v7l-2 9', 'M16 4v7l2 9', 'M8 9h8'],
  shoulders: ['M4 14c0-4 3.5-7 8-7s8 3 8 7', 'M8 14v5', 'M16 14v5'],
  arms: ['M7 17c-1-3 0-7 3-9l3 2c1 1 2 1 3 0l2 3c-2 3-5 5-11 4z'],
  abs: ['M8 5h8v14H8z', 'M12 5v14', 'M8 9.5h8', 'M8 14h8']
};

export function svgIcon(name, size = 18, className = '') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.9');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  if (className) svg.setAttribute('class', className);

  const paths = ICONS[name] || [];
  for (const d of paths) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  }
  return svg;
}

export function muscleEmblem(groupId, size = 18) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.9');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const paths = MUSCLE_EMBLEMS[groupId] || MUSCLE_EMBLEMS.all;
  for (const d of paths) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  }
  return svg;
}

export function el(tag, props = null, children = null) {
  const node = document.createElement(tag);
  if (props) {
    for (const [key, val] of Object.entries(props)) {
      if (val === undefined || val === null || val === false) continue;
      if (key === 'className') {
        node.className = val;
      } else if (key === 'text') {
        node.textContent = String(val);
      } else if (key === 'dataset' && typeof val === 'object') {
        for (const [dk, dv] of Object.entries(val)) {
          node.dataset[dk] = String(dv);
        }
      } else if (key.startsWith('on') && typeof val === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (val === true) {
        node.setAttribute(key, '');
      } else {
        node.setAttribute(key, String(val));
      }
    }
  }

  if (children !== undefined && children !== null) {
    const list = Array.isArray(children) ? children : [children];
    for (const child of list) {
      if (child === null || child === undefined || child === false) continue;
      if (typeof child === 'string' || typeof child === 'number') {
        node.appendChild(document.createTextNode(String(child)));
      } else {
        node.appendChild(child);
      }
    }
  }
  return node;
}

export function clearNode(node) {
  while (node && node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

export function buildMediaFallback(groupId, caption = '', compact = false) {
  return el('div', { className: 'media-fallback' }, [
    el('span', { className: compact ? 'media-fallback-emblem is-compact' : 'media-fallback-emblem' }, [
      muscleEmblem(groupId || 'all', compact ? 18 : 26)
    ]),
    !compact && caption ? el('span', { className: 'media-fallback-label', text: caption }) : null
  ]);
}

export function populateMediaStage(container, { gifUrl, alt, groupId, fallbackLabel = '', compact = false }) {
  clearNode(container);
  if (!gifUrl) {
    container.classList.add('is-fallback');
    container.appendChild(buildMediaFallback(groupId, fallbackLabel, compact));
    return;
  }

  container.classList.remove('is-fallback');
  const img = el('img', {
    src: gifUrl,
    alt: alt || 'Exercise demonstration',
    loading: 'lazy',
    decoding: 'async'
  });

  img.addEventListener('error', () => {
    clearNode(container);
    container.classList.add('is-fallback');
    container.appendChild(buildMediaFallback(groupId, fallbackLabel, compact));
  });

  container.appendChild(img);
}

export function attachSheetSwipeToClose(panel, onClose) {
  if (!panel || typeof onClose !== 'function') return;
  let startY = 0;
  let currentY = 0;
  let dragging = false;

  panel.addEventListener('touchstart', (ev) => {
    if (panel.scrollTop > 0) return;
    startY = ev.touches[0].clientY;
    currentY = startY;
    dragging = true;
    panel.style.transition = 'none';
  }, { passive: true });

  panel.addEventListener('touchmove', (ev) => {
    if (!dragging) return;
    currentY = ev.touches[0].clientY;
    const dy = Math.max(0, currentY - startY);
    if (dy > 0) {
      panel.style.transform = `translateY(${dy}px)`;
    }
  }, { passive: true });

  panel.addEventListener('touchend', () => {
    if (!dragging) return;
    dragging = false;
    const dy = Math.max(0, currentY - startY);
    panel.style.transition = 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)';
    if (dy > 95) {
      panel.style.transform = 'translateY(100%)';
      setTimeout(onClose, 220);
    } else {
      panel.style.transform = 'translateY(0)';
    }
  }, { passive: true });
}

