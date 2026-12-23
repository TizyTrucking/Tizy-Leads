'use client';
import { Page, Grid, Card, Table, Badge, PreviewForm, Field, PreviewNote } from '../../../components/ui.js';
import { suggestions } from '../../../lib/sample.js';

export default function Suggest() {
  return (
    <Page title="Suggest a feature">
      <Grid cols={2}>
        <PreviewForm kind="suggestion" button="Send suggestion">
          <Field label="Type"><select name="kind"><option>New filter</option><option>New feature</option><option>Data request</option><option>Other</option></select></Field>
          <Field label="Your suggestion"><textarea name="body" rows={5} required /></Field>
        </PreviewForm>
        <Card title="Your suggestions"><table style={{ minWidth: 0 }}><tbody>{suggestions.map((s, i) => <tr key={i}><td>{s.text}</td><td><Badge tone={s.status === 'Planned' ? 'on' : ''}>{s.status}</Badge></td></tr>)}</tbody></table></Card>
      </Grid>
      <PreviewNote />
    </Page>
  );
}
