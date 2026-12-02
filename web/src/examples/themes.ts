import type { FormMountOptions } from '@verbb/formie-browser';

/**
 * Four ways to style a form Craft renders. Each sets `<formie-form>`'s `theme` and `themeConfig`, and
 * Craft builds the form's HTML to match.
 */
export type FormTheme = Pick<FormMountOptions, 'theme' | 'themeConfig'>;

// Formie's own stylesheet.
export const defaultTheme: FormTheme = { theme: 'formie' };

// Formie's markup and behaviour with none of its styles, for a site that styles forms itself.
export const noTheme: FormTheme = { theme: 'none' };

// Formie's styles, plus the app's own classes and attributes on each field, its label and its
// control, for the app's stylesheet to hook into.
export const customStyling: FormTheme = {
  theme: 'formie',
  themeConfig: {
    field: {
      attributes: {
        class: ['starter-field', 'starter-field--spaced'],
        'data-scenario': 'custom-styling',
      },
    },
    fieldLabel: {
      attributes: { class: ['starter-label'] },
    },
    fieldControl: {
      attributes: { class: ['starter-control'] },
    },
  },
};

// `reset` drops Formie's own classes from that part of the form, so Tailwind classes style it alone.
export const themeResetCustom: FormTheme = {
  theme: 'formie',
  themeConfig: {
    field: {
      reset: true,
      attributes: {
        class: ['grid', 'gap-3', 'rounded-2xl', 'border', 'border-indigo-200', 'bg-gradient-to-b', 'from-sky-50', 'to-indigo-50', 'p-4', 'shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]'],
        'data-scenario': 'theme-reset-custom',
      },
    },
    fieldLabel: {
      reset: true,
      attributes: {
        class: ['inline-flex', 'justify-self-start', 'rounded-full', 'bg-white/90', 'px-2.5', 'py-1', 'text-[11px]', 'font-semibold', 'uppercase', 'tracking-[0.16em]', 'text-indigo-700'],
      },
    },
    fieldInput: {
      reset: true,
      attributes: {
        class: ['w-full', 'rounded-xl', 'border', 'border-dashed', 'border-indigo-200', 'bg-white/80', 'p-3', 'text-slate-900', 'shadow-sm'],
      },
    },
  },
};
