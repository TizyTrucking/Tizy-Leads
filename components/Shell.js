'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoutButton from './LogoutButton.js';

// Pages that are not built yet are shown but not clickable.
const NAV = [
  ['HOME', [['/app', 'Overview', true], ['/app/database', 'Carrier database', true], ['/app/research', 'Research leads', true], ['/app/saved', 'Saved leads', true]]],
  ['ACCOUNT', [['/app/downloads', 'Download center', true], ['/app/subscription', 'Subscription', true], ['/app/upload', 'Upload leads', true], ['/app/suggest', 'Suggest a feature', true], ['/app/services', 'Services', true], ['/app/settings', 'Settings', true]]],
];

export default function Shell({ user, children }) {
  const path = usePathname();
  return (
    <div className="app">
      <aside className="side">
        <img src="/logo.png" alt="Tizy Leads" />
        <nav>
          {NAV.map(([group, items]) => (
            <div key={group}>
              <div className="ng">{group}</div>
              {items.map(([href, label, built]) =>
                built ? <Link key={href} href={href} className={path === href ? 'on' : ''}>{label}</Link>
                      : <span key={href}>{label}<small>SOON</small></span>)}
            </div>
          ))}
        </nav>
        <div className="me">{user.email}<br /><LogoutButton /></div>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}
