'use client';
import { Page, Grid, Card, PreviewForm, Field, PreviewNote } from '../../../components/ui.js';

export default function Import() {
  return (
    <Page title="Bulk import" note="Duplicates are found by MC number first, then DOT number.">
      <Grid cols={3}>
        <Card title="1. Upload"><div className="dim">Choose a CSV or Excel file.</div></Card>
        <Card title="2. Map columns"><table style={{ minWidth: 0 }}><tbody><tr><td>Company</td><td>→ Carrier name</td></tr><tr><td>MC#</td><td>→ MC number</td></tr><tr><td>Ph</td><td>→ Phone</td></tr></tbody></table></Card>
        <Card title="3. Review"><div className="dim">New: [n]<br />Duplicates: [n]<br />Missing fields: [n]<br />Errors: [n]</div></Card>
      </Grid>
      <div style={{ marginTop: 18 }}>
        <PreviewForm kind="import" button="Confirm import"><Field label="File"><input name="file" type="file" accept=".csv,.xlsx" required /></Field></PreviewForm>
      </div>
      <PreviewNote />
    </Page>
  );
}
