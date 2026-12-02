<script setup lang="ts">
/**
 * A labelled group of chips that each open the page with different query parameters, such as the
 * form or theme to show. They're links, so every example has its own URL. It's presentation for
 * the demo and isn't needed to use Formie.
 */
import { useId } from 'vue';
import { useRouter, type RouteLocationRaw } from 'vue-router';

defineProps<{
  label: string;
  options: Array<{ id: string; label: string; to: RouteLocationRaw; current: boolean }>;
}>();

const router = useRouter();
const labelId = useId();
</script>

<template>
  <div role="group" :aria-labelledby="labelId">
    <p :id="labelId" class="mb-2 text-xs font-medium tracking-wide text-slate-500 uppercase">
      {{ label }}
    </p>
    <div class="flex flex-wrap gap-2">
      <a
        v-for="option in options"
        :key="option.id"
        :href="router.resolve(option.to).href"
        :aria-current="option.current ? 'true' : undefined"
        class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 hover:border-slate-300 aria-[current=true]:border-indigo-300 aria-[current=true]:bg-indigo-50 aria-[current=true]:text-indigo-900"
        @click.prevent="router.push(option.to)"
      >
        {{ option.label }}
      </a>
    </div>
  </div>
</template>
