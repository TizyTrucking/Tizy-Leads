'use client';
import { useState } from 'react';
import { Page, Grid, Card, PreviewNote } from '../../../components/ui.js';
import { filterSettings } from '../../../lib/sample.js';

export default function FilterSettings() {
  const [lists, setLists] = useState(filterSettings);
  const [draft, setDraft] = useState({});
  const add = (k) => { const v = (draft[k] || '').trim(); if (v && !lists[k].includes(v)) setLists({ ...lists, [k]: [...lists[k], v] }); setDraft({ ...draft, [k]: '' }); };
  return (
    <Page title="Filter settings" note="The choices customers see in the filters.">
      <Grid cols={2}>
        {Object.entries(lists).map(([k, items]) => (
          <Card key={k} title={k}>
            <div className="chips">{items.map((x) => <span key={x}>{x} <button aria-label={`Remove ${x}`} onClick={() => setLists({ ...lists, [k]: items.filter((y) => y !== x) })} style={{ background: 'none', border: 0, color: '#ff8a8a', cursor: 'pointer' }}>×</button></span>)}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}><input value={draft[k] || ''} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} placeholder="Add a value" aria-label={`Add to ${k}`} /><button className="btn sm" onClick={() => add(k)}>Add</button></div>
          </Card>))}
      </Grid>
      <PreviewNote />
    </Page>
  );
}
