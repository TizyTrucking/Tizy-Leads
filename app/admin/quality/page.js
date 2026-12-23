'use client';
import { Page, Grid, Stat, H3, Table, StatusRow, PreviewNote } from '../../../components/ui.js';

export default function Quality() {
  return (
    <Page title="Data quality">
      <Grid cols={4}>
        <Stat label="Duplicates found" value="[n]" sub="by MC or DOT" /><Stat label="Missing contact" value="[n]" sub="no phone or email" />
        <Stat label="Due for re-check" value="[n]" sub="not verified lately" /><Stat label="Flagged" value="[n]" sub="authority or insurance changed" />
      </Grid>
      <H3>Re-verification queue</H3>
      <Table head={['CARRIER', 'MC', 'ISSUE', 'LAST VERIFIED', 'STATUS', 'ACTIONS']}>
        <StatusRow cells={['[Carrier name 4]', 'MC-000004', 'Check authority', '[date]']} status="Open" tone="no" actions={[{ label: 'Mark verified', to: 'Verified', tone: 'on' }]} />
        <StatusRow cells={['[Carrier name 2]', 'MC-000002', 'Duplicate', '[date]']} status="Open" actions={[{ label: 'Merge', to: 'Merged', tone: 'on' }]} />
      </Table>
      <PreviewNote />
    </Page>
  );
}
