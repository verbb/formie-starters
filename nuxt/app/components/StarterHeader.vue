<script setup lang="ts">
/**
 * The chrome every starter shares, here and on the Craft site: the Formie mark and name linking to
 * the starters' home page, then this starter's mark. It's presentation for the demo and isn't needed
 * to use Formie.
 */

// The starters' home page is the Craft site the forms come from.
const formieBaseUrl = String(useRuntimeConfig().public.formieBaseUrl || '').replace(/\/$/, '');
const startersUrl = `${formieBaseUrl}/`;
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
          <path fill="#00dc82" d="M13.4642 19.8295h8.9218c.2834 0 .5618-.0723.8072-.2098a1.5899 1.5899 0 0 0 .5908-.5732 1.5293 1.5293 0 0 0 .216-.783 1.529 1.529 0 0 0-.2167-.7828L17.7916 7.4142a1.5904 1.5904 0 0 0-.5907-.573 1.6524 1.6524 0 0 0-.807-.2099c-.2833 0-.5616.0724-.807.2098a1.5904 1.5904 0 0 0-.5907.5731L13.4642 9.99l-2.9954-5.0366a1.5913 1.5913 0 0 0-.591-.573 1.6533 1.6533 0 0 0-.8071-.2098c-.2834 0-.5617.0723-.8072.2097a1.5913 1.5913 0 0 0-.591.573L.2168 17.4808A1.5292 1.5292 0 0 0 0 18.2635c-.0001.2749.0744.545.216.783a1.59 1.59 0 0 0 .5908.5732c.2454.1375.5238.2098.8072.2098h5.6003c2.219 0 3.8554-.9454 4.9813-2.7899l2.7337-4.5922L16.3935 9.99l4.3944 7.382h-5.8586ZM7.123 17.3694l-3.9083-.0009 5.8586-9.8421 2.9232 4.921-1.9572 3.2892c-.7478 1.1967-1.5972 1.6328-2.9163 1.6328z" />
        </svg>
        Nuxt
      </span>
    </div>
  </header>
</template>
