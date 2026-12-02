<script setup lang="ts">
/**
 * What the page shows (the `about` slot), the code that draws the form in a drawer (the `code`
 * slot), the events the form has sent, newest first, each opening to its payload, and how to run the
 * starter. It's presentation for the demo and isn't needed to use Formie.
 */
import type { EventLogEntry } from '../lib/event-log';

// Server-rendered forms dispatch `formie:*` events on the page, and client-rendered ones report the
// form events of @verbb/formie-core.
defineProps<{ events: EventLogEntry[]; eventSource: 'page' | 'core' }>();
defineEmits<{ clearEvents: [] }>();
</script>

<template>
  <div class="space-y-8">
    <p class="text-slate-600">
      <slot name="about" />
    </p>

    <section>
      <h2 class="font-semibold">
        Code
      </h2>
      <p class="mt-1 text-slate-500">
        The files behind this page, as they run, and what Craft sends back.
      </p>
      <slot name="code" />
    </section>

    <section>
      <h2 class="font-semibold">
        Events
      </h2>
      <p v-if="eventSource === 'page'" class="mt-1 text-slate-500">
        What the form tells the app, through its <code>formie:*</code> events.
      </p>
      <p v-else class="mt-1 text-slate-500">
        What the form tells the app, through the form events of <code>@verbb/formie-core</code>.
      </p>

      <p v-if="!events.length" class="mt-3 text-slate-400">
        Nothing yet. Change a field or submit.
      </p>
      <template v-else>
        <div class="mt-3 flex items-center justify-between gap-3">
          <span class="text-slate-500">{{ events.length }} {{ events.length === 1 ? 'event' : 'events' }}</span>
          <button type="button" class="text-slate-500 underline-offset-2 hover:text-slate-900 hover:underline" @click="$emit('clearEvents')">
            Clear log
          </button>
        </div>

        <ol class="mt-2 space-y-1.5" aria-live="polite">
          <li v-for="entry in events" :key="entry.id">
            <details class="rounded-lg border border-slate-200 px-3 py-2">
              <summary class="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <span class="flex items-start justify-between gap-2">
                  <span class="min-w-0 truncate text-xs font-semibold text-slate-900">{{ entry.name }}</span>
                  <span class="shrink-0 text-[11px] text-slate-500">{{ entry.time }}</span>
                </span>
                <span class="block truncate text-[11px] text-slate-500">{{ entry.summary }}</span>
              </summary>
              <pre class="mt-2 max-h-64 overflow-auto rounded-md bg-slate-900 p-3 text-[11px] leading-4 text-slate-100">{{ entry.detail }}</pre>
            </details>
          </li>
        </ol>
      </template>
    </section>

    <section>
      <h2 class="font-semibold">
        Run it locally
      </h2>
      <p class="mt-1 text-slate-500">
        With the Craft site and packages installed as the README describes:
      </p>
      <pre class="mt-3 overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs leading-5 text-slate-700">npm run dev --prefix nuxt</pre>
    </section>
  </div>
</template>
