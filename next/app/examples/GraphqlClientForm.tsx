'use client';

import { FormieClientForm, type FormieReactEvent } from '@verbb/formie-react';

import { graphqlEndpoint } from './craft';
import { Field, TextField } from './fields';

/**
 * The app draws the form itself. Formie sends the form's definition through Craft's GraphQL API, and
 * `<FormieClientForm>` draws it with the app's own components where it has them and Formie's
 * everywhere else, then validates and submits it with GraphQL mutations.
 */
export function GraphqlClientForm({ formHandle, onEvent }: { formHandle: string; onEvent?: (event: FormieReactEvent) => void }) {
  return (
    <FormieClientForm
      className="starter-component-form"
      source={{
        transport: 'graphql',
        // The app is on another origin from Craft, so it sends no cookies and Craft answers it as a
        // public visitor.
        profile: 'cross-origin-public',
        endpoint: graphqlEndpoint,
        formHandle,
      }}
      components={{ Field }}
      fieldComponents={{ 'single-line-text': TextField }}
      onEvent={onEvent}
    />
  );
}
