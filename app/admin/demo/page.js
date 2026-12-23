'use client';
import { useState } from 'react';
import { Page, Grid, Stat, H3, Table, Tr, Modal, PreviewNote } from '../../../components/ui.js';
import { carriers as seed } from '../../../lib/sample.js';

export default function DemoLeads() {
  const [rows, setRows] = useState(seed);
  const [open, setOpen] = useState(false);
  return (
    <Page title="Demo leads" note="These carriers are shown on the public demo. View only, no downloads.">
      <Grid cols={4}><Stat label="Demo slots" value="300" sub="sample leads shown publicly" /><Stat label="Selected" value={String(rows.length)} sub="of 300" /></Grid>
      <H3>Choose demo carriers</H3>
      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}><button className="btn main" onClick={() => setOpen(true)}>Add carriers to demo</button><button className="btn" onClick={() => setRows([])}>Clear selection</button></div>
      <Table head={['CARRIER', 'MC', 'STATE', 'EQUIPMENT', 'ACTIONS']}>
        {rows.map((c) => <Tr key={c.id} cells={[c.name, `MC-${c.mc}`, c.state, c.equipment, <button key="r" className="btn sm no" onClick={() => setRows(rows.filter((r) => r.id !== c.id))}>Remove</button>]} />)}
      </Table>
      {open && <Modal title="Add carriers to demo" onClose={() => setOpen(false)}>In the live product you search the carrier database here and tick the carriers to show in the demo.</Modal>}
      <PreviewNote />
    </Page>
  );
}
