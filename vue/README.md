# Formie Vue Starter

Vite and Vue, drawing the three seeded forms with `@verbb/formie-vue`, rendered by Craft or drawn by the app, over REST or GraphQL. The [README at the root of the repository](../README.md) covers installing the Craft site and every starter.

## The Examples

The Formie code is in `vue/src/examples`. The files import only Formie's packages and each other, so you can copy them into your own app. The rest of the app is the starter's pages, pickers and code drawer, which you don't need.

| File | Shows |
| --- | --- |
| `RestHtmlForm.vue` | `useFormieHtml()` asks Craft over REST for a form's HTML, which Formie's own script then runs |
| `GraphqlHtmlForm.vue` | The same through Craft's GraphQL API |
| `RestClientForm.vue` | `<FormieClientForm>` draws a form from its REST definition, with the app's own components for some fields |
| `GraphqlClientForm.vue` | The same through GraphQL |
| `Field.vue` | The app's own wrapper for each field in the client-rendered forms |
| `TextField.vue` | The app's own single-line text input |
| `ErrorSummary.vue` | The app's own list of the form's errors after a failed submit |
| `themes.ts` | The four themes the server-rendered pages offer, from Formie's own stylesheet to the app's own Tailwind classes |
| `craft.ts` | Where the Craft site is, from `.env.local` |

## Run It

`craft/scripts/install.sh` creates `vue/.env.local` from `.env.example`. Set the Craft site's address there if yours differs, then start the dev server from the repository's root and open http://localhost:5174.

```bash
npm run dev --prefix vue
```

## Translations

Craft-rendered pages get Formie's browser translations from Craft. This app isn't rendered by Craft, so pass translated strings through the Formie packages when it needs validation messages or other text in another language.
