'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoutButton from './LogoutButton.js';

const NAV = [
  ['PLATFORM', [['/admin', 'Overview'], ['/admin/carriers', 'Carriers'], ['/admin/import', 'Bulk import'], ['/admin/quality', 'Data quality'], ['/admin/demo', 'Demo leads']]],
  ['CUSTOMERS', [['/admin/clients', 'Clients'], ['/admin/plans', 'Plans and limits'], ['/admin/payments', 'Payment proofs'], ['/admin/calls', 'Book-a-call'], ['/admin/uploads', 'Lead uploads'], ['/admin/suggestions', 'Suggestions'], ['/admin/services', 'Service requests']]],
  ['RESEARCH', [['/admin/research', 'Categories'], ['/admin/filters', 'Filter settings']]],
];

export default function AdminShell({ user, children }) {
  const path = usePathname();
  return (
    <div className="app">
      <aside className="side">
        <img src="/logo.png" alt="Tizy Leads" />
        <nav>{NAV.map(([group, items]) => (
          <div key={group}><div className="ng">{group}</div>
            {items.map(([href, label]) => <Link key={href} href={href} className={path === href ? 'on' : ''}>{label}</Link>)}</div>))}</nav>
        <div className="me">{user.email} · Admin<br /><LogoutButton /></div>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}
