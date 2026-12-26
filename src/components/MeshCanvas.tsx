import { useEffect, useRef, type RefObject } from 'react';

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface MeshCanvasProps {
  scrollContainerRef: RefObject<HTMLDivElement | null>;
}

export function MeshCanvas({ scrollContainerRef }: MeshCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cw = 0;
    let ch = 0;
    let nodes: NodePoint[] = [];
    let rafId = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerIn = false;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = canvas.offsetWidth;
      ch = canvas.offsetHeight;
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((cw * ch) / 14500);
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * cw,
        y: Math.random() * ch,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
      }));
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        pointerX = x;
        pointerY = y;
        pointerIn = true;
      } else {
        pointerIn = false;
      }
    };

    const onPointerLeave = () => {
      pointerIn = false;
    };

    const draw = () => {
      const sy = scrollContainerRef.current?.scrollTop ?? 0;
      if (!rm && sy > ch * 1.3) {
        rafId = requestAnimationFrame(draw);
        return;
      }

      ctx.clearRect(0, 0, cw, ch);
      const offset = rm ? 0 : sy * 0.3;

      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;

        if (pointerIn && !rm) {
          const dx = n.x - pointerX;
          const dy = n.y - offset - pointerY;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < 130) {
            const push = ((130 - dist) / 130) * 0.45;
            n.x += (dx / dist) * push;
            n.y += (dy / dist) * push;
          }
        }

        if (n.x < 0 || n.x > cw) n.vx *= -1;
        if (n.y < 0 || n.y > ch) n.vy *= -1;
        n.x = Math.max(0, Math.min(cw, n.x));
        n.y = Math.max(0, Math.min(ch, n.y));
      }

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ay = a.y - offset;
        ctx.fillStyle = 'rgba(255,255,255,.72)';
        ctx.fillRect(a.x - 1, ay - 1, 2.2, 2.2);

        if (pointerIn && !rm) {
          const pd = Math.hypot(a.x - pointerX, ay - pointerY);
          if (pd < 180) {
            ctx.strokeStyle = `rgba(232,198,122,${0.44 * (1 - pd / 180)})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(pointerX, pointerY);
            ctx.lineTo(a.x, ay);
            ctx.stroke();
          }
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 140) {
            ctx.strokeStyle = `rgba(255,255,255,${0.25 * (1 - dist / 140)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, ay);
            ctx.lineTo(b.x, b.y - offset);
            ctx.stroke();
          }
        }
      }

      if (!rm) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onResize = () => {
      size();
      if (rm) draw();
    };

    size();
    draw();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [scrollContainerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}
