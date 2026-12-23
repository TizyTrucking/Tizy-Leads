'use client';
// Small building blocks shared by the dashboard pages (client and admin).
import { useEffect, useRef, useState } from 'react';
import { submitForm, PREVIEW_NOTE } from '../lib/api-client.js';

export const Grid = ({ cols = 4, children }) => <div className={`g${cols}`}>{children}</div>;
export const Stat = ({ label, value, sub }) => <div className="glass"><div className="dim">{label}</div><div className="big">{value}</div><div className="dim">{sub}</div></div>;
export const Badge = ({ tone = '', children }) => <span className={`bd ${tone}`}>{children}</span>;
export const Card = ({ title, children, style }) => <div className="glass" style={style}>{title && <div className="ttl">{title}</div>}{children}</div>;
export const H3 = ({ children }) => <h3>{children}</h3>;
export const Chips = ({ items, add }) => <div className="chips">{items.map((x) => <span key={x}>{x}</span>)}{add && <span style={{ color: '#C6F432' }}>+ Add</span>}</div>;
export const Bars = ({ values }) => <div className="bars">{values.map((v, i) => <i key={i} style={{ height: `${v}%` }} />)}</div>;
export const Table = ({ head, children }) => (
  <div className="glass tw"><table><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
);
export const Tr = ({ cells }) => <tr>{cells.map((c, i) => <td key={i}>{c}</td>)}</tr>;
export const PreviewNote = ({ children }) => <p className="note">{children || 'Sample data. This screen is connected to the database in the backend step.'}</p>;

export function Page({ title, note, children }) {
  return <><div className="top"><h1>{title}</h1></div>{note && <p className="note">{note}</p>}{children}</>;
}

export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus();
    const esc = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onClose]);
  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="glass mbox" role="dialog" aria-modal="true" aria-label={title}>
        <div className="between"><div className="ttl" style={{ margin: 0 }}>{title}</div><button className="btn sm" type="button" ref={ref} onClick={onClose}>Close</button></div>
        <div className="dim" style={{ marginTop: 14 }}>{children}</div>
      </div>
    </div>
  );
}

// A form that sends through lib/api-client.js. Says "preview only" until its endpoint is live.
export function PreviewForm({ kind, button, children, onDone }) {
  const [s, setS] = useState({ busy: false, msg: '', err: '' });
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setS({ busy: true, msg: '', err: '' });
    const out = await submitForm(kind, Object.fromEntries(new FormData(form)));
    if (out.ok) { setS({ busy: false, msg: out.preview ? PREVIEW_NOTE : 'Saved.', err: '' }); onDone?.(); } else setS({ busy: false, msg: '', err: out.error });
  }
  return (
    <form className="glass fm" onSubmit={submit}>
      {children}
      {s.err && <p className="err" role="alert">{s.err}</p>}
      <button className="btn main" type="submit" disabled={s.busy}>{s.busy ? 'Sending…' : button}</button>
      {s.msg && <div className="msg" role="status">{s.msg}</div>}
    </form>
  );
}
export const Field = ({ label, children }) => <label>{label}{children}</label>;

// A table row with a status that changes when you press one of its action buttons (once).
export function StatusRow({ cells, status, tone = '', actions = [], onAct }) {
  const [st, setSt] = useState({ text: status, tone, done: false });
  return (
    <tr>
      {cells.map((c, i) => <td key={i}>{c}</td>)}
      <td><Badge tone={st.tone}>{st.text}</Badge></td>
      <td>{!st.done && actions.map((a) => (
        <button key={a.label} className={`btn sm ${a.tone || ''}`} style={{ marginRight: 6 }} type="button"
          onClick={() => { setSt({ text: a.to, tone: a.toTone ?? (a.tone === 'no' ? 'no' : 'on'), done: true }); onAct?.(a); }}>{a.label}</button>))}</td>
    </tr>
  );
}
