import type { CodeFile } from '../components/CodeDrawer.vue';

// The files behind each page, as Vite reads them, for the code drawer. Imported with `?raw`, so the
// drawer shows the starter's own source rather than a copy that could drift from it.
import clientForm from '../examples/ClientForm.vue?raw';
import craft from '../examples/craft.ts?raw';
import graphqlHtmlForm from '../examples/GraphqlHtmlForm.vue?raw';
import restHtmlForm from '../examples/RestHtmlForm.vue?raw';
import themes from '../examples/themes.ts?raw';

const file = (path: string, source: string): CodeFile => ({ path: `nuxt/app/examples/${path}`, source });

export const sources = {
  'server-rendered:rest': [file('RestHtmlForm.vue', restHtmlForm), file('themes.ts', themes), file('craft.ts', craft)],
  'server-rendered:graphql': [file('GraphqlHtmlForm.vue', graphqlHtmlForm), file('themes.ts', themes), file('craft.ts', craft)],
  'client-rendered:rest': [file('ClientForm.vue', clientForm), file('craft.ts', craft)],
  'client-rendered:graphql': [file('ClientForm.vue', clientForm), file('craft.ts', craft)],
} satisfies Record<string, CodeFile[]>;
