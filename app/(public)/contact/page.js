import Link from 'next/link';
import { SITE } from '../../../lib/site-config.js';

export const metadata = { title: 'Contact' };

export default function Contact() {
  return (
    <>
      <section className="phead"><div className="lab">CONTACT</div><h1>Get in <span className="serif">touch</span>.</h1></section>
      <section style={{ paddingTop: 30 }}>
        <div className="grid">
          <div className="glass pop"><div className="ttl">Email</div><div className="dim">{SITE.email}</div></div>
          <div className="glass pop"><div className="ttl">Phone / WhatsApp</div><div className="dim">{SITE.phone}</div></div>
          <div className="glass pop"><div className="ttl">Hours</div><div className="dim">{SITE.hours}</div></div>
          <div className="glass pop"><div className="ttl">Address</div><div className="dim">{SITE.address}</div></div>
        </div>
      </section>
      <div className="cta2"><h2>Prefer a <span className="serif">call</span>?</h2><Link className="btn" href="/book">Book a call</Link></div>
    </>
  );
}
