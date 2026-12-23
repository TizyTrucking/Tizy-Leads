import Link from 'next/link';
import { query } from '../../../lib/db.js';
import { requireClient } from '../../../lib/server-auth.js';
import { getUsage } from '../../../lib/usage.js';
import { describeFilters } from '../../../lib/describe.js';
import { Page, Grid, Card, H3, Table } from '../../../components/ui.js';

const n = (v) => Number(v).toLocaleString('en-US');

export default async function Downloads() {
  const { user, sub } = await requireClient();
  const u = await getUsage(sub);
  const { rows } = await query('select created_at, format, filters, records_selected, records_counted from download_batches where user_id = $1 order by created_at desc limit 20', [user.id]);
  return (
    <Page title="Download center" note="Downloads are made from the Carrier database, using your filters.">
      <Grid cols={2}>
        <Card title="Your limits"><div className="dim">Monthly allowance: {n(u.monthly_cap)} (left: {n(u.remaining_month)})<br />Daily limit: {n(u.daily_limit)} (left today: {n(u.remaining_today)})<br />The same carrier downloaded again this month counts once.</div></Card>
        <Card title="Download now"><div className="dim">Set your filters in the Carrier database, then press “Download filtered”.</div><p><Link className="btn main sm" href="/app/database">Open Carrier database</Link></p></Card>
      </Grid>
      <H3>Download history</H3>
      {rows.length ? (
        <Table head={['DATE', 'FORMAT', 'FILTERS', 'RECORDS', 'COUNTED']}>
          {rows.map((r, i) => <tr key={i}><td>{new Date(r.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</td><td>{r.format.toUpperCase()}</td><td>{describeFilters(r.filters)}</td><td>{n(r.records_selected)}</td><td>{n(r.records_counted)}</td></tr>)}
        </Table>
      ) : <div className="glass dim">You have not downloaded anything yet.</div>}
    </Page>
  );
}
