'use client';
import { useState } from 'react';
import { Page, Grid, Stat, Badge, Modal, PreviewNote } from '../../../components/ui.js';
import { proofs as seed } from '../../../lib/sample.js';

export default function Payments() {
  const [rows, setRows] = useState(seed);
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState('All');
  const setStatus = (i, status) => setRows(rows.map((r, j) => (j === i ? { ...r, status } : r)));
  const count = (s) => rows.filter((r) => r.status === s).length;
  return (
    <Page title="Payment proofs" note="Check the amount and that it reached your account before you approve. If the email already has an account, approving renews it instead of creating a new one.">
      <Grid cols={4}><Stat label="Waiting" value={String(count('Waiting'))} sub="need your review" /><Stat label="Approved" value={String(count('Approved'))} sub="accounts created" /><Stat label="Rejected" value={String(count('Rejected'))} sub="sent back" /></Grid>
      <div className="bar" style={{ margin: '18px 0' }}><label>Show<select value={filter} onChange={(e) => setFilter(e.target.value)}>{['All', 'Waiting', 'Approved', 'Rejected'].map((o) => <option key={o}>{o}</option>)}</select></label></div>
      {rows.map((r, i) => (filter === 'All' || filter === r.status) && (
        <div className="glass" key={i} style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            <div style={{ flex: '0 0 200px' }}><div className="drop" style={{ padding: '20px 8px', height: 170, display: 'grid', placeItems: 'center' }}>Screenshot<br />[image]</div></div>
            <div style={{ flex: '1 1 280px' }}>
              <div className="between"><div className="ttl">{r.name}</div><Badge tone={r.status === 'Approved' ? 'on' : r.status === 'Rejected' ? 'no' : ''}>{r.status}</Badge></div>
              <div className="dim">Access email: [email]<br />Phone: [phone]<br />Plan: <b style={{ color: '#fff' }}>{r.plan}</b> · expected PKR {r.amount}<br />Transaction ID: [id] · submitted [date]</div>
              {r.status === 'Waiting' && <p><button className="btn main sm" style={{ marginRight: 8 }} onClick={() => { setStatus(i, 'Approved'); setModal({ type: 'approved', r }); }}>Approve and create account</button><button className="btn sm no" onClick={() => setModal({ type: 'reject', i })}>Reject</button></p>}
            </div>
          </div>
        </div>))}
      {modal?.type === 'approved' && (
        <Modal title="Payment approved" onClose={() => setModal(null)}>
          <p>Account is ready for <b style={{ color: '#C6F432' }}>[email]</b>. Plan: {modal.r.plan} · 30 days from today.</p>
          <p>Send this one-time link so the customer can set a password (valid for 48 hours):</p>
          <div className="glass" style={{ wordBreak: 'break-all' }}>https://[your-site]/set-password/[one-time-code]</div>
          <p className="note">If this email already had an account, the plan was renewed instead.</p>
        </Modal>)}
      {modal?.type === 'reject' && (
        <Modal title="Reject payment proof" onClose={() => setModal(null)}>
          <label style={{ display: 'block', fontSize: 13 }}>Reason (shown to the customer)<textarea rows={3} style={{ width: '100%', marginTop: 6 }} /></label>
          <p><button className="btn sm no" onClick={() => { setStatus(modal.i, 'Rejected'); setModal(null); }}>Confirm reject</button></p>
        </Modal>)}
      <PreviewNote />
    </Page>
  );
}
