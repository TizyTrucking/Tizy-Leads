'use client';
import { Page, Grid, Stat, H3, Table, StatusRow, PreviewNote } from '../../../components/ui.js';
import { adminUploads } from '../../../lib/sample.js';

export default function Uploads() {
  return (
    <Page title="Lead uploads" note="Only leads we do not already hold earn credits. Source and quality are checked before accepting.">
      <Grid cols={4}><Stat label="Credit rate" value="[points per leads]" sub="set by you" /><Stat label="Point value" value="[PKR]" sub="per point" /></Grid>
      <H3>Review</H3>
      <Table head={['DATE', 'CLIENT', 'FILE', 'ROWS', 'NEW', 'DUPLICATES', 'STATUS', 'ACTIONS']}>
        {adminUploads.map((u, i) => <StatusRow key={i} cells={u} status="In review" actions={[{ label: 'Accept new', to: 'Accepted', tone: 'on' }, { label: 'Reject', to: 'Rejected', tone: 'no' }]} />)}
      </Table>
      <PreviewNote />
    </Page>
  );
}
