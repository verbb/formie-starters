'use client';

import { useFormieHtml } from '@verbb/formie-react';

import { graphqlEndpoint } from './craft';
import type { FormTheme } from './themes';

/**
 * Craft renders the form's HTML, asked for through its GraphQL API, and Formie's own script runs it in
 * the page, the same as on a Craft template. The app only gives it somewhere to go.
 */
export function GraphqlHtmlForm({ formHandle, theme }: { formHandle: string; theme: FormTheme }) {
  const form = useFormieHtml({
    transport: 'graphql',
    // The app is on another origin from Craft, so it sends no cookies and Craft answers it as a
    // public visitor.
    profile: 'cross-origin-public',
    endpoint: graphqlEndpoint,
    formHandle,
    ...theme,
  });

  return (
    <>
      {form.state.error ? <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">The form couldn’t load. {form.state.error.message}</p> : null}
      <div ref={form.rootRef} />
    </>
  );
}
