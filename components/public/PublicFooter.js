import Link from 'next/link';
import { SITE } from '../../lib/site-config.js';

export default function PublicFooter() {
  return (
    <footer>
      <div><img className="lg" src="/logo.png" alt="Tizy Leads" /><div style={{ marginTop: 10 }}>© {SITE.name}</div><div style={{ marginTop: 6 }}>{SITE.email} · {SITE.phone}</div></div>
      <nav>
        <Link href="/features">Features</Link><Link href="/pricing">Pricing</Link><Link href="/demo">Demo</Link><Link href="/services">Services</Link>
        <Link href="/book">Book a call</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/refund">Refunds</Link><Link href="/style-guide">Style guide</Link>
      </nav>
    </footer>
  );
}
