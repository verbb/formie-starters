import type { CodeFile } from './components/CodeDrawer.vue';

// The files behind each page, as Vite reads them, for the code drawer. Imported with `?raw`, so the
// drawer shows the starter's own source rather than a copy that could drift from it.
import craft from './examples/craft.ts?raw';
import errorSummary from './examples/ErrorSummary.vue?raw';
import field from './examples/Field.vue?raw';
import graphqlClientForm from './examples/GraphqlClientForm.vue?raw';
import graphqlHtmlForm from './examples/GraphqlHtmlForm.vue?raw';
import restClientForm from './examples/RestClientForm.vue?raw';
import restHtmlForm from './examples/RestHtmlForm.vue?raw';
import textField from './examples/TextField.vue?raw';
import themes from './examples/themes.ts?raw';

const file = (path: string, source: string): CodeFile => ({ path: `vue/src/examples/${path}`, source });

const clientFiles = [file('Field.vue', field), file('TextField.vue', textField), file('ErrorSummary.vue', errorSummary), file('craft.ts', craft)];

export const sources = {
  'server-rendered:rest': [file('RestHtmlForm.vue', restHtmlForm), file('themes.ts', themes), file('craft.ts', craft)],
  'server-rendered:graphql': [file('GraphqlHtmlForm.vue', graphqlHtmlForm), file('themes.ts', themes), file('craft.ts', craft)],
  'client-rendered:rest': [file('RestClientForm.vue', restClientForm), ...clientFiles],
  'client-rendered:graphql': [file('GraphqlClientForm.vue', graphqlClientForm), ...clientFiles],
} satisfies Record<string, CodeFile[]>;
