'use client';
import { useState } from 'react';
import { Page, Grid, Card, PreviewForm, Field, PreviewNote } from '../../../components/ui.js';
import { plans as seed } from '../../../lib/sample.js';

export default function Plans() {
  const [plans, setPlans] = useState(seed);
  const set = (code, k, v) => setPlans(plans.map((p) => (p.code === code ? { ...p, [k]: v } : p)));
  return (
    <Page title="Plans and limits" note="Prices, caps and limits are edited here and apply everywhere in the product.">
      <Grid cols={3}>
        {plans.map((p) => (
          <Card key={p.code} title={p.name}>
            <div className="fm" style={{ marginTop: 12 }}>
              <Field label="Price (PKR)"><input value={p.price} onChange={(e) => set(p.code, 'price', e.target.value)} /></Field>
              <Field label="Monthly cap (carriers)"><input value={p.monthly_cap} onChange={(e) => set(p.code, 'monthly_cap', e.target.value)} /></Field>
              <Field label="Daily limit"><input value={p.daily_limit} onChange={(e) => set(p.code, 'daily_limit', e.target.value)} /></Field>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" style={{ width: 'auto', margin: 0 }} checked={p.research} onChange={(e) => set(p.code, 'research', e.target.checked)} /> Research-based leads</label>
            </div>
          </Card>))}
      </Grid>
      <div style={{ marginTop: 16 }}><PreviewForm kind="plans" button="Save plans"><div className="dim">Changes apply to new and renewed subscriptions.</div></PreviewForm></div>
      <PreviewNote />
    </Page>
  );
}
