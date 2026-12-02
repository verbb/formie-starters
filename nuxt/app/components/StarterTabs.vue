<script setup lang="ts">
/**
 * The starter's four rendering modes, as tabs above the demo. Each opens on its default form and
 * theme. It's presentation for the demo and isn't needed to use Formie.
 */
const props = defineProps<{
  mode: 'server-rendered' | 'client-rendered';
  transport: 'rest' | 'graphql';
}>();

const TABS = [
  {
    mode: 'server-rendered',
    transport: 'rest',
    label: 'Server-rendered REST',
    to: { path: '/server-rendered/rest', query: { example: 'single-page', scenario: 'html-default-theme' } },
  },
  {
    mode: 'server-rendered',
    transport: 'graphql',
    label: 'Server-rendered GraphQL',
    to: { path: '/server-rendered/graphql', query: { example: 'single-page', scenario: 'html-default-theme' } },
  },
  {
    mode: 'client-rendered',
    transport: 'rest',
    label: 'Client-rendered REST',
    to: { path: '/client-rendered/rest' },
  },
  {
    mode: 'client-rendered',
    transport: 'graphql',
    label: 'Client-rendered GraphQL',
    to: { path: '/client-rendered/graphql' },
  },
] as const;

function isCurrent(tab: (typeof TABS)[number]): boolean {
  return tab.mode === props.mode && tab.transport === props.transport;
}
</script>

<template>
  <nav aria-label="Rendering modes" class="mb-8 flex flex-wrap gap-x-6 border-b border-slate-200">
    <NuxtLink
      v-for="tab in TABS"
      :key="tab.label"
      :to="tab.to"
      :aria-current="isCurrent(tab) ? 'page' : undefined"
      class="-mb-px border-b-2 border-transparent pb-3 text-sm text-slate-500 hover:text-slate-900 aria-[current=page]:border-slate-900 aria-[current=page]:font-semibold aria-[current=page]:text-slate-900"
    >
      {{ tab.label }}
    </NuxtLink>
  </nav>
</template>
