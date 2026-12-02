<script setup lang="ts">
/**
 * A labelled group of chips, one per choice the page offers, such as the form or the theme. A
 * choice kept in the URL's query string is a link, so it can be opened in a new tab, and a plain
 * click is handed to the app's router. A choice that only changes the view is a toggle button.
 * It's presentation for the starter, and isn't needed to use Formie.
 */
import { useId } from 'vue';

type Chip = { id: string; label: string; href?: string; hint?: string };

const props = defineProps<{
  label: string;
  options: Chip[];
  current: string;
  toHref?: (url: string) => string;
}>();
const emit = defineEmits<{ select: [id: string, href?: string] }>();

const labelId = useId();
const chipClass = [
  'rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-slate-300',
  'aria-[current=true]:border-indigo-300 aria-[current=true]:bg-indigo-50 aria-[current=true]:text-indigo-900',
  'aria-pressed:border-indigo-300 aria-pressed:bg-indigo-50 aria-pressed:text-indigo-900',
  'px-3 py-1.5 text-sm',
];

function linkFor(option: Chip): string {
  return props.toHref && option.href ? props.toHref(option.href) : option.href || '';
}
</script>

<template>
  <div role="group" :aria-labelledby="labelId">
    <p :id="labelId" class="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
      {{ label }}
    </p>
    <div class="flex flex-wrap gap-2">
      <template v-for="option in options" :key="option.id">
        <a
          v-if="option.href"
          :href="linkFor(option)"
          :title="option.hint"
          :aria-current="option.id === current ? 'true' : undefined"
          :class="chipClass"
          @click.prevent="emit('select', option.id, option.href)"
        >
          {{ option.label }}
        </a>
        <button
          v-else
          type="button"
          :title="option.hint"
          :aria-pressed="option.id === current"
          :class="chipClass"
          @click="emit('select', option.id)"
        >
          {{ option.label }}
        </button>
      </template>
    </div>
  </div>
</template>
