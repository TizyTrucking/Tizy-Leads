'use client';
import { useState } from 'react';

export default function LogoutButton() {
  const [busy, setBusy] = useState(false);
  async function out() {
    setBusy(true);
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    window.location.href = '/login';
  }
  return <button className="btn sm" onClick={out} disabled={busy}>{busy ? 'Logging out…' : 'Log out'}</button>;
}
