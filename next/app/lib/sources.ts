import { readFile } from 'node:fs/promises';
import path from 'node:path';

import type { CodeFile } from '../components/CodeDrawer';

// The files behind each rendering mode, for the code drawer, read from this app's own source on the
// server, so the drawer shows what runs rather than a copy that could drift from it. The pages are
// built ahead of time, so this runs during `next build`, from the app's folder.
const pages = {
  'server-rendered:rest': ['RestHtmlForm.tsx', 'themes.ts', 'craft.ts'],
  'server-rendered:graphql': ['GraphqlHtmlForm.tsx', 'themes.ts', 'craft.ts'],
  'client-rendered:rest': ['RestClientForm.tsx', 'fields.tsx', 'craft.ts'],
  'client-rendered:graphql': ['GraphqlClientForm.tsx', 'fields.tsx', 'craft.ts'],
};

export type Sources = Record<keyof typeof pages, CodeFile[]>;

export async function readSources(): Promise<Sources> {
  const entries = await Promise.all(
    Object.entries(pages).map(async ([key, files]) => {
      const read = await Promise.all(files.map(async (file) => ({
        path: `next/app/examples/${file}`,
        source: await readFile(path.join(process.cwd(), 'app/examples', file), 'utf8'),
      })));

      return [key, read] as const;
    }),
  );

  return Object.fromEntries(entries) as Sources;
}
