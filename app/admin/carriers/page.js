'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Page, Table, Tr, Badge, Modal, PreviewForm, Field, PreviewNote } from '../../../components/ui.js';
import { carriers as seed } from '../../../lib/sample.js';

export default function Carriers() {
  const [rows, setRows] = useState(seed);
  const [modal, setModal] = useState(null);
  return (
    <Page title="Carriers">
      <div className="bar" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <input placeholder="Search name, MC or DOT" style={{ flex: '1 1 220px' }} aria-label="Search carriers" />
        <button className="btn main" onClick={() => setModal({ type: 'add' })}>Add carrier</button>
        <Link className="btn" href="/admin/import">Bulk import</Link>
      </div>
      <Table head={['CARRIER', 'MC', 'STATE', 'EQUIPMENT', 'QUALITY', 'VERIFIED', 'ACTIONS']}>
        {rows.map((c) => <Tr key={c.id} cells={[c.name, `MC-${c.mc}`, c.state, c.equipment, <Badge key="q" tone={c.quality === 'Good' ? 'on' : 'no'}>{c.quality}</Badge>, c.verified,
          <span key="a"><button className="btn sm" style={{ marginRight: 6 }} onClick={() => setModal({ type: 'edit', c })}>Edit</button><button className="btn sm no" onClick={() => setModal({ type: 'del', c })}>Delete</button></span>]} />)}
      </Table>
      {modal?.type === 'del' && <Modal title="Delete carrier?" onClose={() => setModal(null)}>{modal.c.name} will be removed from the database.<p><button className="btn sm no" onClick={() => { setRows(rows.filter((r) => r.id !== modal.c.id)); setModal(null); }}>Delete</button></p></Modal>}
      {(modal?.type === 'add' || modal?.type === 'edit') && (
        <Modal title={modal.type === 'add' ? 'Add carrier' : `Edit ${modal.c.name}`} onClose={() => setModal(null)}>
          <PreviewForm kind="carrier" button="Save carrier">
            <Field label="Company name"><input name="company_name" defaultValue={modal.c?.name} required /></Field>
            <Field label="MC number"><input name="mc_number" defaultValue={modal.c?.mc} /></Field>
            <Field label="DOT number"><input name="dot_number" /></Field>
            <Field label="Phone"><input name="phone" /></Field><Field label="Email"><input name="email" type="email" /></Field>
            <Field label="State"><input name="state" maxLength={2} defaultValue={modal.c?.state} /></Field>
          </PreviewForm>
        </Modal>
      )}
      <PreviewNote />
    </Page>
  );
}
