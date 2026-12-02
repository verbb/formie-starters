import { customStyling, defaultTheme, noTheme, themeResetCustom, type FormTheme } from '../examples/themes';

/**
 * The choices the starter offers: the three seeded forms and the four themes, with the labels the
 * pickers show. The examples themselves are in `app/examples`.
 */

export type Mode = 'server-rendered' | 'client-rendered';
export type Transport = 'rest' | 'graphql';

export type DemoForm = { id: string; title: string; summary: string; handle: string };
export type DemoTheme = { id: string; title: string; summary: string; value: FormTheme };

// Never empty, so the first item is always there to fall back on.
type List<T> = [T, ...T[]];

// The handles come from the runtime config in `nuxt.config.ts`.
export function createForms(handles: { singlePage: string; multiPage: string; advanced: string }): List<DemoForm> {
  return [
    { id: 'single-page', title: 'Single-page', summary: 'A simple contact form, the quickest way to compare the themes.', handle: handles.singlePage },
    { id: 'multi-page', title: 'Multi-page', summary: 'A form over several pages, with previous and next buttons and progress.', handle: handles.multiPage },
    { id: 'advanced', title: 'Advanced', summary: 'Conditional fields and richer field types.', handle: handles.advanced },
  ];
}

// The ids are the `scenario` values in the starter's URLs.
export const THEMES: List<DemoTheme> = [
  { id: 'html-default-theme', title: 'Default theme', summary: 'Formie renders with its built-in styles.', value: defaultTheme },
  { id: 'html-no-theme', title: 'No theme', summary: 'Formie’s markup and behaviour, with the styling up to you.', value: noTheme },
  { id: 'html-custom-styling', title: 'Custom styling', summary: 'Formie’s styles, plus the app’s own classes and attributes.', value: customStyling },
  { id: 'html-theme-reset-custom', title: 'Theme reset and custom', summary: 'Formie’s classes reset, with the app’s own Tailwind classes in their place.', value: themeResetCustom },
];

export function resolveForm(forms: List<DemoForm>, id: string | null): DemoForm {
  return forms.find((form) => form.id === id) ?? forms[0];
}

export function resolveTheme(id: string | null): DemoTheme {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}
