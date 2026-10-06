// Partículas ingrávidas: polvo en un haz de luz, granos de café flotando, burbujas, chispas, pétalos.
//   <canvas data-particles data-count="80" data-shape="dust|bean|bubble|spark|petal"
//           data-color="#fff" data-speed="1" data-depth="1"></canvas>
// El canvas ocupa su contenedor (position:absolute; inset:0 con la clase .fill).
// Las partículas reaccionan al scroll (deriva) y al cursor (se apartan).
import { prefersReduced, opt, cssVar, isMobile } from '../core.js';

export default function initParticles(root = document) {
  root.querySelectorAll('canvas[data-particles]').forEach((canvas) => {
    const ctx = canvas.getContext('2d');
    const shape = canvas.dataset.shape || 'dust';
    const count = Math.round(opt(canvas, 'count', 70) * (isMobile() ? 0.5 : 1));
    const color = canvas.dataset.color || cssVar('--fg') || '#fff';
    const speed = opt(canvas, 'speed', 1);
    const dpr = Math.min(devicePixelRatio, 2);
    let W = 0, H = 0, lastScroll = scrollY, scrollVel = 0;
    const mouse = { x: -1e4, y: -1e4 };

    const resize = () => {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    addEventListener('resize', resize);
    resize();

    const rand = (a, b) => a + Math.random() * (b - a);
    const ps = Array.from({ length: count }, () => ({
      x: rand(0, W), y: rand(0, H), z: rand(0.3, 1), // z = profundidad (tamaño, velocidad, desenfoque)
      vx: rand(-0.15, 0.15), vy: rand(-0.25, 0.05), rot: rand(0, Math.PI * 2), vr: rand(-0.01, 0.01),
    }));

    canvas.parentElement.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });

    const drawOne = (p) => {
      const s = (shape === 'dust' ? 1.6 : shape === 'spark' ? 1.2 : 7) * p.z * opt(canvas, 'depth', 1);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = 0.25 + p.z * 0.6;
      ctx.fillStyle = color; ctx.strokeStyle = color;
      if (shape === 'bean') { // grano de café: elipse con surco
        ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.68, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha *= 0.5; ctx.strokeStyle = cssVar('--bg') || '#000'; ctx.lineWidth = s * 0.15;
        ctx.beginPath(); ctx.moveTo(-s * 0.8, 0); ctx.quadraticCurveTo(0, s * 0.3, s * 0.8, 0); ctx.stroke();
      } else if (shape === 'bubble') {
        ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.stroke();
      } else if (shape === 'petal') {
        ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      } else if (shape === 'spark') {
        ctx.shadowBlur = 12; ctx.shadowColor = color;
        ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    };

    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

    const tick = () => {
      if (visible) {
        scrollVel = scrollVel * 0.9 + (scrollY - lastScroll) * 0.1;
        lastScroll = scrollY;
        ctx.clearRect(0, 0, W, H);
        for (const p of ps) {
          if (!prefersReduced) {
            const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
            if (d2 < 14000) { p.vx += dx / d2 * 2; p.vy += dy / d2 * 2; }
            p.vx *= 0.985; p.vy *= 0.985;
            p.x += (p.vx + Math.sin(p.y * 0.01) * 0.05) * speed * p.z;
            p.y += (p.vy - 0.08 - scrollVel * 0.04) * speed * p.z;
            p.rot += p.vr * speed;
            if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
            if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
          }
          drawOne(p);
        }
      }
      if (!prefersReduced) requestAnimationFrame(tick);
    };
    tick();
  });
}
