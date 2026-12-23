// Renders EVERY page of the site on the server with a stand-in database and checks it shows what it should.
// Needs `npm install` first (esbuild, react-dom). Usage: node test/pages.mjs
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { readdirSync, statSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { signSession } from '../lib/crypto.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const pages = walk(join(root, 'app')).filter((f) => f.endsWith('/page.js')).map((f) => relative(root, f));
const routeOf = (f) => '/' + f.replace(/^app\//, '').replace(/page\.js$/, '').replace(/\([^)]*\)\//g, '').replace(/\/$/, '');

const stubs = {
  'next/headers': `export async function cookies(){ return { get: () => globalThis.__cookie ? { value: globalThis.__cookie } : undefined }; }`,
  'next/navigation': `export function redirect(u){ throw new Error('REDIRECT:' + u); } export function usePathname(){ return '/'; } export function useSearchParams(){ return new URLSearchParams(); }`,
  'next/link': `import React from 'react'; export default function Link({ href, children, ...p }){ return React.createElement('a', { href, ...p }, children); }`,
  pg: `class Pool { query(t, p){ return globalThis.__q(t, p); } } export default { Pool };`,
  gsap: `const t = new Proxy(function(){}, { get: () => () => t, apply: () => t }); export default { registerPlugin(){}, timeline(){ return t; }, context(f){ f(); return { revert(){} }; }, from(){}, to(){}, fromTo(){} };`,
  'gsap/ScrollTrigger': `export const ScrollTrigger = {};`,
};
const out = root + '.pages-bundle.mjs';
const entry = pages.map((f, i) => `import P${i} from './${f}';`).join('\n')
  + `\nimport PubLayout from './app/(public)/layout.js'; import AdminLayout from './app/admin/layout.js'; import ClientLayout from './app/app/layout.js';`
  + `\nimport React from 'react'; import { renderToString } from 'react-dom/server';`
  + `\nexport const pages = { ${pages.map((f, i) => `${JSON.stringify(f)}: P${i}`).join(', ')} };\nexport { PubLayout, AdminLayout, ClientLayout, React, renderToString };`;
await build({
  stdin: { contents: entry, resolveDir: root, loader: 'jsx' }, bundle: true, platform: 'node', format: 'esm', outfile: out, jsx: 'automatic', packages: 'external',
  loader: { '.js': 'jsx', '.css': 'empty' }, logLevel: 'error',
  plugins: [{ name: 'stubs', setup(b) {
    b.onResolve({ filter: /^(next\/(headers|navigation|link)|pg|gsap|gsap\/ScrollTrigger)$/ }, (a) => ({ path: a.path, namespace: 'stub' }));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: stubs[a.path], loader: 'js', resolveDir: root }));
  } }],
});
process.env.SESSION_SECRET = 'test-secret';
const { pages: mod, PubLayout, AdminLayout, ClientLayout, React, renderToString } = await import(pathToFileURL(out).href);
rmSync(out);

const users = { 5: { id: 5, email: 'client@example.com', role: 'client', is_active: true }, 1: { id: 1, email: 'admin@example.com', role: 'admin', is_active: true } };
const sub = { id: 9, ends_at: new Date(Date.now() + 18 * 864e5), plan_code: 'premium', plan_name: 'Premium', research_access: true, monthly_cap: 50000, daily_limit: 5000 };
globalThis.__q = async (t, p) => {
  if (/from users where id/.test(t)) return { rows: users[p[0]] ? [users[p[0]]] : [] };
  if (/from subscriptions s join plans/.test(t)) return { rows: [sub] };
  if (/from download_items/.test(t)) return { rows: [{ used_month: 100, used_today: 10 }] };
  if (/from research_categories/.test(t)) return { rows: [{ slug: 'new-authority', name: 'New Authority', criteria_text: 'Under 12 months', data_ready: true, n: 4 }] };
  return { rows: [] };
};
const as = (uid) => { globalThis.__cookie = uid ? signSession({ uid }, 'test-secret') : null; };
const errors = []; const origErr = console.error; console.error = (...a) => errors.push(a.join(' ').slice(0, 200));
const clean = (h) => h.replace(/<!-- -->/g, '');
// async pages are server components (call them); the others are client components (render them as components)
const draw = async (C, props) => renderToString(C.constructor.name === 'AsyncFunction' ? await C(props) : React.createElement(C, props));

