import assert from 'node:assert/strict';
process.env.SESSION_SECRET = 'test-secret';
import { hashPassword } from '../lib/crypto.js';
const user = { id: 5, email: 'a@b.com', name: 'A', role: 'client', is_active: true, password_hash: hashPassword('pw-12345678') };
let sub = { id: 9, ends_at: new Date(Date.now() + 10 * 864e5), plan_code: 'basic', plan_name: 'Basic', research_access: false, monthly_cap: 10000, daily_limit: 1500 };
const calls = [];
globalThis.__q = async (t, p) => {
  calls.push(t);
  if (/from users where lower/.test(t)) return { rows: p[0].toLowerCase() === 'a@b.com' ? [user] : [] };
  if (/from users where id/.test(t)) return { rows: [user] };
  if (/from subscriptions s join plans/.test(t)) return { rows: sub ? [sub] : [] };
  if (/select id from carriers_public/.test(t)) return { rows: [{ id: 1 }, { id: 2 }, { id: 3 }] };
  if (/from download_items where subscription_id/.test(t)) return { rows: [{ already: 1, used_month: 100, used_today: 50 }] };
  if (/count\(\*\)::int as n from carriers_public/.test(t)) return { rows: [{ n: 3 }] };
  if (/from carriers_public where/.test(t)) return { rows: [{ id: 1, company_name: 'X' }] };
  if (/request_download/.test(t)) { if (globalThis.__limit) throw new Error('limit reached: 0 new carriers can be downloaded now'); return { rows: [] }; }
  return { rows: [] };
};
const { POST: login } = await import('../app/api/auth/login/route.js');
const { GET: me } = await import('../app/api/auth/me/route.js');
const { GET: search } = await import('../app/api/carriers/route.js');
const { POST: dl } = await import('../app/api/downloads/route.js');
const mk = (url, o = {}) => new Request('http://x' + url, o);
let n = 0; const t = async (name, fn) => { await fn(); n++; console.log('ok -', name); };

await t('login: wrong password is 401, right password sets a cookie', async () => {
  const bad = await login(mk('/', { method: 'POST', body: JSON.stringify({ email: 'a@b.com', password: 'nope' }) }));
  assert.equal(bad.status, 401);
  const none = await login(mk('/', { method: 'POST', body: JSON.stringify({ email: 'zz@b.com', password: 'nope' }) }));
  assert.equal(none.status, 401);
  const ok = await login(mk('/', { method: 'POST', body: JSON.stringify({ email: 'A@B.com', password: 'pw-12345678' }) }));
  assert.equal(ok.status, 200);
  const c = ok.headers.get('set-cookie'); assert.match(c, /HttpOnly/); globalThis.__cookie = c.split(';')[0];
});
await t('no cookie -> 401 on me, search and download', async () => {
  assert.equal((await me(mk('/'))).status, 401);
  assert.equal((await search(mk('/'))).status, 401);
  assert.equal((await dl(mk('/', { method: 'POST', body: '{}' }))).status, 401);
});
await t('logged in with active plan: search works', async () => {
  const r = await search(mk('/?filters={"states":["TX"]}', { headers: { cookie: globalThis.__cookie } }));
  assert.equal(r.status, 200); assert.equal((await r.json()).total, 3);
});
await t('expired subscription closes search and download', async () => {
  const saved = sub; sub = null;
  assert.equal((await search(mk('/', { headers: { cookie: globalThis.__cookie } }))).status, 403);
  assert.equal((await dl(mk('/', { method: 'POST', headers: { cookie: globalThis.__cookie }, body: '{"filters":{}}' }))).status, 403);
  sub = saved;
});
await t('research filter is blocked on Basic', async () => {
  const r = await search(mk('/?filters={"research":"new-authority"}', { headers: { cookie: globalThis.__cookie } }));
  assert.equal(r.status, 403);
});
await t('download dry run reports counts without recording anything', async () => {
  calls.length = 0;
  const r = await dl(mk('/', { method: 'POST', headers: { cookie: globalThis.__cookie }, body: JSON.stringify({ filters: {}, dryRun: true }) }));
  const j = await r.json();
  assert.equal(j.selected, 3); assert.equal(j.already_counted, 1); assert.equal(j.will_count, 2); assert.equal(j.allowed, true);
  assert.ok(!calls.some((c) => /request_download/.test(c)));
});
await t('real download returns CSV; limit error becomes 409', async () => {
  const ok = await dl(mk('/', { method: 'POST', headers: { cookie: globalThis.__cookie }, body: JSON.stringify({ filters: {} }) }));
  assert.equal(ok.status, 200); assert.match(ok.headers.get('content-type'), /text\/csv/);
  globalThis.__limit = true;
  const no = await dl(mk('/', { method: 'POST', headers: { cookie: globalThis.__cookie }, body: JSON.stringify({ filters: {} }) }));
  assert.equal(no.status, 409);
  const x = await dl(mk('/', { method: 'POST', headers: { cookie: globalThis.__cookie }, body: JSON.stringify({ filters: {}, format: 'xlsx' }) }));
  assert.equal(x.status, 400);
});
console.log(`\n${n} route tests passed`);
