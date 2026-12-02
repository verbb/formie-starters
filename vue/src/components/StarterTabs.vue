<script setup lang="ts">
/**
 * The starter's rendering modes, as tabs above the demo. Each tab is a real link, so a mode can be
 * opened in a new tab, and a plain click is handed to the app's router. It's presentation for the
 * starter, and isn't needed to use Formie.
 */
defineProps<{ tabs: { id: string; label: string; href: string }[]; current: string; toHref: (url: string) => string }>();
defineEmits<{ select: [url: string] }>();
</script>

<template>
  <nav aria-label="Rendering modes" class="mb-8 flex flex-wrap gap-x-6 gap-y-2 border-b border-slate-200">
    <a
      v-for="tab in tabs"
      :key="tab.id"
      :href="toHref(tab.href)"
      :aria-current="tab.id === current ? 'page' : undefined"
      class="-mb-px border-b-2 border-transparent pb-3 text-sm text-slate-500 hover:text-slate-900 aria-[current=page]:border-slate-900 aria-[current=page]:font-semibold aria-[current=page]:text-slate-900"
      @click.prevent="$emit('select', tab.href)"
    >
      {{ tab.label }}
    </a>
  </nav>
</template>
