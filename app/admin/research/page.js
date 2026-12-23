'use client';
import { useState } from 'react';
import { Page, Table, Tr, Badge, Modal, PreviewForm, Field, PreviewNote } from '../../../components/ui.js';
import { researchCategories } from '../../../lib/sample.js';

export default function ResearchAdmin() {
  const [modal, setModal] = useState(null);
  return (
    <Page title="Research categories" note="A category goes live when its data exists. Criteria are yours to define.">
      <div style={{ marginBottom: 16 }}><button className="btn main" onClick={() => setModal({})}>New category</button></div>
      <Table head={['CATEGORY', 'CRITERIA', 'DATA', 'CARRIERS', 'VISIBLE TO', 'ACTIONS']}>
        {researchCategories.map(([name, crit, st]) => <Tr key={name} cells={[name, crit, <Badge key="d" tone={st === 'live' ? 'on' : ''}>{st === 'live' ? 'Live' : 'Pending'}</Badge>, '[n]', 'Premium', <button key="e" className="btn sm" onClick={() => setModal({ name, crit })}>Edit</button>]} />)}
      </Table>
      {modal && (
        <Modal title={modal.name ? `Edit ${modal.name}` : 'New category'} onClose={() => setModal(null)}>
          <PreviewForm kind="research" button="Save category">
            <Field label="Name"><input name="name" defaultValue={modal.name} required /></Field>
            <Field label="Criteria"><textarea name="criteria" rows={3} defaultValue={modal.crit} /></Field>
          </PreviewForm>
        </Modal>)}
      <PreviewNote />
    </Page>
  );
}
