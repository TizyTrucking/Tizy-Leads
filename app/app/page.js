import { requireClient } from '../../lib/server-auth.js';
import { getUsage, recentSearches } from '../../lib/usage.js';
import { describeFilters } from '../../lib/describe.js';
import CountUp from '../../components/CountUp.js';

const pct = (a, b) => (b ? Math.min(100, Math.round((a / b) * 100)) : 0);
const fmt = (n) => Number(n).toLocaleString('en-US');
const date = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default async function Overview() {
  const { user, sub } = await requireClient();
  const u = await getUsage(sub);
  const recent = await recentSearches(user.id);

  return (
    <>
      <div className="top"><h1>Overview</h1></div>
      <p className="note">Searching, viewing details and copying phone numbers never use your download allowance.</p>

      <div className="g4">
        <div className="glass"><div className="dim">Plan</div><div className="big">{u.plan}</div><div className="dim"><span className="bd on">Active</span></div></div>
        <div className="glass"><div className="dim">Remaining days</div><div className="big"><CountUp value={u.days_left} /></div><div className="dim">Expires {date(u.ends_at)}</div></div>
        <div className="glass"><div className="dim">Download allowance</div><div className="big"><CountUp value={u.monthly_cap} /></div><div className="dim">carriers this month</div></div>
        <div className="glass"><div className="dim">Downloads used</div><div className="big"><CountUp value={u.used_month} /></div><div className="dim">{pct(u.used_month, u.monthly_cap)}% of allowance</div></div>
      </div>

      <h3>Usage</h3>
      <div className="g2">
        <div className="glass">
          <div className="ttl">Downloads remaining</div>
          <div className="big"><CountUp value={u.remaining_month} /></div>
          <div className="pb"><i style={{ width: `${pct(u.used_month, u.monthly_cap)}%` }} /></div>
          <div className="dim">Used {fmt(u.used_month)} of {fmt(u.monthly_cap)}</div>
        </div>
        <div className="glass">
          <div className="ttl">Today’s downloads</div>
          <div className="big">{fmt(u.used_today)} / {fmt(u.daily_limit)}</div>
          <div className="pb"><i style={{ width: `${pct(u.used_today, u.daily_limit)}%` }} /></div>
          <div className="dim">The daily limit resets every day. It never adds to your monthly allowance.</div>
        </div>
      </div>

      <h3>Recent searches</h3>
      <div className="glass">
        {recent.length
          ? <div className="chips" style={{ marginTop: 0 }}>{recent.map((r, i) => <span key={i}>{describeFilters(r.filters)}</span>)}</div>
          : <div className="dim">Your searches will appear here once you start using the carrier database.</div>}
      </div>
    </>
  );
}
