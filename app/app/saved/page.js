'use client';
import { useState } from 'react';
import { Page, Table, Tr, Grid, Card, H3, PreviewNote } from '../../../components/ui.js';
import { savedLeads, savedSearches } from '../../../lib/sample.js';

export default function Saved() {
  const [leads, setLeads] = useState(savedLeads);
  const [searches, setSearches] = useState(savedSearches);
  return (
    <Page title="Saved leads">
      {leads.length ? (
        <Table head={['CARRIER', 'MC', 'STATE', 'PHONE', 'ACTIONS']}>
          {leads.map((c) => <Tr key={c.id} cells={[c.name, `MC-${c.mc}`, c.state, c.phone, <button key="r" className="btn sm" onClick={() => setLeads(leads.filter((x) => x.id !== c.id))}>Remove</button>]} />)}
        </Table>
      ) : <div className="glass dim">No saved leads yet. Use “Save” on a carrier to keep it here.</div>}
      <H3>Saved searches</H3>
      <Grid cols={3}>{searches.map((s) => <Card key={s} title={s}><button className="btn sm" onClick={() => setSearches(searches.filter((x) => x !== s))}>Remove</button></Card>)}</Grid>
      <PreviewNote />
    </Page>
  );
}
