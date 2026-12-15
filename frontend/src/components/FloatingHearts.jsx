import { useMemo } from "react";

const HEART_PATH =
  "M12 21s-7.5-4.6-10-9.2C.4 8.3 2.2 5 5.6 5c2 0 3.4 1.1 4.4 2.6C11 6.1 12.4 5 14.4 5 17.8 5 19.6 8.3 18 11.8 15.5 16.4 12 21 12 21z";

const HEART_COLORS = ["#F4A6B8", "#F9C9D4", "#F5B94A", "#FCD98C"];

export default function FloatingHearts({ count = 6, foreground = false }) {
  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${10 + Math.random() * 80}%`,
        delay: Math.random() * 4,
        duration: 8 + Math.random() * 6,
        size: (foreground ? 18 : 14) + Math.random() * (foreground ? 16 : 10),
        opacity: foreground
          ? 0.55 + Math.random() * 0.25
          : 0.3 + Math.random() * 0.25,
        x: `${(Math.random() - 0.5) * 80}px`,
        blur: foreground ? Math.random() > 0.6 : false,
        color: HEART_COLORS[i % HEART_COLORS.length],
      })),
    [count, foreground]
  );

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        foreground ? "z-20" : "z-0"
      }`}
    >
      {hearts.map((h) => (
        <span
          key={h.id}
          className="absolute bottom-[-40px]"
          style={{
            left: h.left,
            width: h.size,
            height: h.size,
            opacity: h.opacity,
            filter: h.blur ? "blur(1.5px)" : "none",
            "--h-x": h.x,
            "--h-opacity": h.opacity,
            animation: `heartFloat ${h.duration}s linear ${h.delay}s infinite`,
          }}
        >
          <svg viewBox="0 0 24 24" className="h-full w-full">
            <path d={HEART_PATH} fill={h.color} />
          </svg>
        </span>
      ))}
    </div>
  );
}