// Interactive Stylized Anatomical SVG Muscle Body Map Widget
// Highlights muscles scheduled for the selected day (primary coral) & week (emerald),
// and lets users tap any muscle region directly to open its exercises.

const SVG_NS = 'http://www.w3.org/2000/svg';

// Stylized anatomical silhouette regions mapped to the 6 curated muscle groups
const ZONES = [
  { groupId: 'shoulders', paths: ['M35 45 C35 37 45 34 52 36 L52 50 L37 52 Z', 'M105 45 C105 37 95 34 88 36 L88 50 L103 52 Z'] },
  { groupId: 'chest', paths: ['M53 38 L70 40 L87 38 L86 58 C80 61 74 61 70 59 C66 61 60 61 54 58 Z'] },
  { groupId: 'back', paths: ['M46 54 L53 56 L55 77 L47 73 Z', 'M94 54 L87 56 L85 77 L93 73 Z'] },
  { groupId: 'arms', paths: ['M36 54 L45 55 L42 96 L33 94 Z', 'M104 54 L95 55 L98 96 L107 94 Z'] },
  { groupId: 'abs', paths: ['M57 62 L83 62 L81 98 C75 102 65 102 59 98 Z'] },
  { groupId: 'legs', paths: ['M53 102 L69 104 L65 178 L51 178 L49 136 Z', 'M87 102 L71 104 L75 178 L89 178 L91 136 Z'] }
];

export function buildInteractiveBodyMap({ focusGroups = new Set(), weekGroups = new Set(), labels = {}, onSelectGroup }) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 140 192');
  svg.setAttribute('class', 'bodymap-svg');
  svg.setAttribute('role', 'img');

  // Minimalist head & neck silhouette (non-interactive context)
  const head = document.createElementNS(SVG_NS, 'circle');
  head.setAttribute('cx', '70');
  head.setAttribute('cy', '18');
  head.setAttribute('r', '11');
  head.setAttribute('fill', 'var(--border-strong)');
  head.setAttribute('opacity', '0.6');
  svg.appendChild(head);

  const neck = document.createElementNS(SVG_NS, 'rect');
  neck.setAttribute('x', '65');
  neck.setAttribute('y', '29');
  neck.setAttribute('width', '10');
  neck.setAttribute('height', '8');
  neck.setAttribute('rx', '3');
  neck.setAttribute('fill', 'var(--border-strong)');
  neck.setAttribute('opacity', '0.5');
  svg.appendChild(neck);

  for (const zone of ZONES) {
    const g = document.createElementNS(SVG_NS, 'g');
    const isFocus = focusGroups.has(zone.groupId);
    const isWeek = !isFocus && weekGroups.has(zone.groupId);

    const title = document.createElementNS(SVG_NS, 'title');
    title.textContent = labels[zone.groupId] || zone.groupId;
    g.appendChild(title);

    for (const d of zone.paths) {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', d);
      let cls = 'body-zone';
      if (isFocus) cls += ' is-focus';
      else if (isWeek) cls += ' is-active-week';
      path.setAttribute('class', cls);
      path.setAttribute('data-zone', zone.groupId);
      g.appendChild(path);
    }

    if (typeof onSelectGroup === 'function') {
      g.addEventListener('click', () => onSelectGroup(zone.groupId));
    }
    svg.appendChild(g);
  }

  return svg;
}
