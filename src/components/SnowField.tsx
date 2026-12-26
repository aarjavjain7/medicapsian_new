import { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  ox: number;
  oy: number;
  z: number;
  v: number;
  p: number;
  sway: number;
  rot: number;
  rotSpeed: number;
  crystal: boolean;
}

interface PulseRing {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const ex = Math.cos(angle) * radius;
    const ey = Math.sin(angle) * radius;
    ctx.moveTo(0, 0);
    ctx.lineTo(ex, ey);
    const bx = Math.cos(angle) * radius * 0.62;
    const by = Math.sin(angle) * radius * 0.62;
    const bLen = radius * 0.34;
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(angle + 0.6) * bLen, by + Math.sin(angle + 0.6) * bLen);
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(angle - 0.6) * bLen, by + Math.sin(angle - 0.6) * bLen);
  }
  ctx.stroke();
  ctx.restore();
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
    let flakes: Snowflake[] = [];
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
    let isDark = darkMq.matches;
    let lineCol = '26,84,68';
    let accentB = '168,28,54';
    let goldCol = '184,138,46';
    let rafId = 0;

    const readTheme = () => {
      const explicitTheme = document.documentElement.getAttribute('data-theme');
      isDark = explicitTheme === 'dark' || (explicitTheme !== 'light' && darkMq.matches);
      if (isDark) {
        lineCol = '226,242,236';
        accentB = '230,90,115';
        goldCol = '230,193,108';
      } else {
        lineCol = '26,84,68';
        accentB = '168,28,54';
        goldCol = '184,138,46';
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(130, Math.max(55, (width * height) / 11000)));
      flakes = Array.from({ length: count }, () => {
        const z = 0.4 + Math.random() * 0.9;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          ox: 0,
          oy: 0,
          z,
          v: 0.28 + Math.random() * 0.58,
          p: Math.random() * 6.283,
          sway: 0.16 + Math.random() * 0.28,
          rot: Math.random() * 6.283,
          rotSpeed: (Math.random() - 0.5) * 0.012,
          crystal: Math.random() < 0.24,
        };
      });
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
      pulses.push({ x: e.clientX, y: e.clientY, r: 6, alpha: 0.38 });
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
        scrollMomentum = Math.max(-36, Math.min(36, scrollMomentum + delta * 0.14));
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
      const sy = window.scrollY * 0.14;
      const streak = Math.min(18, Math.abs(scrollMomentum) * 0.72);
      const rendered: { x: number; y: number; z: number }[] = [];

      for (const f of flakes) {
        if (!rm) {
          f.y += f.v * f.z - scrollMomentum * 0.12 * f.z;
          f.x += Math.sin(t / 1900 + f.p) * f.sway;
          f.rot += f.rotSpeed;
        }
        if (f.y > height + 16) {
          f.y = -16;
          f.x = Math.random() * width;
        } else if (f.y < -16) {
          f.y = height + 16;
          f.x = Math.random() * width;
        }

        const baseX = (((f.x - mx * 46 * f.z) % width) + width) % width;
        const baseY = (((f.y - sy * f.z) % height) + height) % height;

        // Gentle cursor swirl / displacement
        if (pointerActive && !rm) {
          const dx = baseX - smoothPx;
          const dy = baseY - smoothPy;
          const dist = Math.hypot(dx, dy);
          const radius = 145;
          if (dist > 1 && dist < radius) {
            const force = ((radius - dist) / radius) * 16 * f.z;
            f.ox += ((dx / dist) * force - f.ox) * 0.14;
            f.oy += ((dy / dist) * force - f.oy) * 0.14;
          } else {
            f.ox *= 0.92;
            f.oy *= 0.92;
          }
        } else {
          f.ox *= 0.92;
          f.oy *= 0.92;
        }

        const rx = baseX + f.ox;
        const ry = baseY + f.oy;
        rendered.push({ x: rx, y: ry, z: f.z });

        let boost = 0;
        if (pointerActive) {
          const d = Math.hypot(rx - smoothPx, ry - smoothPy);
          if (d < 160) boost = (1 - d / 160) * 0.35;
        }

        const alpha = Math.min(0.88, (isDark ? 0.28 : 0.42) + f.z * 0.26 + boost);

        if (streak > 2.2 && !rm) {
          const len = streak * f.z;
          const dir = scrollMomentum >= 0 ? 1 : -1;
          ctx.strokeStyle = isDark
            ? `rgba(244,250,248,${(alpha * 0.72).toFixed(3)})`
            : `rgba(116,144,136,${(alpha * 0.45).toFixed(3)})`;
          ctx.lineWidth = Math.max(1.1, f.z * 1.8);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx, ry + dir * len);
          ctx.stroke();
        } else if (f.crystal) {
          const r = f.z * 5.2;
          ctx.strokeStyle = isDark
            ? `rgba(244,250,248,${(alpha * 0.8).toFixed(3)})`
            : `rgba(255,255,255,${Math.min(0.95, alpha + 0.15).toFixed(3)})`;
          ctx.lineWidth = 1.05;
          ctx.lineCap = 'round';
          if (!isDark) {
            ctx.save();
            ctx.strokeStyle = `rgba(90,126,116,${(alpha * 0.32).toFixed(3)})`;
            ctx.lineWidth = 1.65;
            drawCrystal(ctx, rx, ry, r, f.rot);
            ctx.restore();
          }
          drawCrystal(ctx, rx, ry, r, f.rot);
        } else {
          const r = f.z * (1.8 + boost * 1.1);
          if (!isDark) {
            ctx.fillStyle = `rgba(102,136,128,${(alpha * 0.24).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(rx, ry, r + 0.8, 0, 6.283);
            ctx.fill();
            ctx.fillStyle = `rgba(255,255,255,${Math.min(0.96, alpha + 0.22).toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(244,250,248,${alpha.toFixed(3)})`;
          }
          ctx.beginPath();
          ctx.arc(rx, ry, r, 0, 6.283);
          ctx.fill();
        }
      }

      // Subtle winter constellation threads near cursor
      if (pointerActive && !rm) {
        const near: { x: number; y: number }[] = [];
        for (const pt of rendered) {
          const dist = Math.hypot(pt.x - smoothPx, pt.y - smoothPy);
          if (dist < 155) {
            near.push({ x: pt.x, y: pt.y });
            const alpha = (1 - dist / 155) * (isDark ? 0.2 : 0.14);
            ctx.strokeStyle = `rgba(${goldCol},${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(smoothPx, smoothPy);
            ctx.lineTo(pt.x, pt.y);
            ctx.stroke();
          }
        }

        for (let i = 0; i < near.length; i++) {
          for (let j = i + 1; j < near.length; j++) {
            const d = Math.hypot(near[i].x - near[j].x, near[i].y - near[j].y);
            if (d < 98) {
              const alpha = (1 - d / 98) * (isDark ? 0.13 : 0.09);
              ctx.strokeStyle = `rgba(${accentB},${alpha.toFixed(3)})`;
              ctx.lineWidth = 0.75;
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
          ring.r += 3.0;
          ring.alpha *= 0.93;
          if (ring.alpha < 0.02) return false;
          ctx.strokeStyle = `rgba(${lineCol},${ring.alpha.toFixed(3)})`;
          ctx.lineWidth = 1.25;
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

    readTheme();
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
    darkMq.addEventListener('change', readTheme);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      darkMq.removeEventListener('change', readTheme);
    };
  }, []);

  return (
    <>
      <div className="hub-glow" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 h-full w-full pointer-events-none z-[2]"
      />
    </>
  );
}
