import Link from 'next/link';
import { query } from '../../../lib/db.js';
import { requireClient } from '../../../lib/server-auth.js';
import { Page, Grid, Card, Badge } from '../../../components/ui.js';

export default async function Research() {
  const { sub } = await requireClient();
  if (!sub?.research_access) {
    return (
      <Page title="Research-based leads">
        <div className="glass center" style={{ padding: 50 }}>
          <div className="ttl">Research-based leads are part of Premium</div>
          <p className="dim" style={{ maxWidth: 460, margin: '8px auto 18px' }}>Segments built from our own research into carrier records, such as new authorities and insurance issues.</p>
          <Link className="btn main" href="/pricing">See plans</Link>
        </div>
      </Page>
    );
  }
  const { rows } = await query(
    `select rc.slug, rc.name, rc.criteria_text, rc.data_ready,
            (select count(*)::int from carrier_research cr where cr.category_id = rc.id) as n
       from research_categories rc where rc.is_visible order by rc.id`);
  return (
    <Page title="Research-based leads" note="These are indicators from the data we hold. They do not guarantee that a carrier needs dispatch services.">
      <Grid cols={3}>
        {rows.map((r) => (
          <Card key={r.slug} title={r.name}>
            <div className="dim">{r.criteria_text}</div>
            <p>{r.data_ready ? <Badge tone="on">{r.n.toLocaleString('en-US')} carriers</Badge> : <Badge>Data pending</Badge>}</p>
            {r.data_ready && <Link className="btn sm" href={`/app/database?research=${r.slug}`}>Browse carriers</Link>}
          </Card>
        ))}
        {!rows.length && <Card>No research categories have been added yet.</Card>}
      </Grid>
    </Page>
  );
}
