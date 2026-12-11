# Changelog

## Unreleased

### Added

- Added `npm run smoke`, a Playwright smoke test that draws, submits and swaps forms in every starter, against the dev servers or the builds Craft serves, and added it to `npm run check`.
- Added `craft/scripts/install.sh`, which installs the Craft site from project config, creates the three forms and creates every front end's env file, replacing `install-local-seed.sh`, and `npm run install:apps` to install every front end.
- Added `craft starters/seed`, a console command in a starters site module that creates the three forms through Formie's own services, with `--content` to delete every submission and keep the forms.
- Added the MIT licence.
- Added form and theme pickers to the Sprig, Datastar and Barba.js starters, using the same four themes as the front-end starters.
- Added coordinated local and hosted build commands for the React, Vue, Web Components, Next.js, and Nuxt starters.
- Added independent npm lockfiles and documented setup commands for every frontend starter.

### Changed

- Updated the Next.js starter to 16.4.5 and the Nuxt starter to 4.7.1. The Nuxt starter now requires Node.js 22.22.3+, 24.15.0+ on the 24.x line, or 26+. ([#17](https://github.com/verbb/formie-starters/pull/17), [#27](https://github.com/verbb/formie-starters/pull/27))

- Redesigned every starter around one shared layout, with a header linking back to the starters home page, the four rendering modes as tabs, form and theme pickers, and an aside saying what the page shows, with its code, the form's events and how to run the starter.
- Moved each starter's code into a drawer. The Craft-rendered starters show the templates behind the page, and the front ends show their example files and Craft's live response for the form, with links to the source on GitHub.
- Split each front end's Formie code into small example files in an `examples` folder, apart from the starter's pages and chrome. The code drawer reads them from the running source, so what it shows is what runs, and each front end's README lists them.
- Changed the Datastar starter to patch the selected form and theme from the server instead of switching between forms in the browser.
- Updated the Nuxt starter to Tailwind CSS 4.
- Replaced the default Vite, Next.js and Nuxt favicons with the Formie mark, and removed leftover framework scaffold files.
- Renamed the local DDEV project to `formie-starters`, so the Craft site is now at `https://formie-starters.ddev.site`.
- Aligned the React, Vue and Web Components dev and preview ports with the origins the Craft site allows.
- Updated all frontend starters to Formie 1.0.14 and the current client-form bootstrap, transport, event, and web-component APIs.
- Updated browser requests and copyable examples to declare the public cross-origin request profile and current GraphQL contract version.
- Refreshed the Craft fixture, project config and dependencies for the current Formie 4 beta schema.
- Updated the local Verbb workspace override and deterministic development ports for the nested repository layout.
- Updated the Craft starter to Craft 5.12.5 and the released Formie 4.2.1 in place of the retired `beta` branch.
- Changed the Craft starter to install the Sprig 3.7.3 release instead of Sprig’s `develop` branch.
- Changed the Craft starter to read Formie’s licence key from `FORMIE_LICENSE_KEY` instead of storing it in project config.
- Updated all frontend starters to the Formie 4.2.1 npm packages.
- Changed `craft/scripts/install.sh` to create `.env.local` for the React, Vue and Web Components starters, as for Next.js, so only Nuxt reads `.env`.
- Rewrote the README around what each starter shows, installing them and how each front end reaches Craft, and folded `craft/README.md` into it.
- Replaced the plugin template's `.gitignore` with rules for the starters, and stopped tracking Craft's storage, control panel resources and licence key.

### Fixed

- Fixed the Custom styling theme having no effect in the Web Components and Nuxt starters.
- Fixed the Vue starter’s event log staying empty in client-rendered modes.
- Fixed Forge’s Linux production installs omitting the native bindings required to build the Next.js and Nuxt starters.
- Fixed client-rendered examples failing to render fields from the current Formie response metadata.
- Fixed Vue component examples reporting invalid required error-summary props.
- Fixed hosted Next.js navigation and direct frontend route deployment support.
- Fixed the hosted Next.js starter reporting a React hydration error when the URL chose a form or theme.
- Fixed local hosted frontend routes returning 404 when opened directly.
- Fixed the React and Next.js client-rendered GraphQL forms failing to submit with an expired public session error.
- Fixed the Nuxt client-rendered forms showing no message after a successful submission.
- Fixed the Nuxt starter's client-rendered pages describing `<FormieClientForm>`, when they draw the form themselves on `@verbb/formie-core`.
- Fixed the Next.js dev server reporting a React hydration error for the code drawer, because Prism coloured the page's code before React attached to it.
- Fixed the Nuxt dev server failing to load a starter page the first time it was opened, while Vite re-optimised dependencies it found late. The code drawer's Prism grammars are now pre-bundled, and Nuxt DevTools is off, as in the Comments starters.

### Removed

- Removed the hand-written "App fetch" snippets, the Settings view and the sample GraphQL submission mutation from the code drawers, which showed code that didn't run on the page.
- Removed the committed database dump, `craft/seeds/formie-starters.sql.gz`, now that the Craft site is installed from project config and `craft starters/seed`.
- Removed the Forge deployment guide and the staging env example.
- Removed the empty `redirects.php` and `twig-sandbox.php` files left in `craft/config` from Craft's project template.
