'use client';
import { Page, Grid, Stat, H3, Table, Tr, Badge, PreviewForm, Field, PreviewNote } from '../../../components/ui.js';
import { uploadHistory } from '../../../lib/sample.js';

export default function Upload() {
  return (
    <Page title="Upload leads, earn credits" note="Only carriers we do not already have are accepted. Each lead is matched by MC or DOT number.">
      <Grid cols={4}>
        <Stat label="Credit balance" value="[points]" sub="points · value: [rate]" /><Stat label="Accepted" value="[n]" sub="new carriers added" />
        <Stat label="Already in database" value="[n]" sub="no credit" /><Stat label="Rejected" value="[n]" sub="no credit" />
      </Grid>
      <H3>Upload a file</H3>
      <PreviewForm kind="upload" button="Submit for review">
        <Field label="CSV or Excel file"><input name="file" type="file" accept=".csv,.xlsx" required /></Field>
      </PreviewForm>
      <H3>Upload history</H3>
      <Table head={['DATE', 'FILE', 'ROWS', 'ACCEPTED', 'CREDITS', 'STATUS']}>
        {uploadHistory.map((u, i) => <Tr key={i} cells={[u.date, u.file, u.rows, u.accepted, u.credits, <Badge key="b" tone={u.status === 'Reviewed' ? 'on' : ''}>{u.status}</Badge>]} />)}
      </Table>
      <PreviewNote>Points per lead and the value of a point are set by Tizy Leads and shown here once confirmed.</PreviewNote>
    </Page>
  );
}
