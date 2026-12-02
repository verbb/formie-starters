import { registerFormieWebComponents, type FormieFormElement } from '@verbb/formie-web-components';

import { endpoint, graphqlEndpoint } from './craft';
import type { FormTheme } from './themes';

// Defines `<formie-form>` and `<formie-client-form>` for the page. Calling it again does nothing.
registerFormieWebComponents();

/**
 * Craft renders the form's HTML, asked for over REST or through its GraphQL API, and `<formie-form>`
 * puts it in the page and runs it with Formie's own script, the same as on a Craft template.
 */
export function mountHtmlForm(container: HTMLElement, options: { formHandle: string; transport: 'rest' | 'graphql'; theme: FormTheme }): FormieFormElement {
  const form = document.createElement('formie-form') as FormieFormElement;

  form.mode = 'server-rendered';
  form.transport = options.transport;
  form.endpoint = options.transport === 'graphql' ? graphqlEndpoint : endpoint;
  form.formHandle = options.formHandle;
  form.theme = options.theme.theme;
  form.themeConfig = options.theme.themeConfig;
  // The page is on another origin from Craft, so it sends no cookies and Craft answers it as a public
  // visitor.
  form.setAttribute('request-profile', 'cross-origin-public');

  container.append(form);

  return form;
}
