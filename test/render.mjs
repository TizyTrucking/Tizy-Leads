// Renders the real pages (login, Overview, layout guards) on the server with a stand-in database. No browser, no database.
// Needs `npm install` first (esbuild, react-dom). Usage: node test/render.mjs
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { signSession } from '../lib/crypto.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const stubs = {
  'next/headers': `export async function cookies(){ return { get: () => globalThis.__cookie ? { value: globalThis.__cookie } : undefined }; }`,
  'next/navigation': `export function redirect(u){ throw new Error('REDIRECT:' + u); } export function usePathname(){ return '/app'; }`,
  'next/link': `import React from 'react'; export default function Link({ href, children, ...p }){ return React.createElement('a', { href, ...p }, children); }`,
  pg: `class Pool { query(t, p){ return globalThis.__q(t, p); } } export default { Pool };`,
};
const out = root + 'test/.render-bundle.mjs';
await build({
  stdin: {
    resolveDir: root, loader: 'jsx',
    contents: `import React from 'react'; import { renderToString } from 'react-dom/server';
      import Login from './app/login/page.js'; import Overview from './app/app/page.js';
      import ClientLayout from './app/app/layout.js'; import AdminLayout from './app/admin/layout.js'; import Database from './app/app/database/page.js';
      export { React, renderToString, Login, Overview, ClientLayout, AdminLayout, Database };`,
  },
  bundle: true, platform: 'node', format: 'esm', outfile: out, jsx: 'automatic', packages: 'external', logLevel: 'error',
  loader: { '.js': 'jsx' },
  plugins: [{ name: 'stubs', setup(b) {
    b.onResolve({ filter: /^(next\/(headers|navigation|link)|pg)$/ }, (a) => ({ path: a.path, namespace: 'stub' }));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: stubs[a.path], loader: 'js', resolveDir: root }));
  } }],
});
process.env.SESSION_SECRET = 'test-secret';
const { React, renderToString, Login, Overview, ClientLayout, AdminLayout, Database } = await import(pathToFileURL(out).href);
rmSync(out);

const users = { 5: { id: 5, email: 'client@example.com', name: 'C', role: 'client', is_active: true }, 1: { id: 1, email: 'admin@example.com', name: 'A', role: 'admin', is_active: true } };
let sub = { id: 9, ends_at: new Date(Date.now() + 18 * 864e5 + 3600e3), plan_name: 'Standard', research_access: false, monthly_cap: 25000, daily_limit: 3000 };
let searches = [{ filters: { states: ['tx', 'ca'], equipment: ['Reefer'] }, result_count: 40 }, { filters: {}, result_count: 9 }];
globalThis.__q = async (t, p) => {
  if (/from users where id/.test(t)) return { rows: users[p[0]] ? [users[p[0]]] : [] };
  if (/from subscriptions s join plans/.test(t)) return { rows: sub ? [sub] : [] };
  if (/from download_items/.test(t)) return { rows: [{ used_month: 11200, used_today: 1200 }] };
  if (/from search_log/.test(t)) return { rows: searches };
  return { rows: [] };
};
const as = (uid) => { globalThis.__cookie = uid ? signSession({ uid }, 'test-secret') : null; };
const html = async (el) => renderToString(await el).replace(/<!-- -->/g, ''); // React marks text joins with comments
const redirectOf = async (fn) => { try { await fn(); return null; } catch (e) { return e.message; } };
let n = 0; const t = async (name, fn) => { await fn(); n++; console.log('ok -', name); };

await t('login page has the form and no error', async () => {
  const h = renderToString(React.createElement(Login));
  assert.ok(h.includes('name="email"') && h.includes('name="password"') && h.includes('Log in') && h.includes('Welcome'));
  assert.ok(!h.includes('role="alert"'));
});
await t('guards: visitors go to /login, admins to /admin, clients away from admin', async () => {
  as(null); assert.equal(await redirectOf(() => Overview()), 'REDIRECT:/login');
  as(1); assert.equal(await redirectOf(() => Overview()), 'REDIRECT:/admin');
  const child = React.createElement('p', null, 'x');
  as(5); assert.equal(await redirectOf(() => AdminLayout({ children: child })), 'REDIRECT:/app');
  as(null); assert.equal(await redirectOf(() => AdminLayout({ children: child })), 'REDIRECT:/login');
  as(1); assert.ok((await html(AdminLayout({ children: child }))).includes('admin@example.com'));
});
await t('Overview shows the real numbers', async () => {
  as(5); const h = await html(Overview());
  for (const s of ['Standard', '25,000', '11,200', '13,800', '1,200 / 3,000', '45% of allowance', 'TX, CA · Reefer', 'All carriers', 'Expires']) assert.ok(h.includes(s), 'missing ' + s);
  assert.ok(/>19</.test(h) || />18</.test(h), 'days left');
});
await t('Overview with no searches shows the empty message', async () => {
  searches = []; as(5);
  assert.ok((await html(Overview())).includes('Your searches will appear here'));
});
await t('layout: active plan shows the shell, ended plan closes everything', async () => {
  as(5); const ok = await html(ClientLayout({ children: React.createElement('p', null, 'inner') }));
  assert.ok(ok.includes('Carrier database') && ok.includes('client@example.com') && ok.includes('inner') && ok.includes('Saved leads') && !ok.includes('SOON'));
  sub = null;
  const ended = await html(ClientLayout({ children: React.createElement('p', null, 'inner') }));
  assert.ok(ended.includes('has') && ended.includes('ended') && !ended.includes('inner') && !ended.includes('Carrier database'));
});
await t('Carrier database page: guarded, and shows every approved filter', async () => {
  as(null); assert.equal(await redirectOf(() => Database()), 'REDIRECT:/login');
  sub = { id: 9, ends_at: new Date(Date.now() + 864e5), plan_name: 'Standard', monthly_cap: 25000, daily_limit: 3000 }; as(5);
  const h = await html(Database());
  for (const s of ['Carrier database', 'MC or DOT number', 'State', 'Equipment', 'MC age', 'Insurance coverage', 'Authority status', 'Contact available', 'Lane targeting', 'Download filtered (CSV)', 'Clear all']) assert.ok(h.includes(s), 'missing ' + s);
});
console.log(`\n${n} render tests passed`);
