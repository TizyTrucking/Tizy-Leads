import { query } from './db.js';
import { cookieValue, readSession, signSession } from './crypto.js';

export const COOKIE = 'tl_session';
const WEEK = 60 * 60 * 24 * 7;
export const sessionCookie = (token) => `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${WEEK}`;
export const clearedCookie = `${COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
export const makeSession = (user) => signSession({ uid: user.id, role: user.role }, process.env.SESSION_SECRET, WEEK);

// Returns the logged-in user (re-checked against the database) or null.
export async function userFromCookieValue(value) {
  const s = readSession(value, process.env.SESSION_SECRET);
  if (!s) return null;
  const { rows } = await query('select id, email, name, role, is_active from users where id = $1', [s.uid]);
  return rows[0] && rows[0].is_active ? rows[0] : null;
}
export const getUser = (req) => userFromCookieValue(cookieValue(req.headers.get('cookie'), COOKIE));

// The customer's current subscription, enforced on the server on every request.
// Expired or disabled subscriptions return null, so the whole dashboard is closed.
export async function getActiveSubscription(userId) {
  const { rows } = await query(
    `select s.id, s.ends_at, p.code as plan_code, p.name as plan_name, p.research_access,
            coalesce(s.monthly_cap_override, p.monthly_cap) as monthly_cap,
            coalesce(s.daily_limit_override, p.daily_limit) as daily_limit
       from subscriptions s join plans p on p.id = s.plan_id
      where s.user_id = $1 and s.status = 'active' and now() >= s.starts_at and now() < s.ends_at
      order by s.ends_at desc limit 1`, [userId]);
  return rows[0] || null;
}

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', ...headers } });
