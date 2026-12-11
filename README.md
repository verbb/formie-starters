# Formie Starters

Examples of [Formie](https://verbb.io/craft-plugins/formie) for Craft CMS on Craft-rendered pages and in front-end frameworks. Every starter draws the same three forms from one Craft site, a single-page contact form, a multi-page form and an advanced form, so you can compare how each one renders, submits and styles them.

## The Starters

| Folder | Shows | Draws forms with |
| --- | --- | --- |
| `craft/` | The Craft site every starter reads from, with the three forms. It also has three Craft-rendered examples, Sprig, Datastar and Barba.js, each with four themes to choose from (Formie's default theme, no theme, custom styling through `themeConfig`, and the theme reset with custom classes). | Formie's own Twig rendering |
| `react/` | Vite and React, with each form shown four ways, rendered by Craft or drawn by the app, over REST or GraphQL. | `@verbb/formie-react` |
| `vue/` | The React starter again, in Vite and Vue. | `@verbb/formie-vue` |
| `web/` | Vite with `<formie-form>` and `<formie-client-form>`, and no framework. | `@verbb/formie-web-components` |
| `next/` | Next.js App Router, built as a static export, with the same four ways to show a form. | `@verbb/formie-react` |
| `nuxt/` | Nuxt, generated as static pages, with the same four ways to show a form. | `@verbb/formie-vue` |

Each front end keeps its Formie code in an `examples` folder, apart from the starter's own pages and chrome, and its README lists those files. The code drawer on each page shows the files behind it, read from the running source, alongside Craft's live response for the form.

The control panel's admin account is `admin`, with the password `password`.

## Requirements

- [DDEV](https://ddev.com) for the Craft site.
- Node.js 22 or later for the front ends. The Nuxt starter requires Node.js 22.22.3 or later on the 22.x line, 24.15.0 or later on the 24.x line, or Node.js 26 or later.

## Install

Build the Craft site. This installs Craft and Formie from the committed project config, then creates the three forms with `craft starters/seed`. It also creates each front end's env file from its `.env.example` (`.env.local`, or `.env` for Nuxt).

```bash
craft/scripts/install.sh
```

Running it again starts the site over, dropping every table in its database. To clear the submissions and keep everything else, run `ddev craft starters/seed --content` from `craft/`.

Install the shared tools, then every front end, which install the `@verbb/formie-*` packages from npm.

```bash
npm install
npm run install:apps
```

Start every front end's dev server, then open the Craft site's home page, which links to each one.

```bash
npm run dev
```

| Starter | Local address |
| --- | --- |
| Craft | https://formie-starters.ddev.site |
| React | http://localhost:5173 |
| Vue | http://localhost:5174 |
| Web Components | http://localhost:5175 |
| Next.js | http://localhost:3001 |
| Nuxt | http://localhost:3002 |

## How Each Front End Reaches Craft

Each front end calls Craft at the address in its env file, `VITE_FORMIE_BASE_URL` for the Vite apps, `NEXT_PUBLIC_FORMIE_BASE_URL` for Next.js and `NUXT_PUBLIC_FORMIE_BASE_URL` for Nuxt. GraphQL goes to that address's `/api`, unless `VITE_FORMIE_GRAPHQL_ENDPOINT` or its Next.js or Nuxt equivalent says otherwise.

The server-rendered modes ask Craft for a form's HTML, over REST or GraphQL, and Formie's own script runs the form in the page, as it does on Craft's own pages. The client-rendered modes fetch the form's definition instead, and the app draws every field with its own components, through the package for its framework.

In development, the front ends run on their own localhost ports, which `craft/config/formie.php` allows in the `dev` environment. When yours differ, set `FORMIE_ALLOWED_ORIGINS` in `craft/.env` to a comma-separated list of origins. Outside `dev`, Craft allows no other origins unless that variable lists them.

The hosted starters are served by Craft itself. `npm run assemble:hosted` builds every front end for the `/react/`, `/vue/`, `/web/`, `/next/` and `/nuxt/` folders and copies the builds into `craft/web`, where Git ignores them, so every starter is on Craft's own origin.

Sprig, Datastar and Barba.js all replace part of the page, and Formie's startup script starts each new form by itself, so none of them turn it off. To start a form yourself, render it with `initJs: false`.

Formie's responses and the `@verbb/formie-*` packages change together, so keep the packages on the same release as the Formie plugin.

## Checks

`npm run lint` lints the React and Next.js starters, and `npm run build` type-checks and builds every front end.

`npm run smoke` drives every starter in Chromium against the running dev servers and the Craft site. In each one it draws the single-page form every way the starter shows it, submits it, and picks the multi-page form with the starter's form picker. Each run leaves one submission for every form it sends. To check the builds Craft serves instead, run `npm run assemble:hosted`, then set `SMOKE_HOSTED_URL` to the Craft site. Install its browser first with `npx playwright install chromium`.

`npm run check` runs all three.

## Licence

The starters are released under the MIT licence, so you can copy their code into your own site. Formie keeps its own licence.
