import { registerFormieWebComponents, type FormieClientFormElement } from '@verbb/formie-web-components';

import { endpoint, graphqlEndpoint } from './craft';

// Defines `<formie-form>` and `<formie-client-form>` for the page. Calling it again does nothing.
registerFormieWebComponents();

/**
 * The browser draws the form. Formie sends the form's definition over REST or through Craft's GraphQL
 * API, and `<formie-client-form>` draws every field, then validates and submits it.
 */
export function mountClientForm(container: HTMLElement, options: { formHandle: string; transport: 'rest' | 'graphql' }): FormieClientFormElement {
  const form = document.createElement('formie-client-form') as FormieClientFormElement;

  form.transport = options.transport;
  form.endpoint = options.transport === 'graphql' ? graphqlEndpoint : endpoint;
  form.formHandle = options.formHandle;
  // The page is on another origin from Craft, so it sends no cookies and Craft answers it as a public
  // visitor.
  form.profile = 'cross-origin-public';

  container.append(form);

  return form;
}
