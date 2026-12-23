'use client';
import { useState } from 'react';
import { Page, Table, StatusRow, Modal, PreviewNote } from '../../../components/ui.js';
import { clients } from '../../../lib/sample.js';

export default function Clients() {
  const [view, setView] = useState(null);
  return (
    <Page title="Clients" note="New accounts are created when you approve a payment proof.">
      <Table head={['CLIENT', 'EMAIL', 'PLAN', 'EXPIRES', 'DOWNLOADS', 'STATUS', 'ACTIONS']}>
        {clients.map(([name, email, plan, st]) => (
          <StatusRow key={name} cells={[name, email, plan, '[date]', '[n]']} status={st} tone={st === 'Active' ? 'on' : 'no'}
            actions={st === 'Active' ? [{ label: 'Disable', to: 'Disabled', tone: 'no', toTone: 'no' }] : [{ label: 'Extend', to: 'Active', tone: 'on' }]} />))}
      </Table>
      <p style={{ marginTop: 12 }}>{clients.map(([name]) => <button key={name} className="btn sm" style={{ marginRight: 6 }} onClick={() => setView(name)}>View {name}</button>)}</p>
      {view && <Modal title={view} onClose={() => setView(null)}>Plan, dates, download history, usage and notes for this client open here in the live product.</Modal>}
      <PreviewNote />
    </Page>
  );
}
