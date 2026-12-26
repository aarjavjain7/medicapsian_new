import type React from 'react';

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function useInteractiveCard(maxTilt = 8) {
  return {
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      el.style.setProperty('--cx', `${x}px`);
      el.style.setProperty('--cy', `${y}px`);
      if (prefersReducedMotion()) return;
      const ry = (x / Math.max(1, r.width) - 0.5) * maxTilt;
      const rx = (0.5 - y / Math.max(1, r.height)) * maxTilt;
      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
      const el = e.currentTarget;
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    },
  };
}

export function useMagneticPull(strength = 6) {
  return {
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (prefersReducedMotion()) return;
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * strength;
      const dy = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * strength;
      el.style.setProperty('--bx', `${dx.toFixed(2)}px`);
      el.style.setProperty('--by', `${dy.toFixed(2)}px`);
    },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
      const el = e.currentTarget;
      el.style.setProperty('--bx', '0px');
      el.style.setProperty('--by', '0px');
    },
  };
}
