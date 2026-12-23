// Removes empty filter values before sending them to the server.
export function cleanFilters(f) {
  const out = {};
  for (const [k, v] of Object.entries(f)) {
    if (k === 'lane') {
      const o = v?.origin?.state, d = v?.destination?.state;
      if (o || d) out.lane = { mode: v.mode || 'either', origin: { state: o || '' }, destination: { state: d || '' } };
    } else if (Array.isArray(v)) { if (v.length) out[k] = v; }
    else if (v !== '' && v !== false && v != null && v !== 0) out[k] = v;
  }
  return out;
}
