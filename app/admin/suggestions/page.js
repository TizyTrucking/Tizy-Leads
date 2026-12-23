'use client';
import { Page, Table, PreviewNote } from '../../../components/ui.js';
import { adminSuggestions as rows } from '../../../lib/sample.js';

const OPTIONS = ["New", "Under review", "Planned", "Done"];

export default function Suggestions() {
  return (
    <Page title="Client suggestions">
      <Table head={["DATE", "CLIENT", "TYPE", "SUGGESTION", "STATUS"]}>
        {rows.map((r, i) => (
          <tr key={i}>{r.slice(0, -1).map((c, j) => <td key={j}>{c}</td>)}
            <td><select defaultValue={r[r.length - 1]} aria-label="Status">{OPTIONS.map((o) => <option key={o}>{o}</option>)}</select></td></tr>))}
      </Table>
      <PreviewNote />
    </Page>
  );
}
