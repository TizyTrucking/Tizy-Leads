'use client';
import { useEffect, useRef, useState } from 'react';
import { cleanFilters } from '../lib/clientFilters.js';
import { US_STATES, EQUIPMENT, MC_AGE_OPTIONS, COVERAGE_OPTIONS } from '../lib/options.js';
import { money, ageLabel, dateLabel, orDash } from '../lib/format.js';

const SIZE = 24;
const EMPTY = { research: '', q: '', states: [], equipment: [], mcAge: '', minCoverage: 0, authority: '', hasPhone: false, hasEmail: false, hasWebsite: false,
  lane: { mode: 'either', origin: { state: '' }, destination: { state: '' } } };
const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const JSON_HEADERS = { 'content-type': 'application/json' };

export default function CarrierSearch({ mode = 'client', initialResearch = '' }) {
  const demo = mode === 'demo'; // public demo: view only, no downloads, data comes from /api/demo
  const [f, setF] = useState({ ...EMPTY, research: initialResearch });
  const [page, setPage] = useState(1);
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(null);
  const closeRef = useRef(null);

  const filters = cleanFilters({ ...f, mcAge: f.mcAge ? [f.mcAge] : [] });
  const key = JSON.stringify(filters);
  const change = (patch) => { setF((old) => ({ ...old, ...patch })); setPage(1); };

  useEffect(() => {
    const ctl = new AbortController();
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const url = demo ? `/api/demo?filters=${encodeURIComponent(key)}` : `/api/carriers?filters=${encodeURIComponent(key)}&page=${page}&size=${SIZE}`;
        const r = await fetch(url, { signal: ctl.signal });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Search failed.');
        setRes(d); setError('');
      } catch (e) { if (e.name !== 'AbortError') setError(e.message); }
      finally { if (!ctl.signal.aborted) setLoading(false); }
    }, 300);
    return () => { clearTimeout(timer); ctl.abort(); };
  }, [key, page]);

  useEffect(() => {
    if (!modal) return;
    closeRef.current?.focus();
    const esc = (e) => e.key === 'Escape' && setModal(null);
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [modal]);

  async function openDetails(c) {
    if (demo) { setModal({ type: 'detail', name: c.company_name, data: c }); return; }
    setModal({ type: 'detail', name: c.company_name, data: null });
    try {
      const r = await fetch(`/api/carriers/${c.id}`);
      const d = await r.json();
      setModal({ type: 'detail', name: c.company_name, data: r.ok ? d : null, error: r.ok ? '' : d.error });
    } catch { setModal({ type: 'detail', name: c.company_name, data: null, error: 'Could not load the details.' }); }
  }

  async function prepareDownload() {
    setBusy(true);
    try {
      const r = await fetch('/api/downloads', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ filters, format: 'csv', dryRun: true }) });
      const d = await r.json();
      setModal(r.ok ? { type: 'download', info: d } : { type: 'msg', title: 'Download', text: d.error || 'Could not prepare the download.' });
    } catch { setModal({ type: 'msg', title: 'Download', text: 'Could not reach the server.' }); }
    finally { setBusy(false); }
  }

  async function confirmDownload(info) {
    setBusy(true);
    try {
      const r = await fetch('/api/downloads', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ filters, format: 'csv', dryRun: false }) });
      if (!r.ok) { const d = await r.json().catch(() => ({})); setModal({ type: 'msg', title: 'Download not allowed', text: d.error || 'Could not download.' }); return; }
      const url = URL.createObjectURL(await r.blob());
      const a = document.createElement('a'); a.href = url; a.download = 'tizy-leads.csv'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setModal({ type: 'msg', title: 'Download started', text: `${info.will_count.toLocaleString('en-US')} carriers were counted against your allowance.` });
    } catch { setModal({ type: 'msg', title: 'Download', text: 'Could not reach the server.' }); }
    finally { setBusy(false); }
  }

  async function copy(c) {
    try { await navigator.clipboard.writeText(c.phone); } catch {}
    setCopied(c.id); setTimeout(() => setCopied(null), 1500);
  }

  const lane = f.lane;
  const setLane = (patch) => change({ lane: { ...lane, ...patch } });
  const pages = res ? Math.max(1, Math.ceil(res.total / SIZE)) : 1;
  const shown = res ? (demo ? res.carriers.slice((page - 1) * SIZE, page * SIZE) : res.carriers) : [];

  return (
    <div className="dl">
      <aside className="glass fl">
        <div className="between"><div className="lab">FILTERS</div><button className="btn sm" type="button" onClick={() => { setF({ ...EMPTY }); setPage(1); }}>Clear all</button></div>
        <label className="fld">MC or DOT number, or name<input value={f.q} onChange={(e) => change({ q: e.target.value })} placeholder="e.g. 000123" /></label>
        <fieldset className="fg"><legend>State</legend><div className="checks">
          {US_STATES.map((s) => <label key={s}><input type="checkbox" checked={f.states.includes(s)} onChange={() => change({ states: toggle(f.states, s) })} /> {s}</label>)}
        </div></fieldset>
        <fieldset className="fg"><legend>Equipment</legend>
          {EQUIPMENT.map((e) => <label key={e}><input type="checkbox" checked={f.equipment.includes(e)} onChange={() => change({ equipment: toggle(f.equipment, e) })} /> {e}</label>)}
        </fieldset>
        <label className="fld">MC age<select value={f.mcAge} onChange={(e) => change({ mcAge: e.target.value })}><option value="">Any</option>{MC_AGE_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label className="fld">Insurance coverage<select value={f.minCoverage} onChange={(e) => change({ minCoverage: Number(e.target.value) })}><option value={0}>Any</option>{COVERAGE_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label className="fld">Authority status<select value={f.authority} onChange={(e) => change({ authority: e.target.value })}><option value="">Any</option><option>Active</option><option>Inactive</option></select></label>
        <fieldset className="fg"><legend>Contact available</legend>
          <label><input type="checkbox" checked={f.hasPhone} onChange={(e) => change({ hasPhone: e.target.checked })} /> Phone</label>
          <label><input type="checkbox" checked={f.hasEmail} onChange={(e) => change({ hasEmail: e.target.checked })} /> Email</label>
          <label><input type="checkbox" checked={f.hasWebsite} onChange={(e) => change({ hasWebsite: e.target.checked })} /> Website</label>
        </fieldset>
        <fieldset className="fg"><legend>Lane targeting</legend>
          <div className="dim" style={{ marginBottom: 8 }}>Carriers based at the origin or destination. This uses their registered address, not their actual routes.</div>
          <label className="fld">Origin state<select value={lane.origin.state} onChange={(e) => setLane({ origin: { state: e.target.value } })}><option value="">Any</option>{US_STATES.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label className="fld">Destination state<select value={lane.destination.state} onChange={(e) => setLane({ destination: { state: e.target.value } })}><option value="">Any</option>{US_STATES.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label className="fld">Show carriers based at<select value={lane.mode} onChange={(e) => setLane({ mode: e.target.value })}><option value="either">Either end</option><option value="origin">Origin</option><option value="destination">Destination</option></select></label>
        </fieldset>
      </aside>

      <div>
        <div className="between" style={{ marginBottom: 14 }}>
          <p className="dim" style={{ margin: 0 }} aria-live="polite">{loading ? 'Searching…' : res ? `${res.total.toLocaleString('en-US')} carriers` : ''}</p>
          {demo ? <span className="dim">View only. Downloads are part of a plan.</span>
            : <button className="btn main" type="button" onClick={prepareDownload} disabled={busy || !res || !res.total}>Download filtered (CSV)</button>}
        </div>
        {f.research && <div className="chips" style={{ marginTop: 0, marginBottom: 14 }}><span>Research segment: {f.research}</span><button className="btn sm" type="button" onClick={() => change({ research: '' })}>Remove</button></div>}
        {error && <p className="err" role="alert">{error}</p>}
        {res && !res.carriers.length && !loading && <div className="glass dim">No carriers match these filters. Try clearing some.</div>}
        <div className="cc">
          {shown.map((c) => (
            <div className="glass cd" key={c.id}>
              <div className="ttl" style={{ margin: '2px 0' }}>{c.company_name}</div>
              <div className="dim">MC {orDash(c.mc_number)} · DOT {orDash(c.dot_number)}</div>
              <div className="dim">{[c.city, c.state].filter(Boolean).join(', ') || 'Location not available'} · {orDash(c.equipment_types)}</div>
              <div>
                {c.authority_status && <span className={`bd ${c.authority_status === 'Active' ? 'on' : ''}`}>{c.authority_status}</span>}
                {c.mc_age_months != null && <span className="bd">MC age {ageLabel(c.mc_age_months)}</span>}
                {c.insurance_coverage_usd != null && <span className="bd">Insurance {money(c.insurance_coverage_usd)}</span>}
              </div>
              <div className="dim">Phone: {orDash(c.phone)}<br />Email: {orDash(c.email)}</div>
              <div className="row">
                <button className="btn sm" type="button" onClick={() => openDetails(c)}>View details</button>
                {c.phone && <button className="btn sm" type="button" onClick={() => copy(c)}>{copied === c.id ? 'Copied' : 'Copy phone'}</button>}
              </div>
            </div>
          ))}
        </div>
        {res && pages > 1 && (
          <div className="between" style={{ marginTop: 18 }}>
            <button className="btn sm" type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span className="dim">Page {page} of {pages}</span>
            <button className="btn sm" type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        )}
      </div>

      {modal && (
        <div className="overlay" onClick={(e) => e.target === e.currentTarget && setModal(null)}>
          <div className="glass mbox" role="dialog" aria-modal="true" aria-label="Carrier database dialog">
            <div className="between"><div className="ttl" style={{ margin: 0 }}>{modal.type === 'detail' ? modal.name : modal.type === 'download' ? 'Confirm download' : modal.title}</div>
              <button className="btn sm" type="button" ref={closeRef} onClick={() => setModal(null)}>Close</button></div>
            {modal.type === 'detail' && <Details modal={modal} />}
            {modal.type === 'download' && (
              <div className="dim" style={{ marginTop: 14 }}>
                Records selected: {modal.info.selected.toLocaleString('en-US')}<br />
                Already downloaded this month: {modal.info.already_counted.toLocaleString('en-US')}<br />
                Will use your allowance: <b className="lime">{modal.info.will_count.toLocaleString('en-US')}</b><br />
                Left this month: {modal.info.remaining_month.toLocaleString('en-US')} · Left today: {modal.info.remaining_today.toLocaleString('en-US')}
                <p className="note">The same carrier downloaded again this month counts once.</p>
                {modal.info.allowed
                  ? <button className="btn main" type="button" disabled={busy} onClick={() => confirmDownload(modal.info)}>{busy ? 'Preparing…' : 'Download CSV'}</button>
                  : <p className="err" role="alert">This is more than you can download right now. Narrow your filters or try again tomorrow.</p>}
              </div>
            )}
            {modal.type === 'msg' && <p className="dim" style={{ marginTop: 14 }}>{modal.text}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

function Details({ modal }) {
  const d = modal.data;
  if (modal.error) return <p className="err" role="alert">{modal.error}</p>;
  if (!d) return <p className="dim">Loading…</p>;
  const G = (title, rows) => (
    <>
      <div className="lab" style={{ marginTop: 16 }}>{title}</div>
      <div className="mg">{rows.map(([k, v]) => <div key={k}><b>{k}</b>{orDash(v)}</div>)}</div>
    </>
  );
  return (
    <>
      {G('COMPANY', [['MC', d.mc_number], ['DOT', d.dot_number], ['Phone', d.phone], ['Email', d.email], ['Website', d.website]])}
      {G('LOCATION', [['Physical address', d.physical_address], ['City', d.city], ['State', d.state], ['ZIP', d.zip], ['Mailing address', d.mailing_address]])}
      {G('AUTHORITY', [['Status', d.authority_status], ['DOT status', d.dot_status], ['Authority type', d.authority_type], ['MC activation date', dateLabel(d.mc_activated_on)], ['MC age', ageLabel(d.mc_age_months)]])}
      {G('INSURANCE', [['Coverage', money(d.insurance_coverage_usd)], ['Insurance company', d.insurance_company], ['Status', d.insurance_status], ['Filing status', d.filing_status], ['Filing date', dateLabel(d.filing_date)], ['Expires', dateLabel(d.insurance_expires_on)]])}
      {G('EQUIPMENT AND FLEET', [['Equipment', d.equipment_types], ['Trucks', d.truck_count], ['Drivers', d.driver_count], ['Fleet size', d.fleet_size]])}
      {G('DATA QUALITY', [['Last verified', dateLabel(d.last_verified_at)], ['Quality', d.quality_status]])}
    </>
  );
}
