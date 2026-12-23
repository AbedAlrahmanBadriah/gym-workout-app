// Lightweight Zero-Dependency Canvas Confetti Burst (respects prefers-reduced-motion)

const COLORS = ['#FF5722', '#FF8A50', '#16A36E', '#32DF96', '#F59E0B', '#38BDF8', '#FAF8F5'];

export function launchConfetti({ count = 52, durationMs = 1700, originX = null, originY = null, palette = null } = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'confetti-canvas';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }

  const ox = originX ?? canvas.width * 0.5;
  const oy = originY ?? canvas.height * 0.36;
  const colors = palette && palette.length ? palette : COLORS;

  const particles = Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3.5 + Math.random() * 8.5;
    return {
      x: ox + (Math.random() - 0.5) * 80,
      y: oy + (Math.random() - 0.5) * 40,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4.5,
      size: 5 + Math.random() * 6,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)]
    };
  });

  const start = performance.now();

  function frame(now) {
    const elapsed = now - start;
    const alpha = Math.max(0, 1 - elapsed / durationMs);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.26; // gravity
      p.vx *= 0.985;
      p.rotation += p.vRot;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.62);
      ctx.restore();
    }

    if (elapsed < durationMs) {
      requestAnimationFrame(frame);
    } else {
      canvas.remove();
    }
  }

  requestAnimationFrame(frame);
}

export function tweenNumberText(node, target, { duration = 520, format = (v) => String(Math.round(v)) } = {}) {
  if (!node) return;
  const end = Number(target) || 0;
  if (
    typeof window === 'undefined' ||
    typeof requestAnimationFrame !== 'function' ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
    end === 0
  ) {
    node.textContent = format(end);
    return;
  }

  const start = performance.now();
  function step(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    node.textContent = format(end * eased);
    if (t < 1) requestAnimationFrame(step);
    else node.textContent = format(end);
  }
  requestAnimationFrame(step);
}
