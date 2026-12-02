# Changelog

## Unreleased

### Added

- Added `craft/scripts/install.sh`, which installs the Craft site from project config, creates the three forms and creates every front end's env file, replacing `install-local-seed.sh`, and `npm run install:apps` to install every front end.
- Added `craft starters/seed`, a console command in a starters site module that creates the three forms through Formie's own services, with `--content` to delete every submission and keep the forms.
- Added the MIT licence.
- Added coordinated local and hosted build commands for the React, Vue, Web Components, Next.js, and Nuxt starters.
- Added a Forge deployment workflow with environment, routing, seed import, acceptance, and rollback guidance.
- Added independent npm lockfiles and documented setup commands for every frontend starter.

### Changed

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
- Replaced the plugin template's `.gitignore` with rules for the starters, and stopped tracking Craft's storage, control panel resources and licence key.

### Fixed

- Fixed Forge’s Linux production installs omitting the native bindings required to build the Next.js and Nuxt starters.
- Fixed client-rendered examples failing to render fields from the current Formie response metadata.
- Fixed Vue component examples reporting invalid required error-summary props.
- Fixed hosted Next.js navigation and direct frontend route deployment support.
- Fixed local hosted frontend routes returning 404 when opened directly.

### Removed

- Removed the committed database dump, `craft/seeds/formie-starters.sql.gz`, now that the Craft site is installed from project config and `craft starters/seed`.
- Removed the empty `redirects.php` and `twig-sandbox.php` files left in `craft/config` from Craft's project template.
