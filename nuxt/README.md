# Formie Nuxt Starter

Nuxt, generated as static pages, drawing the three seeded forms with `@verbb/formie-vue` when Craft renders them and `@verbb/formie-core` when the app draws them, over REST or GraphQL. The [README at the root of the repository](../README.md) covers installing the Craft site and every starter.

## The Examples

The Formie code is in `nuxt/app/examples`. The files import only Formie's packages and each other, so you can copy them into your own app. The rest of the app is the starter's pages, pickers and code drawer, which you don't need.

| File | Shows |
| --- | --- |
| `RestHtmlForm.vue` | `useFormieHtml()` asks Craft over REST for a form's HTML, which Formie's own script then runs |
| `GraphqlHtmlForm.vue` | The same through Craft's GraphQL API |
| `ClientForm.vue` | The app draws every field with its own markup on `@verbb/formie-core`, which loads the form over REST or GraphQL and keeps its state |
| `themes.ts` | The four themes the server-rendered pages offer, from Formie's own stylesheet to the app's own Tailwind classes |
| `craft.ts` | `useCraft()`, where the Craft site is, from the runtime config in `nuxt.config.ts` |

## Run It

`craft/scripts/install.sh` creates `nuxt/.env` from `.env.example`. Set the Craft site's address there if yours differs, then start the dev server from the repository's root and open http://localhost:3002.

```bash
npm run dev --prefix nuxt
```

## Translations

Craft-rendered pages get Formie's browser translations from Craft. This app isn't rendered by Craft, so pass translated strings through the Formie packages when it needs validation messages or other text in another language.
