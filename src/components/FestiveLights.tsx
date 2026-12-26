const BULBS = [
  { cx: 4, cy: 14, color: 'gold', delay: '0s' },
  { cx: 12, cy: 20, color: 'warm', delay: '1.1s' },
  { cx: 20, cy: 16, color: 'cranberry', delay: '2.2s' },
  { cx: 28, cy: 22, color: 'warm', delay: '0.6s' },
  { cx: 36, cy: 15, color: 'pine', delay: '1.8s' },
  { cx: 44, cy: 20, color: 'gold', delay: '2.9s' },
  { cx: 56, cy: 20, color: 'warm', delay: '1.4s' },
  { cx: 64, cy: 15, color: 'cranberry', delay: '0.3s' },
  { cx: 72, cy: 22, color: 'gold', delay: '2.4s' },
  { cx: 80, cy: 16, color: 'warm', delay: '0.9s' },
  { cx: 88, cy: 20, color: 'pine', delay: '2.1s' },
  { cx: 96, cy: 14, color: 'gold', delay: '1.3s' },
] as const;

export function FestiveLights() {
  return (
    <div className="mb-lights" aria-hidden="true">
      <svg viewBox="0 0 100 34" preserveAspectRatio="none" className="mb-lights-wire">
        <path
          d="M0 10 Q12.5 26 25 14 T50 18 T75 14 T100 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.22"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {BULBS.map((b) => (
        <span
          key={b.cx}
          className={`mb-bulb mb-bulb-${b.color}`}
          style={{
            left: `${b.cx}%`,
            top: `${b.cy - 2}px`,
            animationDelay: b.delay,
          }}
        />
      ))}
    </div>
  );
}
