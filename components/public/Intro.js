'use client';
import { useEffect, useState } from 'react';
import gsap from 'gsap';

// Monogram, then the full logo, then the site. Shown once per browser session.
export default function Intro() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || sessionStorage.getItem('tl_intro')) { setOn(false); return; }
    sessionStorage.setItem('tl_intro', '1');
    document.documentElement.dataset.intro = 'run';
    const done = () => { delete document.documentElement.dataset.intro; setOn(false); window.dispatchEvent(new Event('tl-intro-done')); };
    const tl = gsap.timeline({ onComplete: () => gsap.to('#intro', { opacity: 0, duration: 0.6, onComplete: done }) });
    tl.from('#mono', { scale: 0.2, opacity: 0, rotateY: -160, duration: 1, ease: 'back.out(1.5)' })
      .to('#mono', { duration: 0.6 })
      .to('#mono', { opacity: 0, scale: 0.8, duration: 0.5 })
      .fromTo('#ilg', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'power2.out' }, '-=0.1')
      .to('#ilg', { duration: 0.9 });
    return () => { tl.kill(); delete document.documentElement.dataset.intro; };
  }, []);
  if (!on) return null;
  return (
    <div id="intro">
      <img id="mono" src="/monogram.png" alt="Tizy Leads TL monogram" />
      <img id="ilg" src="/logo.png" alt="Tizy Leads" style={{ opacity: 0 }} />
    </div>
  );
}
