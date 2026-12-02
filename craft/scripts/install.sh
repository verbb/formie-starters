#!/usr/bin/env bash
#
# Builds the starters' Craft site from scratch: installs Craft and Formie from the committed project
# config, then creates the three demo forms with `craft starters/seed`. It also creates each front
# end's env file from its `.env.example`.
#
# Running it again starts over. It drops every table in this DDEV project's database, so only run it
# against the starters' own database.

set -euo pipefail

CRAFT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REPOSITORY_ROOT="$(cd "$CRAFT_ROOT/.." && pwd)"

cd "$CRAFT_ROOT"

if ! command -v ddev >/dev/null 2>&1; then
    echo "DDEV is required to run the starters' Craft site." >&2
    exit 1
fi

# This drops every table, so only ever against this folder's own DDEV database. A .env that points
# Craft at another database server would otherwise send it there.
if ! grep -q '^name: formie-starters$' .ddev/config.yaml; then
    echo "This isn't the formie-starters DDEV project, so nothing was changed." >&2
    exit 1
fi

if [[ -f .env ]] && grep -Eq '^CRAFT_DB_SERVER=.+' .env && ! grep -Eq '^CRAFT_DB_SERVER=("db"|db)$' .env; then
    echo "craft/.env points Craft at another database server, so nothing was changed." >&2
    exit 1
fi

# Set KEY=value in an env file when it's missing or empty there.
fill_env() {
    local file="$1" key="$2" value="$3"

    if grep -q "^$key=$" "$file"; then
        sed -i.bak "s|^$key=$|$key=$value|" "$file" && rm -f "$file.bak"
    elif ! grep -q "^$key=" "$file"; then
        printf '%s=%s\n' "$key" "$value" >> "$file"
    fi
}

if [[ ! -f .env ]]; then
    cp .env.example.dev .env
fi

fill_env .env CRAFT_APP_ID formie-starters
fill_env .env CRAFT_SECURITY_KEY "$(openssl rand -hex 16)"

# Each front end reads its own env file: .env.local for Vite and Next.js, and .env for Nuxt, which
# doesn't read .env.local.
for app in react vue web next nuxt; do
    example="$REPOSITORY_ROOT/$app/.env.example"
    target="$REPOSITORY_ROOT/$app/.env.local"

    if [[ "$app" == nuxt ]]; then
        target="$REPOSITORY_ROOT/$app/.env"
    fi

    if [[ -f "$example" && ! -f "$target" ]]; then
        cp "$example" "$target"
    fi
done

ddev start
ddev composer install --no-interaction

ddev craft db/drop-all-tables --interactive=0
ddev craft install/craft --interactive=0 \
    --username=admin \
    --password=password \
    --email=admin@example.test \
    --site-name="Formie Starters" \
    --site-url='$PRIMARY_SITE_URL' \
    --language=en

ddev craft starters/seed
ddev craft clear-caches/all

cat <<'DONE'

The Formie starters' Craft site is ready.

Site:           https://formie-starters.ddev.site/
Control panel:  https://formie-starters.ddev.site/admin (admin / password)
DONE
