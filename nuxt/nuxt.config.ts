import path from 'node:path'
import { createRequire } from 'node:module'
import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
const defaultFormieBaseUrl = 'https://formie-starters.ddev.site'
const appBaseURL = process.env.NUXT_APP_BASE_URL || '/'
const appBasePath = appBaseURL.endsWith('/') ? appBaseURL : `${appBaseURL}/`
const require = createRequire(import.meta.url)
const formieBrowserRoot = path.dirname(require.resolve('@verbb/formie-browser/package.json'))

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  build: {
    transpile: ['@verbb/formie-core'],
  },
  app: {
    baseURL: appBaseURL,
    head: {
      title: 'Formie Nuxt Starter',
      htmlAttrs: { lang: 'en' },
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: `${appBasePath}favicon.svg` },
      ],
    },
  },
  nitro: {
    prerender: {
      routes: [
        '/',
        '/server-rendered/rest',
        '/server-rendered/graphql',
        '/client-rendered/rest',
        '/client-rendered/graphql',
      ],
    },
  },
  // The starter's own styles first, as they set the order of the CSS layers Formie's stylesheets use.
  css: [
    '~/assets/css/main.css',
    '@verbb/formie-browser/css/formie-base.css',
    '@verbb/formie-browser/css/formie-theme.css',
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      preserveSymlinks: true,
      alias: [
        {
          find: /^#theme\/(.*)$/,
          replacement: `${formieBrowserRoot}/dist/css/theme/$1`,
        },
        {
          find: /^#theme-base\/(.*)$/,
          replacement: `${formieBrowserRoot}/dist/css/theme-base/$1`,
        },
      ],
    },
    server: {
      fs: {
        allow: [
          path.resolve(__dirname),
          path.resolve(__dirname, '../../plugin'),
        ],
      },
    },
    optimizeDeps: {
      // The code drawer's Prism grammars load with the route's page, so Vite would otherwise only find
      // them on the first visit and reload the page to re-optimise.
      include: [
        'prismjs',
        'prismjs/components/prism-markup',
        'prismjs/components/prism-javascript',
        'prismjs/components/prism-jsx',
        'prismjs/components/prism-typescript',
        'prismjs/components/prism-tsx',
        'prismjs/components/prism-graphql',
      ],
      exclude: ['@verbb/formie-core', '@verbb/formie-browser', '@verbb/formie-vue'],
    },
  },
  runtimeConfig: {
    public: {
      formieBaseUrl: process.env.NUXT_PUBLIC_FORMIE_BASE_URL?.trim() || defaultFormieBaseUrl,
      formieGraphqlEndpoint: process.env.NUXT_PUBLIC_FORMIE_GRAPHQL_ENDPOINT || '',
      formieSinglePageHandle: process.env.NUXT_PUBLIC_FORMIE_SINGLE_PAGE_HANDLE || 'singlePage',
      formieMultiPageHandle: process.env.NUXT_PUBLIC_FORMIE_MULTI_PAGE_HANDLE || 'multiPage',
      formieAdvancedHandle: process.env.NUXT_PUBLIC_FORMIE_ADVANCED_HANDLE || 'advanced',
    },
  },
})
