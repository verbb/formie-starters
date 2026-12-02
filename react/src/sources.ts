import type { CodeFile } from './components/CodeDrawer';

// The files behind each page, as Vite reads them, for the code drawer. Imported with `?raw`, so the
// drawer shows the starter's own source rather than a copy that could drift from it.
import craft from './examples/craft.ts?raw';
import fields from './examples/fields.tsx?raw';
import graphqlClientForm from './examples/GraphqlClientForm.tsx?raw';
import graphqlHtmlForm from './examples/GraphqlHtmlForm.tsx?raw';
import restClientForm from './examples/RestClientForm.tsx?raw';
import restHtmlForm from './examples/RestHtmlForm.tsx?raw';
import themes from './examples/themes.ts?raw';

const file = (path: string, source: string): CodeFile => ({ path: `react/src/examples/${path}`, source });

export const sources = {
  'server-rendered:rest': [file('RestHtmlForm.tsx', restHtmlForm), file('themes.ts', themes), file('craft.ts', craft)],
  'server-rendered:graphql': [file('GraphqlHtmlForm.tsx', graphqlHtmlForm), file('themes.ts', themes), file('craft.ts', craft)],
  'client-rendered:rest': [file('RestClientForm.tsx', restClientForm), file('fields.tsx', fields), file('craft.ts', craft)],
  'client-rendered:graphql': [file('GraphqlClientForm.tsx', graphqlClientForm), file('fields.tsx', fields), file('craft.ts', craft)],
} satisfies Record<string, CodeFile[]>;
