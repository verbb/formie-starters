/**
 * The Craft site the forms come from, set in `.env.local`. GraphQL is Craft's `/api` route on that site,
 * unless `VITE_FORMIE_GRAPHQL_ENDPOINT` says otherwise.
 */
export const endpoint: string = import.meta.env.VITE_FORMIE_BASE_URL || 'https://formie-starters.ddev.site';

export const graphqlEndpoint: string = import.meta.env.VITE_FORMIE_GRAPHQL_ENDPOINT || new URL('/api', endpoint).toString();
