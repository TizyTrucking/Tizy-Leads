// Every form on the site sends its data through submitForm(). A form is "live" once its server endpoint exists.
// Until then it only pretends to send, and the page says so. To connect a form: build /api/<kind> and set it to true.
export const LIVE = { payment: false, consultation: false, suggestion: false, service: false, settings: false, upload: false };
export const PREVIEW_NOTE = 'Preview only: this form is not connected to the server yet.';

export async function submitForm(kind, data) {
  if (!LIVE[kind]) { await new Promise((r) => setTimeout(r, 400)); return { ok: true, preview: true }; }
  const isForm = typeof FormData !== 'undefined' && data instanceof FormData;
  const res = await fetch(`/api/${kind}`, { method: 'POST', body: isForm ? data : JSON.stringify(data), headers: isForm ? {} : { 'content-type': 'application/json' } });
  const out = await res.json().catch(() => ({}));
  return res.ok ? { ok: true, ...out } : { ok: false, error: out.error || 'Something went wrong. Please try again.' };
}
