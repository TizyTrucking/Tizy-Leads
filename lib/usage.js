import { query } from './db.js';

// Numbers behind the Overview page and /api/usage.
export async function getUsage(sub) {
  const { rows } = await query(
    `select count(*)::int as used_month,
            count(*) filter (where created_at >= date_trunc('day', now()))::int as used_today
       from download_items where subscription_id = $1`, [sub.id]);
  const u = rows[0];
  return {
    plan: sub.plan_name,
    ends_at: sub.ends_at,
    days_left: Math.max(0, Math.ceil((new Date(sub.ends_at) - Date.now()) / 86400000)),
    monthly_cap: sub.monthly_cap, used_month: u.used_month, remaining_month: Math.max(0, sub.monthly_cap - u.used_month),
    daily_limit: sub.daily_limit, used_today: u.used_today, remaining_today: Math.max(0, sub.daily_limit - u.used_today),
  };
}

export async function recentSearches(userId, n = 5) {
  const { rows } = await query('select filters, result_count, created_at from search_log where user_id = $1 order by created_at desc limit $2', [userId, n]);
  return rows;
}
