'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [['/features', 'Features'], ['/research', 'Research Leads'], ['/pricing', 'Pricing'], ['/demo', 'Demo'], ['/services', 'Services'], ['/how-it-works', 'How it works'], ['/contact', 'Contact']];

export default function PublicHeader() {
  const path = usePathname();
  return (
    <header>
      <Link href="/" aria-label="Tizy Leads home"><img className="lg" src="/logo.png" alt="Tizy Leads" /></Link>
      <nav>{NAV.map(([href, label]) => <Link key={href} href={href} className={path === href ? 'on' : ''}>{label}</Link>)}</nav>
      <div className="hd"><Link className="btn sm" href="/login">Login</Link><Link className="btn main sm" href="/book">Book a call</Link></div>
    </header>
  );
}
