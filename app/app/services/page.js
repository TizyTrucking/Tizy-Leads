'use client';
import { useState } from 'react';
import { Page, Grid, Card, Modal, PreviewForm, Field } from '../../../components/ui.js';
import { services } from '../../../lib/sample.js';

export default function Services() {
  const [open, setOpen] = useState(null);
  return (
    <Page title="Services" note="Extra tools and services for your business.">
      <Grid cols={3}>{services.map(([t, d]) => <Card key={t} title={t}><div className="dim">{d}</div><p><button className="btn sm" onClick={() => setOpen(t)}>Request</button></p></Card>)}</Grid>
      {open && (
        <Modal title={`Request: ${open}`} onClose={() => setOpen(null)}>
          <PreviewForm kind="service" button="Send request"><input type="hidden" name="service" value={open} /><Field label="Tell us what you need"><textarea name="details" rows={4} /></Field></PreviewForm>
        </Modal>
      )}
    </Page>
  );
}
