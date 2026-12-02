import { useRuntimeConfig } from '#imports';

/**
 * The Craft site the forms come from, from the runtime config in `nuxt.config.ts`, which reads
 * `NUXT_PUBLIC_FORMIE_BASE_URL` from `.env`. GraphQL is Craft's `/api` route on that site, unless
 * `NUXT_PUBLIC_FORMIE_GRAPHQL_ENDPOINT` says otherwise.
 */
export function useCraft(): { endpoint: string; graphqlEndpoint: string } {
  const config = useRuntimeConfig().public;
  const endpoint = String(config.formieBaseUrl);

  return { endpoint, graphqlEndpoint: String(config.formieGraphqlEndpoint || new URL('/api', endpoint)) };
}
