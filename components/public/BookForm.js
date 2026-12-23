'use client';
import { useState } from 'react';
import { submitForm, PREVIEW_NOTE } from '../../lib/api-client.js';

export default function BookForm() {
  const [s, setS] = useState({ busy: false, error: '', done: null });
  async function submit(e) {
    e.preventDefault(); setS({ busy: true, error: '', done: null });
    const out = await submitForm('consultation', Object.fromEntries(new FormData(e.currentTarget)));
    setS(out.ok ? { busy: false, error: '', done: out } : { busy: false, error: out.error, done: null });
  }
  if (s.done) return <div className="glass narrow"><div className="lab">RECEIVED</div><h2 style={{ fontSize: 30 }}>Thank you.</h2><p className="dim">We will contact you to arrange the call.</p>{s.done.preview && <p className="note" style={{ textAlign: 'left' }}>{PREVIEW_NOTE}</p>}</div>;
  return (
    <form className="glass narrow" onSubmit={submit}>
      <label className="fld">Name<input name="name" required autoComplete="name" /></label>
      <label className="fld">Company<input name="company" autoComplete="organization" /></label>
      <label className="fld">Email<input name="email" type="email" required autoComplete="email" /></label>
      <label className="fld">Phone<input name="phone" type="tel" autoComplete="tel" /></label>
      <label className="fld">Business type<select name="business_type"><option>Dispatch company</option><option>Independent dispatcher</option><option>Dispatch agent</option><option>Other</option></select></label>
      <label className="fld">Requirements or questions<textarea name="message" rows={4} /></label>
      {s.error && <p className="err" role="alert">{s.error}</p>}
      <button className="btn main" type="submit" disabled={s.busy}>{s.busy ? 'Sending…' : 'Request a call'}</button>
    </form>
  );
}
