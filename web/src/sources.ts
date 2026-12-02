// The files behind each page, as Vite reads them, for the code drawer. Imported with `?raw`, so the
// drawer shows the starter's own source rather than a copy that could drift from it.
import clientForm from './examples/client-form.ts?raw';
import craft from './examples/craft.ts?raw';
import htmlForm from './examples/html-form.ts?raw';
import themes from './examples/themes.ts?raw';

/** A file shown in the drawer: its path in the starters repository, and its source as it runs. */
export type CodeFile = { path: string; source: string };

const file = (path: string, source: string): CodeFile => ({ path: `web/src/examples/${path}`, source });

export const sources = {
  'server-rendered': [file('html-form.ts', htmlForm), file('themes.ts', themes), file('craft.ts', craft)],
  'client-rendered': [file('client-form.ts', clientForm), file('craft.ts', craft)],
} satisfies Record<string, CodeFile[]>;
