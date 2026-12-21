"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Counts a number like "40+", "1,200" or "95%" up from 0 when it scrolls into view.
// Without JavaScript (or with "reduce motion" on) the final number is simply shown.
export default function CountUp({ value, duration = 1800 }: { value: string; duration?: number }) {
  const match = value.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/);
  const prefix = match?.[1] ?? "";
  const target = match ? Number(match[2].replace(/,/g, "")) : NaN;
  const suffix = match?.[3] ?? "";
  const decimals = match?.[2].split(".")[1]?.length ?? 0;
  const useCommas = match?.[2].includes(",") ?? false;

  const ref = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState<number | null>(null); // null = show the final value
  const [armed, setArmed] = useState(false); // true once reset to 0 and waiting to be seen

  // Before the first paint, reset to 0 so there's no flash of the final number
  useLayoutEffect(() => {
    if (Number.isNaN(target)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setCurrent(0);
    setArmed(true);
  }, [target]);

  useEffect(() => {
    if (!armed || !ref.current) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3); // fast start, gentle finish
          setCurrent(target * eased);
          if (t < 1) frame = requestAnimationFrame(tick);
          else setCurrent(null);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [armed, target, duration]);

  if (Number.isNaN(target)) return <>{value}</>;

  const shown =
    current === null
      ? value
      : prefix +
        current.toLocaleString("en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
          useGrouping: useCommas,
        }) +
        suffix;

  return (
    <span ref={ref} className="tabular-nums" aria-label={value}>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}
