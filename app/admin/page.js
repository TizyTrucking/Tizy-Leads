'use client';
import Link from 'next/link';
import { Page, Grid, Stat, Card, H3, Bars, Chips, PreviewNote } from '../../components/ui.js';

export default function AdminOverview() {
  return (
    <Page title="Admin overview">
      <Grid cols={4}>
        <Stat label="Total carriers" value="[n]" sub="in database" /><Stat label="Registered clients" value="[n]" sub="all time" />
        <Stat label="Active subscriptions" value="[n]" sub="right now" /><Stat label="Expired" value="[n]" sub="need renewal" />
      </Grid>
      <H3>Usage</H3>
      <Grid cols={2}>
        <Card title="Downloads this week"><Bars values={[40, 65, 50, 85, 70, 90, 60]} /></Card>
        <Card title="Most used filters"><Chips items={['State', 'Equipment', 'MC age', 'Insurance', 'Lane targeting']} /><div className="dim" style={{ marginTop: 10 }}>Ranked from real usage once live.</div></Card>
      </Grid>
      <H3>Needs attention</H3>
      <Grid cols={4}>
        {[['Payment proofs', '/admin/payments'], ['Book-a-call requests', '/admin/calls'], ['Lead uploads to review', '/admin/uploads'], ['Records due for re-verification', '/admin/quality']].map(([t, href]) => (
          <Card key={t} title={t}><div className="dim">[n] waiting</div><p><Link className="btn sm" href={href}>Open</Link></p></Card>))}
      </Grid>
      <PreviewNote />
    </Page>
  );
}
