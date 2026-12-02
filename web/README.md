# Formie Web Components Starter

Vite with no framework, drawing the three seeded forms with `<formie-form>` and `<formie-client-form>` from `@verbb/formie-web-components`, rendered by Craft or drawn in the browser, over REST or GraphQL. The [README at the root of the repository](../README.md) covers installing the Craft site and every starter.

## The Examples

The Formie code is in `web/src/examples`. The files import only Formie's packages and each other, so you can copy them into your own app. The rest of the app is the starter's pages, pickers and code drawer, which you don't need.

| File | Shows |
| --- | --- |
| `html-form.ts` | `<formie-form>` asks Craft over REST or GraphQL for a form's HTML, which Formie's own script then runs |
| `client-form.ts` | `<formie-client-form>` draws a form in the browser from its REST or GraphQL definition |
| `themes.ts` | The four themes the server-rendered pages offer, from Formie's own stylesheet to the app's own Tailwind classes |
| `craft.ts` | Where the Craft site is, from `.env.local` |

## Run It

`craft/scripts/install.sh` creates `web/.env.local` from `.env.example`. Set the Craft site's address there if yours differs, then start the dev server from the repository's root and open http://localhost:5175.

```bash
npm run dev --prefix web
```

## Translations

Craft-rendered pages get Formie's browser translations from Craft. This page isn't rendered by Craft, so pass translated strings through the Formie packages when it needs validation messages or other text in another language.
