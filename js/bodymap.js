// Muscle Map — interactive front/back SVG body (2026-12-23 redesign).
// Muscle states: 'ready' (today's plan, glowing orange), 'recovering'
// (trained <48h ago, muted), 'rested' (long rested / never, darkest),
// 'week' (planned this week, neutral). Tapping a muscle opens its exercises.

const SVG_NS = 'http://www.w3.org/2000/svg';

// Front view zones, mapped to the 6 curated muscle groups. viewBox 0 0 160 268.
const FRONT_ZONES = [
  { groupId: 'shoulders', paths: [
    'M38 58 C36 46 46 40 56 42 L57 58 C50 62 42 62 38 58 Z',
    'M122 58 C124 46 114 40 104 42 L103 58 C110 62 118 62 122 58 Z'] },
  { groupId: 'chest', paths: [
    'M58 44 L79 47 L79 72 C70 76 61 74 57 68 Z',
    'M102 44 L81 47 L81 72 C90 76 99 74 103 68 Z'] },
  { groupId: 'back', paths: [
    'M54 62 L57 70 L58 96 L50 92 C48 80 50 68 54 62 Z',
    'M106 62 L103 70 L102 96 L110 92 C112 80 110 68 106 62 Z'] },
  { groupId: 'arms', paths: [
    'M37 62 C31 66 29 78 31 92 L35 118 C37 124 44 124 45 117 L46 88 C46 76 43 66 37 62 Z',
    'M123 62 C129 66 131 78 129 92 L125 118 C123 124 116 124 115 117 L114 88 C114 76 117 66 123 62 Z',
    'M35 122 L45 122 L44 146 C43 151 37 151 36 146 Z',
    'M125 122 L115 122 L116 146 C117 151 123 151 124 146 Z'] },
  { groupId: 'abs', paths: [
    'M60 76 L100 76 L98 112 C90 117 70 117 62 112 Z'] },
  { groupId: 'legs', paths: [
    'M57 120 L78 121 L76 172 C70 177 60 176 56 170 Z',
    'M103 120 L82 121 L84 172 C90 177 100 176 104 170 Z',
    'M57 178 L75 178 L73 226 C68 231 59 230 56 224 Z',
    'M103 178 L85 178 L87 226 C92 231 101 230 104 224 Z',
    'M55 232 L74 232 L75 244 L52 244 Z',
    'M105 232 L86 232 L85 244 L108 244 Z'] }
];

// Back view zones: traps/lats (back), rear delts, triceps, glutes/hamstrings/calves (legs).
const BACK_ZONES = [
  { groupId: 'shoulders', paths: [
    'M38 58 C36 46 46 40 56 42 L57 58 C50 62 42 62 38 58 Z',
    'M122 58 C124 46 114 40 104 42 L103 58 C110 62 118 62 122 58 Z'] },
  { groupId: 'back', paths: [
    'M58 42 L102 42 L100 66 C92 84 86 96 80 104 C74 96 68 84 60 66 Z',
    'M62 106 L98 106 L97 120 L63 120 Z'] },
  { groupId: 'chest', paths: [] },
  { groupId: 'arms', paths: [
    'M37 62 C31 66 29 78 31 92 L35 118 C37 124 44 124 45 117 L46 88 C46 76 43 66 37 62 Z',
    'M123 62 C129 66 131 78 129 92 L125 118 C123 124 116 124 115 117 L114 88 C114 76 117 66 123 62 Z',
    'M35 122 L45 122 L44 146 C43 151 37 151 36 146 Z',
    'M125 122 L115 122 L116 146 C117 151 123 151 124 146 Z'] },
  { groupId: 'abs', paths: [] },
  { groupId: 'legs', paths: [
    'M56 122 L78 122 L77 146 C69 151 59 149 55 142 Z',
    'M104 122 L82 122 L83 146 C91 151 101 149 105 142 Z',
    'M57 150 L76 150 L75 196 C69 201 60 200 56 194 Z',
    'M103 150 L84 150 L85 196 C91 201 100 200 104 194 Z',
    'M57 202 L74 202 L73 232 C68 236 59 235 56 230 Z',
    'M103 202 L86 202 L87 232 C92 236 101 235 104 230 Z',
    'M55 238 L74 238 L75 248 L52 248 Z',
    'M105 238 L86 238 L85 248 L108 248 Z'] }
];

