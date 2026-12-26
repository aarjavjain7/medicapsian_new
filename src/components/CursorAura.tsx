import { useEffect, useRef } from 'react';

export function CursorAura() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    let visible = false;
    let hovering = false;
    let pressed = false;
    let tx = -100;
    let ty = -100;
    let rx = -100;
    let ry = -100;
    let rafId = 0;

    const interactiveSelector =
      'a, button, input, select, textarea, [role="button"], .hub-card, .es-card';

    const updateClasses = () => {
      ring.classList.toggle('vis', visible);
      ring.classList.toggle('hov', hovering);
      ring.classList.toggle('down', pressed);
      dot.classList.toggle('vis', visible);
      dot.classList.toggle('hov', hovering);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        visible = true;
        rx = tx;
        ry = ty;
      }
      const target = e.target as HTMLElement | null;
      hovering = Boolean(target?.closest(interactiveSelector));
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      updateClasses();
    };

    const onPointerDown = () => {
      pressed = true;
      updateClasses();
    };

    const onPointerUp = () => {
      pressed = false;
      updateClasses();
    };

    const onPointerLeave = () => {
      visible = false;
      hovering = false;
      pressed = false;
      updateClasses();
    };

    const tick = () => {
      rx += (tx - rx) * 0.18;
      ry += (ty - ry) * 0.18;
      const scale = pressed ? 0.82 : hovering ? 1.55 : 1;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale})`;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="mb-cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="mb-cursor-dot" aria-hidden="true" />
    </>
  );
}
