'use client';
import { Page, Table, StatusRow, PreviewNote } from '../../../components/ui.js';
import { calls } from '../../../lib/sample.js';

export default function Calls() {
  return (
    <Page title="Book-a-call requests">
      <Table head={['DATE', 'NAME', 'COMPANY', 'BUSINESS TYPE', 'CONTACT', 'STATUS', 'ACTIONS']}>
        {calls.map((c, i) => <StatusRow key={i} cells={c.slice(0, 5)} status={c[5]} tone={c[5] === 'Contacted' ? 'on' : ''}
          actions={[{ label: c[5] === 'New' ? 'Mark contacted' : 'Mark booked', to: c[5] === 'New' ? 'Contacted' : 'Booked', tone: 'on' }]} />)}
      </Table>
      <PreviewNote />
    </Page>
  );
}
