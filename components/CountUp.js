'use client';
import { useEffect, useState } from 'react';

// Shows the real number straight away (so it works without JavaScript), then counts up once in the browser.
export default function CountUp({ value }) {
  const [n, setN] = useState(value);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf; const start = performance.now();
    const tick = (t) => { const p = Math.min(1, (t - start) / 900); setN(Math.round(value * p)); if (p < 1) raf = requestAnimationFrame(tick); };
    setN(0); raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{n.toLocaleString('en-US')}</>;
}
