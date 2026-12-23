// Tests for the parts that do not need a database. Run: node test/unit.mjs
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, signSession, readSession, newToken, hashToken, cookieValue } from '../lib/crypto.js';
import { buildWhere } from '../lib/filters.js';
import { toCsv } from '../lib/csv.js';
import { cleanFilters } from '../lib/clientFilters.js';
import { money, ageLabel, orDash } from '../lib/format.js';
import { describeFilters } from '../lib/describe.js';

let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok -', name); };

t('password hash verifies, wrong password fails', () => {
  const h = hashPassword('correct horse battery');
  assert.ok(verifyPassword('correct horse battery', h));
  assert.ok(!verifyPassword('wrong', h));
  assert.ok(!verifyPassword('x', null));
  assert.notEqual(h, hashPassword('correct horse battery'));
});
t('session signs, reads, and rejects tampering and expiry', () => {
  const tok = signSession({ uid: 7, role: 'client' }, 's3cret');
  assert.equal(readSession(tok, 's3cret').uid, 7);
  assert.equal(readSession(tok, 'other'), null);
  const [b, s] = tok.split('.');
  const forged = Buffer.from(JSON.stringify({ uid: 1, role: 'admin', exp: 9999999999 })).toString('base64url');
  assert.equal(readSession(`${forged}.${s}`, 's3cret'), null);
  assert.equal(readSession(signSession({ uid: 7 }, 's3cret', -10), 's3cret'), null);
  assert.equal(readSession('', 's3cret'), null);
});
t('tokens hash and cookies parse', () => {
  const k = newToken();
  assert.equal(hashToken(k), hashToken(k));
  assert.equal(cookieValue('a=1; tl_session=abc.def; b=2', 'tl_session'), 'abc.def');
  assert.equal(cookieValue('a=1', 'tl_session'), null);
});
t('filters: empty means no restriction', () => {
  const r = buildWhere({});
  assert.equal(r.where, 'true'); assert.deepEqual(r.params, []);
});
t('filters: placeholders match params, values never enter the SQL text', () => {
  const evil = "TX'; drop table carriers; --";
  const r = buildWhere({ states: ['tx', evil], city: "O'Fallon%", equipment: ['Reefer', 'Hacked'], mcAge: ['0-3', '24+'],
    minCoverage: 1000000, authority: 'Active', hasPhone: true, q: 'MC-123456' });
  const used = [...r.where.matchAll(/\$(\d+)/g)].map((m) => +m[1]);
  assert.equal(Math.max(...used), r.params.length);
  assert.equal(new Set(used).size, r.params.length);
  assert.ok(!r.where.includes('drop table'));
  assert.deepEqual(r.params[0], ['TX', 'TX']);               // states cut to 2 letters, uppercased
  assert.ok(r.params.some((p) => Array.isArray(p) && p.length === 1 && p[0] === 'Reefer')); // unknown equipment dropped
  assert.ok(r.params.includes('123456'));                     // MC- prefix stripped
  assert.ok(r.params.includes("O'Fallon\\%%"));                // % in the city is escaped, then the prefix % is added
});
t('filters: LIKE wildcards are escaped', () => {
  const r = buildWhere({ city: '50%_off' });
  assert.equal(r.params[0], '50\\%\\_off%');
});
t('filters: lane modes use only the sides they need', () => {
  const lane = (mode) => buildWhere({ lane: { mode, origin: { state: 'tx' }, destination: { state: 'ca', city: 'Fresno' } } });
  assert.equal(lane('origin').params.length, 1);
  assert.equal(lane('destination').params.length, 2);
  const e = lane('either');
  assert.equal(e.params.length, 3);
  assert.ok(e.where.includes(' or '));
  assert.equal(buildWhere({ lane: { mode: 'origin' } }).where, 'true'); // no states chosen -> no restriction
});
t('filters: name search vs number search', () => {
  assert.ok(buildWhere({ q: 'swift' }).where.includes('company_name ilike'));
  assert.ok(buildWhere({ q: 'dot 99' }).where.includes('regexp_replace'));
});
t('csv: quotes, formulas and arrays are handled', () => {
  const out = toCsv([{ company_name: 'A, "B" Co', mc_number: '=1+1', phone: null, equipment_types: ['Dry Van', 'Reefer'] }],
    [['company_name', 'Carrier'], ['mc_number', 'MC'], ['phone', 'Phone'], ['equipment_types', 'Equipment']]);
  assert.ok(out.includes('"A, ""B"" Co"'));
  assert.ok(out.includes("'=1+1"));
  assert.ok(out.includes('Dry Van; Reefer'));
  assert.ok(out.startsWith('\uFEFFCarrier,MC,Phone,Equipment\r\n'));
});
t('client filters: empty values are dropped, lane only when a state is chosen', () => {
  assert.deepEqual(cleanFilters({ q: '', states: [], equipment: ['Reefer'], mcAge: [], minCoverage: 0, authority: '', hasPhone: false, hasEmail: true,
    lane: { mode: 'either', origin: { state: '' }, destination: { state: '' } } }), { equipment: ['Reefer'], hasEmail: true });
  assert.deepEqual(cleanFilters({ lane: { mode: 'origin', origin: { state: 'TX' }, destination: { state: '' } } }).lane,
    { mode: 'origin', origin: { state: 'TX' }, destination: { state: '' } });
});
t('format helpers and filter descriptions', () => {
  assert.equal(money(1000000), '$1M'); assert.equal(money(550000), '$550K'); assert.equal(money(null), null);
  assert.equal(ageLabel(8), '8 mo'); assert.equal(ageLabel(30), '2 yr');
  assert.equal(orDash(''), 'Not available'); assert.equal(orDash([]), 'Not available'); assert.equal(orDash(['A', 'B']), 'A, B');
  assert.equal(describeFilters({ states: ['tx', 'ca'], equipment: ['Reefer'] }), 'TX, CA · Reefer');
  assert.equal(describeFilters({}), 'All carriers');
});
console.log(`\n${n} tests passed`);
