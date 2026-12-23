'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SITE } from '../../lib/site-config.js';
import { submitForm, PREVIEW_NOTE } from '../../lib/api-client.js';

const PLANS = [
  { code: 'basic', name: 'Basic', amount: 15000, note: '10K leads a month · 1,500 downloads a day' },
  { code: 'standard', name: 'Standard', amount: 30000, note: '25K leads a month · 3,000 downloads a day' },
  { code: 'premium', name: 'Premium', amount: 45000, note: '50K leads a month · 5,000 downloads a day' },
];

export default function PayForm() {
  const [plan, setPlan] = useState('standard');
  const [preview, setPreview] = useState(null);
  const [state, setState] = useState({ busy: false, error: '', done: null });
  useEffect(() => { const p = new URLSearchParams(window.location.search).get('plan'); if (PLANS.some((x) => x.code === p)) setPlan(p); }, []);
  const cur = PLANS.find((p) => p.code === plan);

  function onFile(e) {
    const f = e.target.files?.[0];
    if (!f || !f.type.startsWith('image/')) { setPreview(null); return; }
    const r = new FileReader(); r.onload = () => setPreview(r.result); r.readAsDataURL(f);
  }
  async function submit(e) {
    e.preventDefault();
    setState({ busy: true, error: '', done: null });
    const fd = new FormData(e.currentTarget); fd.set('plan', plan);
    const out = await submitForm('payment', fd);
    setState(out.ok ? { busy: false, error: '', done: { email: fd.get('email'), preview: out.preview } } : { busy: false, error: out.error, done: null });
  }

  return (
    <div className="payg">
      <div>
        <div className="glass"><div className="lab">1. CHOOSE YOUR PLAN</div>
          <div className="pls">{PLANS.map((p) => (
            <label key={p.code} className="pl"><input type="radio" name="planpick" checked={plan === p.code} onChange={() => setPlan(p.code)} />
              <span><b>{p.name}</b> · PKR {p.amount.toLocaleString('en-US')}<br /><span className="dim">{p.note}</span></span></label>))}</div>
        </div>
        <div className="glass" style={{ marginTop: 18 }}><div className="lab">2. SEND THE PAYMENT</div>
          <div className="ttl">Send PKR {cur.amount.toLocaleString('en-US')} for {cur.name}</div>
          <div className="dim"><b style={{ color: '#fff' }}>Bank transfer</b><br />Account title: {SITE.payment.bankTitle}<br />Bank: {SITE.payment.bankName}<br />Account number / IBAN: {SITE.payment.bankNumber}<br /><br /><b style={{ color: '#fff' }}>Mobile wallet</b><br />{SITE.payment.wallet}</div>
        </div>
      </div>
      <div>
        {!state.done ? (
          <form className="glass" onSubmit={submit}>
            <div className="lab">3. UPLOAD AND SUBMIT</div>
            <label className="fld" style={{ marginTop: 12 }}>Your name<input name="name" required autoComplete="name" /></label>
            <label className="fld">Email for access<input name="email" type="email" required autoComplete="email" /></label>
            <p className="dim" style={{ margin: '-8px 0 14px' }}>Your login access is sent to this email. Use the one you will log in with.</p>
            <label className="fld">Phone<input name="phone" type="tel" autoComplete="tel" /></label>
            <label className="fld">Transaction ID (optional)<input name="txn" /></label>
            <label className="fld">Payment screenshot<input name="proof" type="file" accept="image/*" required onChange={onFile} /></label>
            {preview && <img src={preview} alt="Screenshot preview" style={{ maxWidth: '100%', maxHeight: 260, borderRadius: 12, marginBottom: 14 }} />}
            {state.error && <p className="err" role="alert">{state.error}</p>}
            <button className="btn main" type="submit" disabled={state.busy}>{state.busy ? 'Sending…' : 'Submit payment proof'}</button>
          </form>
        ) : (
          <div className="glass"><div className="lab">RECEIVED</div><h2 style={{ fontSize: 30 }}>Thank you.</h2>
            <p className="dim">We have your payment proof. After we check it, access is sent to <b style={{ color: '#C6F432' }}>{state.done.email}</b>. Your 30 days start when access is approved.</p>
            <p className="dim">Questions? <Link href="/book" style={{ color: '#C6F432' }}>Book a call</Link>.</p>
            {state.done.preview && <p className="note" style={{ textAlign: 'left' }}>{PREVIEW_NOTE}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
