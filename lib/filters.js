// Turns the filters chosen in the dashboard into a safe, parameterised WHERE clause.
// Nothing from the user is ever pasted into the SQL text, only into the params list.
export const EQUIPMENT = ['Dry Van', 'Reefer', 'Flatbed', 'Step Deck', 'Power Only', 'Box Truck', 'Other'];
export const MC_AGE = { '0-3': [0, 3], '3-6': [3, 6], '6-12': [6, 12], '12-24': [12, 24], '24+': [24, null] };
const like = (s) => String(s).replace(/[\\%_]/g, '\\$&');
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []).map(String).filter(Boolean);

export function buildWhere(f = {}) {
  const where = ['true'];
  const params = [];
  const p = (v) => { params.push(v); return `$${params.length}`; };

  const states = list(f.states).map((s) => s.toUpperCase().slice(0, 2));
  if (states.length) where.push(`state::text = any(${p(states)}::text[])`);
  if (f.city) where.push(`city ilike ${p(like(f.city) + '%')}`);
  if (f.zip) where.push(`zip like ${p(like(f.zip) + '%')}`);

  const eq = list(f.equipment).filter((e) => EQUIPMENT.includes(e));
  if (eq.length) where.push(`equipment_types && ${p(eq)}::text[]`);

  const ages = list(f.mcAge).filter((a) => MC_AGE[a]);
  if (ages.length) {
    const parts = ages.map((a) => {
      const [lo, hi] = MC_AGE[a];
      return hi === null ? `mc_age_months >= ${p(lo)}` : `(mc_age_months >= ${p(lo)} and mc_age_months < ${p(hi)})`;
    });
    where.push(`(${parts.join(' or ')})`);
  }
  if (Number(f.minCoverage) > 0) where.push(`insurance_coverage_usd >= ${p(Math.floor(Number(f.minCoverage)))}`);
  if (f.authority) where.push(`authority_status = ${p(String(f.authority))}`);
  if (f.hasPhone) where.push(`coalesce(phone, '') <> ''`);
  if (f.hasEmail) where.push(`coalesce(email, '') <> ''`);
  if (f.hasWebsite) where.push(`coalesce(website, '') <> ''`);

  if (f.q) {
    const q = String(f.q).trim();
    const stripped = q.replace(/^(mc|dot)[-\s]*/i, '');
    if (/^\d+$/.test(stripped)) {
      const d = p(stripped);
      where.push(`(regexp_replace(mc_number, '\\D', '', 'g') = ${d} or regexp_replace(dot_number, '\\D', '', 'g') = ${d})`);
    } else {
      where.push(`company_name ilike ${p('%' + like(q) + '%')}`);
    }
  }

  if (f.research) where.push(`exists (select 1 from carrier_research cr join research_categories rc on rc.id = cr.category_id
                                      where cr.carrier_id = carriers_public.id and rc.slug = ${p(String(f.research))} and rc.data_ready)`);

  // Lane targeting: carriers BASED at the origin and/or destination (registered address).
  // This is location targeting, not real shipment routes.
  if (f.lane) {
    const mode = ['origin', 'destination', 'either'].includes(f.lane.mode) ? f.lane.mode : 'either';
    const side = (x = {}) => {
      const c = [];
      if (x.state) c.push(`state::text = ${p(String(x.state).toUpperCase().slice(0, 2))}`);
      if (x.city) c.push(`city ilike ${p(like(x.city) + '%')}`);
      return c.length ? `(${c.join(' and ')})` : null;
    };
    const parts = [];
    if (mode !== 'destination') parts.push(side(f.lane.origin));
    if (mode !== 'origin') parts.push(side(f.lane.destination));
    const used = parts.filter(Boolean);
    if (used.length) where.push(`(${used.join(' or ')})`);
  }
  return { where: where.join(' and '), params };
}