// text each page must contain (any sign that the right page rendered with real content)
const EXPECT = {
  '/': ['Verified US carrier data', 'Basic filters', 'FAQ'], '/features': ['Simple filters', 'Lane targeting'], '/research': ['Research-based', 'New Authority'],
  '/pricing': ['Pick your', '15K', '30K', '45K', 'COMPARE', 'Side by'], '/demo': ['See the data', 'FILTERS', 'View only'], '/services': ['More than data', 'Scrapers'],
  '/how-it-works': ['first call', 'OUR DATA PROMISE'], '/book': ['Request a call'], '/contact': ['Get in', '[email address]'], '/pay': ['Pay, upload', 'Submit payment proof', 'Standard'],
  '/terms': ['Terms of service'], '/privacy': ['Privacy policy'], '/refund': ['Refund policy'], '/style-guide': ['style guide', '#C6F432'],
  '/login': ['Welcome', 'Log in'], '/app': ['Overview', 'Premium'], '/app/database': ['Carrier database', 'Lane targeting'], '/app/research': ['Research-based leads', 'New Authority'],
  '/app/saved': ['Saved leads'], '/app/downloads': ['Download center', 'Your limits'], '/app/subscription': ['Premium plan', 'Payment history'], '/app/upload': ['Upload leads'],
  '/app/suggest': ['Suggest a feature'], '/app/services': ['Services', 'Scrapers'], '/app/settings': ['Account settings'],
  '/admin': ['Admin overview'], '/admin/carriers': ['Carriers', 'Add carrier'], '/admin/import': ['Bulk import'], '/admin/quality': ['Data quality'], '/admin/demo': ['Demo leads'],
  '/admin/clients': ['Clients'], '/admin/plans': ['Plans and limits'], '/admin/payments': ['Payment proofs', 'Approve and create account'], '/admin/calls': ['Book-a-call'],
  '/admin/uploads': ['Lead uploads'], '/admin/suggestions': ['Client suggestions'], '/admin/services': ['Service requests'], '/admin/research': ['Research categories'], '/admin/filters': ['Filter settings'],
};
let n = 0;
for (const f of pages) {
  const route = routeOf(f) || '/';
  as(route.startsWith('/admin') ? 1 : route.startsWith('/app') ? 5 : null);
  const Page = mod[f];
  const props = f.includes('database') ? { searchParams: Promise.resolve({}) } : {};
  const html = clean(await draw(Page, props));
  assert.ok(html.length > 100, `${route} rendered almost nothing`);
  assert.ok(EXPECT[route], `no expectations written for ${route}`);
  for (const s of EXPECT[route]) assert.ok(html.includes(s), `${route} is missing "${s}"`);
  n++; console.log('ok -', route);
}
// layouts
as(null);
let h = clean(renderToString(PubLayout({ children: React.createElement('p', null, 'x') })));
assert.ok(h.includes('class="pub"') && h.includes('Book a call') && h.includes('Terms') && h.includes('id="intro"')); n++; console.log('ok - public layout (header, footer, intro)');
as(1); h = clean(renderToString(await AdminLayout({ children: React.createElement('p', null, 'x') })));
assert.ok(h.includes('Payment proofs') && h.includes('admin@example.com')); n++; console.log('ok - admin layout');
as(5); h = clean(renderToString(await ClientLayout({ children: React.createElement('p', null, 'x') })));
assert.ok(h.includes('Carrier database') && !h.includes('SOON')); n++; console.log('ok - client layout (nothing marked SOON)');
console.error = origErr;
const bad = errors.filter((e) => /Invalid DOM property|unique "key"|Unknown prop|did not expect|Warning/.test(e));
assert.equal(bad.length, 0, 'React warnings:\n' + bad.join('\n'));
console.log(`\n${n} page checks passed, ${pages.length} pages, no React warnings`);
