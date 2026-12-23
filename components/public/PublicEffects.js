'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Scroll and entrance animations for the public pages. Runs again on every page change.
// Elements are picked by class: .pop (pop in), .flip (rise and flip upright), [data-n] (count up), #rib (light ribbons), #panel (lime panel).
export default function PublicEffects() {
  const path = usePathname();
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = document.querySelector('.pub main');
    if (!root) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ring = root.querySelector('#ring');
    const showFinal = () => {
      root.querySelectorAll('[data-n]').forEach((e) => { e.textContent = Number(e.dataset.n).toLocaleString('en-US'); });
      if (ring) ring.setAttribute('stroke-dashoffset', String(314 * 0.35));
    };
    if (reduce) { showFinal(); return; }

    let raf = 0, ctx, stopped = false;
    const cv = root.querySelector('#rib');
    if (cv) {
      const c = cv.getContext('2d'); let W = 0, H = 0, t = 0;
      const size = () => { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight; };
      size(); window.addEventListener('resize', size);
      const draw = () => {
        c.clearRect(0, 0, W, H); t += 0.006;
        for (let i = 0; i < 26; i++) {
          c.beginPath();
          for (let x = 0; x <= W; x += 14) {
            const y = H * 0.55 + Math.sin(x * 0.004 + t + i * 0.18) * H * 0.14 + Math.sin(x * 0.009 - t * 1.3 + i * 0.1) * H * 0.06 + (i - 13) * 4;
            x ? c.lineTo(x, y) : c.moveTo(x, y);
          }
          c.strokeStyle = i % 6 === 0 ? 'rgba(198,244,50,.5)' : 'rgba(255,255,255,.10)'; c.lineWidth = 1; c.stroke();
        }
        raf = requestAnimationFrame(draw);
      };
      draw();
      cv._off = () => window.removeEventListener('resize', size);
    }

    const run = () => {
      if (stopped) return;
      ctx = gsap.context(() => {
        root.querySelectorAll('[data-n]').forEach((e) => {
          const o = { v: 0 }, n = Number(e.dataset.n);
          e.textContent = '0'; // the page ships with the real number (for visitors without JavaScript); count up from zero here
          gsap.to(o, { v: n, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: e, start: 'top 92%', once: true }, onUpdate: () => { e.textContent = Math.round(o.v).toLocaleString('en-US'); } });
        });
        root.querySelectorAll('.pop').forEach((e, i) => gsap.from(e, { y: 70, scale: 0.85, opacity: 0, duration: 0.8, delay: (i % 4) * 0.08, ease: 'back.out(1.4)', scrollTrigger: { trigger: e, start: 'top 92%' } }));
        if (root.querySelector('.mid')) {
          gsap.from('.mid h1, .mid .sub, .mid .cta', { y: 30, opacity: 0, duration: 0.8, stagger: 0.12 });
          gsap.from('.st > div', { y: 40, opacity: 0, duration: 0.9, delay: 0.3, stagger: 0.12 });
        }
        if (root.querySelector('.flip')) gsap.from('.flip', { rotateX: -75, y: 340, opacity: 0, transformOrigin: '50% 100%', duration: 1.3, stagger: 0.18, ease: 'power3.out', scrollTrigger: { trigger: '.cards', start: 'top 100%' } });
        if (root.querySelector('.bars')) gsap.from('.bars i', { scaleY: 0, transformOrigin: 'bottom', duration: 0.9, stagger: 0.08, ease: 'power2.out', scrollTrigger: { trigger: '.bars', start: 'top 90%' } });
        if (ring) gsap.to(ring, { strokeDashoffset: 314 * 0.35, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: ring, start: 'top 90%' } });
        if (root.querySelector('#panel')) gsap.fromTo('#panel', { scale: 0.35, borderRadius: 120 }, { scale: 1, borderRadius: 44, ease: 'none', scrollTrigger: { trigger: '#panelwrap', start: 'top bottom', end: 'center center', scrub: true } });
      }, root);
    };
    // wait for the logo intro if it is playing
    if (document.documentElement.dataset.intro === 'run') window.addEventListener('tl-intro-done', run, { once: true }); else run();

    return () => {
      stopped = true; window.removeEventListener('tl-intro-done', run);
      cancelAnimationFrame(raf); if (cv && cv._off) cv._off();
      if (ctx) ctx.revert();
    };
  }, [path]);
  return null;
}
