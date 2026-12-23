'use client';
import { useState } from 'react';

export default function LoginPage() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    const f = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: f.get('email'), password: f.get('password') }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || 'Something went wrong. Please try again.'); setBusy(false); return; }
      window.location.href = data.role === 'admin' ? '/admin' : '/app';
    } catch {
      setError('Could not reach the server. Please try again.'); setBusy(false);
    }
  }

  return (
    <div className="auth">
      <form className="glass box" onSubmit={submit}>
        <img src="/logo.png" alt="Tizy Leads" />
        <h1>Welcome <span className="serif">back</span>.</h1>
        <label className="fld">Email<input name="email" type="email" required autoComplete="email" /></label>
        <label className="fld">Password<input name="password" type="password" required autoComplete="current-password" /></label>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn main" type="submit" disabled={busy} style={{ width: '100%' }}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="note center" style={{ marginTop: 16 }}>Access is sent to your email after your payment is approved.</p>
      </form>
    </div>
  );
}
