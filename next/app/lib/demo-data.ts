import { endpoint, graphqlEndpoint } from '../examples/craft';
import { customStyling, defaultTheme, noTheme, themeResetCustom, type FormTheme } from '../examples/themes';

/**
 * The choices the starter offers: the three seeded forms and the four themes, with the labels the
 * pickers show. The examples themselves are in `app/examples`.
 */

export { endpoint, graphqlEndpoint };

export type Mode = 'server-rendered' | 'client-rendered';
export type Transport = 'rest' | 'graphql';

export type DemoForm = { id: string; title: string; summary: string; handle: string };
export type DemoTheme = { id: string; title: string; summary: string; value: FormTheme };

export const FORMS: DemoForm[] = [
  {
    id: 'single-page',
    title: 'Single-page',
    summary: 'A simple contact form, the quickest way to compare the themes.',
    handle: process.env.NEXT_PUBLIC_FORMIE_SINGLE_PAGE_HANDLE || 'singlePage',
  },
  {
    id: 'multi-page',
    title: 'Multi-page',
    summary: 'A form over several pages, with previous and next buttons and progress.',
    handle: process.env.NEXT_PUBLIC_FORMIE_MULTI_PAGE_HANDLE || 'multiPage',
  },
  {
    id: 'advanced',
    title: 'Advanced',
    summary: 'Conditional fields and richer field types.',
    handle: process.env.NEXT_PUBLIC_FORMIE_ADVANCED_HANDLE || 'advanced',
  },
];

// The ids are the `scenario` values in the starter's URLs.
export const THEMES: DemoTheme[] = [
  { id: 'html-default-theme', title: 'Default theme', summary: 'Formie renders with its built-in styles.', value: defaultTheme },
  { id: 'html-no-theme', title: 'No theme', summary: 'Formie’s markup and behaviour, with the styling up to you.', value: noTheme },
  { id: 'html-custom-styling', title: 'Custom styling', summary: 'Formie’s styles, plus the app’s own classes and attributes.', value: customStyling },
  { id: 'html-theme-reset-custom', title: 'Theme reset and custom', summary: 'Formie’s classes reset, with the app’s own Tailwind classes in their place.', value: themeResetCustom },
];

export function resolveForm(id: string | null): DemoForm {
  return FORMS.find((form) => form.id === id) ?? FORMS[0];
}

export function resolveTheme(id: string | null): DemoTheme {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}