function stateClass(state) {
  if (state === 'ready') return ' is-ready';
  if (state === 'recovering') return ' is-recovering';
  if (state === 'rested') return ' is-rested';
  if (state === 'week') return ' is-active-week';
  return '';
}

function buildSvg(zones, { states, labels, stateLabels, onSelectGroup }) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 160 268');
  svg.setAttribute('class', 'bodymap-svg');
  svg.setAttribute('role', 'group');

  const head = document.createElementNS(SVG_NS, 'circle');
  head.setAttribute('cx', '80');
  head.setAttribute('cy', '20');
  head.setAttribute('r', '14');
  head.setAttribute('class', 'body-silhouette');
  svg.appendChild(head);

  const neck = document.createElementNS(SVG_NS, 'rect');
  neck.setAttribute('x', '73');
  neck.setAttribute('y', '33');
  neck.setAttribute('width', '14');
  neck.setAttribute('height', '10');
  neck.setAttribute('rx', '4');
  neck.setAttribute('class', 'body-silhouette');
  svg.appendChild(neck);

  for (const zone of zones) {
    if (!zone.paths.length) continue;
    const state = states[zone.groupId] || 'rested';
    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', 'body-zone-group');
    g.setAttribute('role', 'button');
    g.setAttribute('tabindex', '0');
    const label = labels[zone.groupId] || zone.groupId;
    const stateLabel = stateLabels[state] || '';
    g.setAttribute('aria-label', stateLabel ? `${label} — ${stateLabel}` : label);

    const title = document.createElementNS(SVG_NS, 'title');
    title.textContent = g.getAttribute('aria-label');
    g.appendChild(title);

    for (const d of zone.paths) {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', d);
      path.setAttribute('class', `body-zone${stateClass(state)}`);
      path.setAttribute('data-zone', zone.groupId);
      g.appendChild(path);
    }

    if (typeof onSelectGroup === 'function') {
      g.addEventListener('click', () => onSelectGroup(zone.groupId));
      g.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelectGroup(zone.groupId);
        }
      });
    }
    svg.appendChild(g);
  }

  return svg;
}

export function buildInteractiveBodyMap({
  states = {},
  focusGroups = new Set(),
  weekGroups = new Set(),
  labels = {},
  stateLabels = {},
  frontLabel = 'Front',
  backLabel = 'Back',
  onSelectGroup
} = {}) {
  // Backward compatibility with the previous focus/week API.
  const resolved = { ...states };
  for (const id of weekGroups) if (!resolved[id]) resolved[id] = 'week';
  for (const id of focusGroups) resolved[id] = 'ready';

  const wrap = document.createElement('div');
  wrap.className = 'bodymap-wrap';

  const stage = document.createElement('div');
  stage.className = 'bodymap-svg-stage';

  let view = 'front';
  const renderSvg = () => {
    stage.replaceChildren(buildSvg(view === 'front' ? FRONT_ZONES : BACK_ZONES, {
      states: resolved,
      labels,
      stateLabels,
      onSelectGroup
    }));
  };

  const toggle = document.createElement('div');
  toggle.className = 'bodymap-toggle';
  toggle.setAttribute('role', 'tablist');

  const makeBtn = (id, text) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `bodymap-toggle-btn${view === id ? ' is-active' : ''}`;
    btn.textContent = text;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', view === id ? 'true' : 'false');
    btn.addEventListener('click', () => {
      if (view === id) return;
      view = id;
      for (const b of toggle.children) {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      }
      renderSvg();
    });
    return btn;
  };

  toggle.appendChild(makeBtn('front', frontLabel));
  toggle.appendChild(makeBtn('back', backLabel));

  renderSvg();
  wrap.appendChild(stage);
  wrap.appendChild(toggle);
  return wrap;
}
