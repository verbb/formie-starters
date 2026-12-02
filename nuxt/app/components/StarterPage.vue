<script setup lang="ts">
/**
 * Two columns: the demo, and an aside saying what the page shows, with the code that draws the form,
 * its events and how to run the starter. The `about` slot is the aside's opening sentence or two, and
 * the `code` slot holds the code drawer. It's presentation for the demo and isn't needed to use
 * Formie.
 */
import type { EventLogEntry } from '../lib/event-log';
import StarterAside from './StarterAside.vue';

defineProps<{ events: EventLogEntry[]; eventSource: 'page' | 'core' }>();
defineEmits<{ clearEvents: [] }>();
</script>

<template>
  <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
    <div class="min-w-0">
      <slot />
    </div>
    <aside class="min-w-0 text-sm lg:sticky lg:top-6 lg:self-start">
      <StarterAside
        :events="events"
        :event-source="eventSource"
        @clear-events="$emit('clearEvents')"
      >
        <template #about>
          <slot name="about" />
        </template>
        <template #code>
          <slot name="code" />
        </template>
      </StarterAside>
    </aside>
  </div>
</template>
