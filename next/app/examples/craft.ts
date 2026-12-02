/**
 * The Craft site the forms come from, set in `.env.local`. GraphQL is Craft's `/api` route on that site,
 * unless `NEXT_PUBLIC_FORMIE_GRAPHQL_ENDPOINT` says otherwise.
 */
export const endpoint: string = process.env.NEXT_PUBLIC_FORMIE_BASE_URL || 'https://formie-starters.ddev.site';

export const graphqlEndpoint: string = process.env.NEXT_PUBLIC_FORMIE_GRAPHQL_ENDPOINT || new URL('/api', endpoint).toString();
