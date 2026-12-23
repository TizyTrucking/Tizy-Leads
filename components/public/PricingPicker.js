'use client';
import { useState } from 'react';
import Link from 'next/link';

const PLANS = [
  { code: 'basic', name: 'Basic', price: '15K', cta: 'Get Basic', lines: ['10K leads a month', 'Verified carrier records', 'Phone and email', '1,500 downloads a day'] },
  { code: 'standard', name: 'Standard', price: '30K', cta: 'Get Standard', lines: ['Everything in Basic', '25K leads a month', '3,000 downloads a day', 'Typical pick-up rate ~35%*'] },
  { code: 'premium', name: 'Premium', price: '45K', cta: 'Get Premium', lines: ['All features', '50K leads a month', '5,000 downloads a day', 'Typical pick-up rate ~60%*', 'Exact carriers you ask for', 'Research-based leads', 'Consultation and ad services'] },
];

export default function PricingPicker() {
  const [leads, setLeads] = useState(10000);
  const best = leads <= 10000 ? 'basic' : leads <= 25000 ? 'standard' : 'premium';
  return (
    <>
      <div className="slide">
        <div className="dim">Leads you need a month: <b style={{ color: '#C6F432' }}>{leads.toLocaleString('en-US')}</b></div>
        <input type="range" min={5000} max={50000} step={1000} value={leads} onChange={(e) => setLeads(Number(e.target.value))} aria-label="Leads per month" />
      </div>
      <div className="plans">
        {PLANS.map((p) => (
          <div key={p.code} className={`glass plan pop${best === p.code ? ' hot' : ''}`}>
            <div className="dim">{p.name}</div><div className="price">{p.price}</div>
            <div className="dim">{p.lines.map((l, i) => <span key={i}>{l}{i < p.lines.length - 1 && <br />}</span>)}</div>
            <Link className="btn" href={`/pay?plan=${p.code}`}>{p.cta}</Link>
          </div>
        ))}
      </div>
      <p className="note">*Based on our experience. Results depend on your calling approach and are not guaranteed.</p>
    </>
  );
}
