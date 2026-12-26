import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  ox: number;
  oy: number;
  z: number;
  v: number;
  p: number;
}

interface PulseRing {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

export function SnowField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const darkMq = window.matchMedia('(prefers-color-scheme: dark)');

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let pulses: PulseRing[] = [];
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    let px = -9999;
    let py = -9999;
    let smoothPx = -9999;
    let smoothPy = -9999;
    let pointerActive = false;
    let lastScrollY = window.scrollY;
    let scrollMomentum = 0;
    let col = '38,44,143';
    let accentB = '179,23,58';
    let rafId = 0;

    const readColor = () => {
      const styles = getComputedStyle(document.documentElement);
      col = styles.getPropertyValue('--pr').trim() || col;
      accentB = darkMq.matches ? '255,107,139' : '179,23,58';
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(140, (width * height) / 10500));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        ox: 0,
        oy: 0,
        z: 0.35 + Math.random() * 0.85,
        v: 0.14 + Math.random() * 0.42,
        p: Math.random() * 6.28,
      }));
    };

    const onPointerMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!pointerActive) {
        smoothPx = px;
        smoothPy = py;
      }
      pointerActive = true;
      tx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      ty = e.clientY / Math.max(1, window.innerHeight) - 0.5;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (rm) return;
      pulses.push({ x: e.clientX, y: e.clientY, r: 6, alpha: 0.42 });
      if (pulses.length > 6) pulses.shift();
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onScroll = () => {
      const curY = window.scrollY;
      const delta = curY - lastScrollY;
      lastScrollY = curY;
      if (!rm) {
        scrollMomentum = Math.max(-42, Math.min(42, scrollMomentum + delta * 0.16));
      } else {
        draw(0);
      }
    };

    const draw = (t: number) => {
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      scrollMomentum *= 0.88;
      if (Math.abs(scrollMomentum) < 0.02) scrollMomentum = 0;

      if (pointerActive) {
        smoothPx += (px - smoothPx) * 0.2;
        smoothPy += (py - smoothPy) * 0.2;
        document.documentElement.style.setProperty('--mx', `${smoothPx.toFixed(1)}px`);
        document.documentElement.style.setProperty('--my', `${smoothPy.toFixed(1)}px`);
      }

      ctx.clearRect(0, 0, width, height);
      const sy = window.scrollY * 0.18;
      const streak = Math.min(22, Math.abs(scrollMomentum) * 0.85);
      const rendered: { x: number; y: number; z: number }[] = [];

      for (const p of particles) {
        if (!rm) {
          p.y += p.v * p.z - scrollMomentum * 0.14 * p.z;
          p.x += Math.sin(t / 1800 + p.p) * 0.18;
        }
        if (p.y > height + 12) {
          p.y = -12;
          p.x = Math.random() * width;
        } else if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }

        const baseX = (((p.x - mx * 54 * p.z) % width) + width) % width;
        const baseY = (((p.y - sy * p.z) % height) + height) % height;

        // Interactive cursor displacement field
        if (pointerActive && !rm) {
          const dx = baseX - smoothPx;
          const dy = baseY - smoothPy;
          const dist = Math.hypot(dx, dy);
          const radius = 155;
          if (dist > 1 && dist < radius) {
            const force = ((radius - dist) / radius) * 18 * p.z;
            p.ox += ((dx / dist) * force - p.ox) * 0.16;
            p.oy += ((dy / dist) * force - p.oy) * 0.16;
          } else {
            p.ox *= 0.9;
            p.oy *= 0.9;
          }
        } else {
          p.ox *= 0.9;
          p.oy *= 0.9;
        }

        const rx = baseX + p.ox;
        const ry = baseY + p.oy;
        rendered.push({ x: rx, y: ry, z: p.z });

        let boost = 0;
        if (pointerActive) {
          const d = Math.hypot(rx - smoothPx, ry - smoothPy);
          if (d < 170) boost = (1 - d / 170) * 0.55;
        }

        const alpha = Math.min(0.92, 0.24 + (0.42 * p.z) / 1.2 + boost + streak * 0.01);
        ctx.fillStyle = `rgba(${col},${alpha.toFixed(3)})`;

        if (streak > 1.8 && !rm) {
          // Subtle kinetic streak along scroll direction
          const len = streak * p.z;
          const dir = scrollMomentum >= 0 ? 1 : -1;
          ctx.strokeStyle = `rgba(${col},${(alpha * 0.85).toFixed(3)})`;
          ctx.lineWidth = Math.max(1.2, p.z * 2.1);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx, ry + dir * len);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(rx, ry, p.z * (1.8 + boost * 1.4), 0, 6.283);
          ctx.fill();
        }
      }

      // Draw crisp constellation lines near the cursor
      if (pointerActive && !rm) {
        const near: { x: number; y: number; dist: number }[] = [];
        for (const pt of rendered) {
          const dist = Math.hypot(pt.x - smoothPx, pt.y - smoothPy);
          if (dist < 175) {
            near.push({ x: pt.x, y: pt.y, dist });
            const alpha = (1 - dist / 175) * 0.28;
            ctx.strokeStyle = `rgba(${col},${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(smoothPx, smoothPy);
            ctx.lineTo(pt.x, pt.y);
            ctx.stroke();
          }
        }

        for (let i = 0; i < near.length; i++) {
          for (let j = i + 1; j < near.length; j++) {
            const d = Math.hypot(near[i].x - near[j].x, near[i].y - near[j].y);
            if (d < 110) {
              const alpha = (1 - d / 110) * 0.16;
              ctx.strokeStyle = `rgba(${accentB},${alpha.toFixed(3)})`;
              ctx.lineWidth = 0.9;
              ctx.beginPath();
              ctx.moveTo(near[i].x, near[i].y);
              ctx.lineTo(near[j].x, near[j].y);
              ctx.stroke();
            }
          }
        }
      }

      // Click pulse rings
      if (pulses.length > 0 && !rm) {
        pulses = pulses.filter((ring) => {
          ring.r += 3.2;
          ring.alpha *= 0.93;
          if (ring.alpha < 0.02) return false;
          ctx.strokeStyle = `rgba(${col},${ring.alpha.toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.r, 0, 6.283);
          ctx.stroke();
          return true;
        });
      }

      if (!rm) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onResize = () => {
      resize();
      if (rm) draw(0);
    };

    readColor();
    resize();
    if (rm) {
      draw(0);
    } else {
      rafId = requestAnimationFrame(draw);
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    darkMq.addEventListener('change', readColor);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      darkMq.removeEventListener('change', readColor);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 h-full w-full pointer-events-none z-0"
      />
      <div className="hub-glow" aria-hidden="true" />
    </>
  );
}
