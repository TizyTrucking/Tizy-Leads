'use client';
import { Page, Table, PreviewNote } from '../../../components/ui.js';
import { adminServices as rows } from '../../../lib/sample.js';

const OPTIONS = ["New", "Quoted", "In progress", "Delivered"];

export default function Services() {
  return (
    <Page title="Service requests">
      <Table head={["DATE", "CLIENT", "SERVICE", "DETAILS", "STATUS"]}>
        {rows.map((r, i) => (
          <tr key={i}>{r.slice(0, -1).map((c, j) => <td key={j}>{c}</td>)}
            <td><select defaultValue={r[r.length - 1]} aria-label="Status">{OPTIONS.map((o) => <option key={o}>{o}</option>)}</select></td></tr>))}
      </Table>
      <PreviewNote />
    </Page>
  );
}
