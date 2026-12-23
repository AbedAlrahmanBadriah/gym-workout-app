// Living pixel scene — week scrubber. Canvas pixel-art gym landscape;
// dragging the sun/moon handle scrubs Sun..Sat, lighting dawn→night,
// updating day label + planned-volume bars. Real data passed in.

const SKIES = [
  ['#1B2A4A', '#3E5C76', '#E8B27A'], // dawn
  ['#2C4A73', '#5B87A8', '#F2D49B'], // morning
  ['#35618C', '#7FB2C9', '#FFE9B8'], // noon
  ['#2C4A73', '#8A7A8C', '#F0A868'], // afternoon
  ['#23264A', '#7A4A5E', '#FE6700'], // sunset
  ['#141A33', '#3A3358', '#C96A4A'], // dusk
  ['#070B18', '#141E38', '#2A3A5E']  // night
];

function lerp(a, b, t) { return a + (b - a) * t; }
function hexRgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function mix(c1, c2, t) {
  const a = hexRgb(c1); const b = hexRgb(c2);
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}
function skyAt(pos) {
  const i = Math.min(5, Math.floor(pos));
  const t = pos - i;
  return SKIES[i].map((c, k) => mix(c, SKIES[i + 1][k], t));
}

export function buildPixelScene({ days, selectedIndex, onSelectDay, lang }) {
  const wrap = document.createElement('div');
  wrap.className = 'pixel-scene';
  const canvas = document.createElement('canvas');
  canvas.className = 'pixel-canvas';
  canvas.width = 340; canvas.height = 150;
  canvas.setAttribute('aria-hidden', 'true');
  wrap.appendChild(canvas);

  const label = document.createElement('div');
  label.className = 'pixel-scene-label';
  wrap.appendChild(label);

  const bars = document.createElement('div');
  bars.className = 'pixel-bars';
  const maxSets = Math.max(12, ...days.map((d) => d.sets || 0));
  const barEls = days.map((d, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pixel-bar';
    b.setAttribute('aria-label', d.label);
    const fill = document.createElement('span');
    fill.className = 'pixel-bar-fill';
    fill.style.height = `${d.sets > 0 ? Math.max(18, Math.round((d.sets / maxSets) * 100)) : 8}%`;
    const cap = document.createElement('span');
    cap.className = 'pixel-bar-cap';
    cap.textContent = d.short;
    b.append(fill, cap);
    b.addEventListener('click', () => commit(i));
    bars.appendChild(b);
    return b;
  });
  wrap.appendChild(bars);

  const hint = document.createElement('div');
  hint.className = 'pixel-scene-hint';
  hint.textContent = lang === 'en' ? 'Drag the sun across your week' : 'اسحب الشمس على أيام أسبوعك';
  wrap.appendChild(hint);

  let pos = selectedIndex;
  let target = selectedIndex;
  let raf = null;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function draw() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width; const H = canvas.height;
    const [top, mid, low] = skyAt(pos);
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, top); grad.addColorStop(0.55, mid); grad.addColorStop(1, low);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    const night = Math.max(0, (pos - 4.6) / 1.4);
    // stars
    if (night > 0) {
      ctx.fillStyle = `rgba(245,242,234,${0.9 * night})`;
      const stars = [[30, 18], [80, 10], [140, 24], [200, 12], [260, 20], [315, 14], [110, 34], [230, 36]];
      for (const [x, y] of stars) ctx.fillRect(x, y, 3, 3);
    }
    // sun / moon handle position along arc
    const sx = 28 + (pos / 6) * (W - 56);
    const sy = 92 - Math.sin((pos / 6) * Math.PI) * 62;
    ctx.fillStyle = night > 0.6 ? '#F5F2EA' : '#FFD9A0';
    ctx.fillRect(sx - 11, sy - 11, 22, 22);
    ctx.fillStyle = 'rgba(254,103,0,0.35)';
    if (night <= 0.6) ctx.fillRect(sx - 16, sy - 16, 32, 32);
    // mountains
    ctx.fillStyle = mix('#101014', '#1E2A44', night * 0.5);
    ctx.beginPath();
    ctx.moveTo(0, 118); ctx.lineTo(55, 74); ctx.lineTo(105, 104); ctx.lineTo(160, 62);
    ctx.lineTo(220, 100); ctx.lineTo(278, 70); ctx.lineTo(340, 108); ctx.lineTo(340, 150); ctx.lineTo(0, 150);
    ctx.closePath(); ctx.fill();
    // ground
    ctx.fillStyle = '#0B0B0F'; ctx.fillRect(0, 128, W, 22);
    // gym building with lit windows
    ctx.fillStyle = '#14141A'; ctx.fillRect(18, 92, 86, 38); ctx.fillRect(30, 80, 62, 12);
    ctx.fillStyle = night > 0.25 || pos > 3.4 ? '#FFD9A0' : '#3E5C76';
    ctx.fillRect(28, 102, 12, 12); ctx.fillRect(50, 102, 12, 12); ctx.fillRect(72, 102, 12, 12);
    // pine
    ctx.fillStyle = '#1E4634';
    ctx.fillRect(140, 92, 24, 16); ctx.fillRect(144, 78, 16, 14); ctx.fillRect(148, 66, 8, 12);
    ctx.fillStyle = '#0B0B0F'; ctx.fillRect(149, 108, 6, 22);
    // worker robot (mustard armor, wrench hand)
    const rx = 196; const ry = 96;
    ctx.fillStyle = '#D9A441'; ctx.fillRect(rx, ry, 18, 20); // chest
    ctx.fillStyle = '#8A8D90'; ctx.fillRect(rx + 3, ry - 12, 12, 12); // head
    ctx.fillStyle = '#0B0B0F'; ctx.fillRect(rx + 5, ry - 8, 8, 3); // visor
    ctx.fillStyle = '#FE6700'; ctx.fillRect(rx + 7, ry + 5, 5, 4); // chest light
    ctx.fillStyle = '#8A8D90'; ctx.fillRect(rx - 8, ry + 2, 7, 18); ctx.fillRect(rx + 19, ry + 2, 7, 14);
    ctx.fillStyle = '#B8B3A4'; ctx.fillRect(rx + 20, ry + 16, 10, 8); // wrench
    ctx.fillStyle = '#3A3A44'; ctx.fillRect(rx + 1, ry + 20, 6, 14); ctx.fillRect(rx + 11, ry + 20, 6, 14);
    // barbell
    ctx.fillStyle = '#26262E'; ctx.fillRect(248, 116, 44, 5);
    ctx.fillRect(242, 106, 8, 24); ctx.fillRect(290, 106, 8, 24);
  }

  function syncUi() {
    const idx = Math.round(pos);
    const d = days[idx];
    label.textContent = d ? `${d.label}${d.sets ? ` · ${d.sets}` : ''}` : '';
    barEls.forEach((b, i) => b.classList.toggle('is-active', i === idx));
  }

  function animate() {
    if (!canvas.isConnected) { raf = null; return; }
    pos += (target - pos) * 0.16;
    if (Math.abs(target - pos) < 0.002) pos = target;
    draw(); syncUi();
    if (pos !== target) raf = requestAnimationFrame(animate);
    else raf = null;
  }
  function go(i) {
    target = Math.max(0, Math.min(6, i));
    if (reduced) { pos = target; draw(); syncUi(); return; }
    if (!raf) raf = requestAnimationFrame(animate);
  }
  function commit(i) {
    go(i);
    if (typeof onSelectDay === 'function') onSelectDay(days[i].id, i);
  }

  // drag on canvas
  let dragging = false;
  const posFromEvent = (ev) => {
    const r = canvas.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width;
    return Math.max(0, Math.min(6, x * 6));
  };
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', (ev) => { dragging = true; canvas.setPointerCapture(ev.pointerId); go(posFromEvent(ev)); });
  canvas.addEventListener('pointermove', (ev) => { if (dragging) go(posFromEvent(ev)); });
  const endDrag = (ev) => { if (!dragging) return; dragging = false; commit(Math.round(posFromEvent(ev))); };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  draw(); syncUi();
  return wrap;
}
