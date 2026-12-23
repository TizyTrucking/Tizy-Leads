import Link from 'next/link';
import { query } from '../../../lib/db.js';
import { requireClient } from '../../../lib/server-auth.js';
import { getUsage } from '../../../lib/usage.js';
import { Page, Grid, Card, H3, Table, Badge } from '../../../components/ui.js';

const n = (v) => Number(v).toLocaleString('en-US');
const day = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default async function Subscription() {
  const { user, sub } = await requireClient();
  const u = await getUsage(sub);
  const pay = await query(
    `select p.created_at, pl.name as plan, p.amount_pkr, p.status from payments p join plans pl on pl.id = p.plan_id
      where p.user_id = $1 order by p.created_at desc limit 10`, [user.id]);
  return (
    <Page title="Subscription">
      <Grid cols={2}>
        <Card title={`${sub.plan_name} plan`}>
          <div className="dim">Leads a month: {n(sub.monthly_cap)}<br />Downloads a day: {n(sub.daily_limit)}<br />Status: <Badge tone="on">Active</Badge><br />Renews: {day(sub.ends_at)} ({u.days_left} days left)</div>
          <p style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Link className="btn main sm" href={`/pay?plan=${sub.plan_code}`}>Renew</Link><Link className="btn sm" href="/pricing">Change plan</Link></p>
        </Card>
        <Card title="Paying and renewing">
          <div className="dim">Send the payment to our account and upload a screenshot on the Pay page. After we check it, your plan is renewed.</div>
          <p className="dim">If access expires, the whole dashboard pauses until you renew.</p>
        </Card>
      </Grid>
      <H3>Payment history</H3>
      {pay.rows.length ? (
        <Table head={['DATE', 'PLAN', 'AMOUNT (PKR)', 'STATUS']}>
          {pay.rows.map((r, i) => <tr key={i}><td>{day(r.created_at)}</td><td>{r.plan}</td><td>{n(r.amount_pkr)}</td><td><Badge tone={r.status === 'paid' ? 'on' : r.status === 'failed' ? 'no' : ''}>{r.status}</Badge></td></tr>)}
        </Table>
      ) : <div className="glass dim">No payments on record yet.</div>}
    </Page>
  );
}
