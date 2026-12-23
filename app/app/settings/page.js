'use client';
import { Page, PreviewForm, Field } from '../../../components/ui.js';

export default function Settings() {
  return (
    <Page title="Account settings">
      <PreviewForm kind="settings" button="Save changes">
        <Field label="Name"><input name="name" /></Field>
        <Field label="Company"><input name="company" /></Field>
        <Field label="Email"><input name="email" type="email" /></Field>
        <Field label="Phone"><input name="phone" type="tel" /></Field>
        <Field label="New password"><input name="password" type="password" autoComplete="new-password" /></Field>
      </PreviewForm>
    </Page>
  );
}
