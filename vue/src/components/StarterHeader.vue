<script setup lang="ts">
/**
 * The chrome every starter shares, here and on the Craft site: the Formie mark and name linking
 * home, then this starter's mark beside it. It's presentation for the starter, and isn't needed to
 * use Formie.
 */
import { endpoint } from '../examples/craft';

// The starters' home page is the Craft site's own home page, unless `.env.local` points somewhere else.
const startersUrl = import.meta.env.VITE_STARTERS_URL || `${endpoint.replace(/\/$/, '')}/`;
</script>

<template>
  <header class="border-b border-slate-200 bg-white">
    <div class="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-3 px-6 py-4">
      <a :href="startersUrl" class="flex items-center gap-2.5 text-lg font-semibold">
        <svg viewBox="0 0 544.2 544.2" class="size-7" aria-hidden="true">
          <path d="M272.1 0C2.1 0 0 121.8 0 272.1s2.1 272.1 272.1 272.1 272.1-121.8 272.1-272.1S542.1 0 272.1 0z" fill="#ea3b3b" />
          <path d="M382.2 122.6H162.1c-13.8 0-25 11.2-25 25v249c0 13.8 11.2 25 25 25h220.1c13.8 0 25-11.2 25-25v-249c0-13.7-11.3-25-25-25zM272.1 363.3h-73.4c-10.1 0-18.3-8.2-18.3-18.3 0-10.1 8.2-18.3 18.3-18.3h73.4c10.1 0 18.3 8.2 18.3 18.3.1 10.1-8.2 18.3-18.3 18.3zm73.4-73.4H198.7c-10.1 0-18.3-8.2-18.3-18.3 0-10.1 8.2-18.3 18.3-18.3h146.8c10.1 0 18.3 8.2 18.3 18.3 0 10.1-8.2 18.3-18.3 18.3zm0-73.4H198.7c-10.1 0-18.3-8.2-18.3-18.3 0-10.1 8.2-18.3 18.3-18.3h146.8c10.1 0 18.3 8.2 18.3 18.3 0 10.1-8.2 18.3-18.3 18.3z" fill="#fff" />
        </svg>
        Formie Starters
      </a>
      <svg viewBox="0 0 16 16" class="size-4 text-slate-300" aria-hidden="true">
        <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" />
      </svg>
      <span class="flex items-center gap-2 text-lg font-semibold">
        <svg viewBox="0 0 24 24" class="size-5" aria-hidden="true">
          <path fill="#42b883" d="M24,1.61H14.06L12,5.16,9.94,1.61H0L12,22.39ZM12,14.08,5.16,2.23H9.59L12,6.41l2.41-4.18h4.43Z" />
        </svg>
        Vue
      </span>
    </div>
  </header>
</template>
