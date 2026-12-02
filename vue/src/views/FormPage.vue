<script setup lang="ts">
/**
 * One rendering mode: the form drawn by the matching example in `src/examples`, with pickers for the
 * form and theme, and an aside with the example's code, Craft's response and the form's events. Only
 * the example is needed to use Formie.
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { FormieVueEvent } from '@verbb/formie-vue';
import CodeDrawer from '../components/CodeDrawer.vue';
import StarterChips from '../components/StarterChips.vue';
import StarterPage from '../components/StarterPage.vue';
import GraphqlClientForm from '../examples/GraphqlClientForm.vue';
import GraphqlHtmlForm from '../examples/GraphqlHtmlForm.vue';
import RestClientForm from '../examples/RestClientForm.vue';
import RestHtmlForm from '../examples/RestHtmlForm.vue';
import { FORMS, THEMES, endpoint, graphqlEndpoint, resolveForm, resolveTheme, type DemoForm, type DemoTheme, type Mode, type Transport } from '../lib/demo-data';
import { createEventEntry, OBSERVED_FORMIE_EVENTS, type EventLogEntry } from '../lib/event-log';
import { toAppHref } from '../lib/routing';
import { requestGraphqlDefinitionEnvelopeResponse, requestGraphqlHtmlPayloadResponse, requestRestDefinitionEnvelope, requestRestHtmlPayload } from '../lib/server-payloads';
import { sources } from '../sources';

const props = defineProps<{ mode: Mode; transport: Transport; search: string }>();
const emit = defineEmits<{ navigate: [url: string] }>();

const transportLabels: Record<Transport, string> = { rest: 'REST', graphql: 'GraphQL' };

const eventLog = ref<EventLogEntry[]>([]);
const previewRef = ref<HTMLElement | null>(null);
const isClientRendered = computed(() => props.mode === 'client-rendered');
const params = computed(() => new URLSearchParams(props.search));
// Client-rendered mode always draws the single-page form with the app's own components, so it has
// no form or theme to choose.
const form = computed(() => isClientRendered.value ? FORMS[0] : resolveForm(params.value.get('example')));
const theme = computed(() => isClientRendered.value ? THEMES[0] : resolveTheme(params.value.get('scenario')));
const files = computed(() => sources[`${props.mode}:${props.transport}`]);

function buildUrl(item: DemoForm, itemTheme: DemoTheme): string {
  return `/${props.mode}/${props.transport}?example=${item.id}&scenario=${itemTheme.id}`;
}

const formChips = computed(() => FORMS.map((item) => ({ id: item.id, label: item.title, hint: item.summary, href: buildUrl(item, theme.value) })));
const themeChips = computed(() => THEMES.map((item) => ({ id: item.id, label: item.title, hint: item.summary, href: buildUrl(form.value, item) })));

// What Craft sends the example for this form, for the drawer's response entry. A new function for
// each form and theme has the drawer fetch it again.
const loadResponse = computed(() => {
  const handle = form.value.handle;
  const options = { ...theme.value.value };

  if (props.transport === 'rest') {
    return (): Promise<unknown> => isClientRendered.value ? requestRestDefinitionEnvelope(endpoint, handle) : requestRestHtmlPayload(endpoint, handle, options);
  }

  return (): Promise<unknown> => isClientRendered.value ? requestGraphqlDefinitionEnvelopeResponse(graphqlEndpoint, handle) : requestGraphqlHtmlPayloadResponse(graphqlEndpoint, handle, options);
});

function pushEvent(name: string, detail: unknown) {
  eventLog.value = [createEventEntry(name, detail), ...eventLog.value].slice(0, 40);
}

function onClientEvent(event: FormieVueEvent) {
  pushEvent(event.name, event.payload);
}

// A form Craft renders sends its `formie:*` events as DOM events, which bubble up to the preview. A
// client-rendered form reports them through its `event` emit instead.
let unbind: (() => void) | null = null;

watch([previewRef, () => form.value.id, () => theme.value.id], ([root]) => {
  unbind?.();
  unbind = null;
  eventLog.value = [];

  if (!root || isClientRendered.value) {
    return;
  }

  const handler = (event: Event) => pushEvent(event.type, (event as CustomEvent<unknown>).detail);
  OBSERVED_FORMIE_EVENTS.forEach((name) => root.addEventListener(name, handler));
  unbind = () => OBSERVED_FORMIE_EVENTS.forEach((name) => root.removeEventListener(name, handler));
}, { immediate: true });

onBeforeUnmount(() => unbind?.());
</script>

<template>
  <StarterPage :events="eventLog" @clear-events="eventLog = []">
    <div v-if="!isClientRendered" class="space-y-4">
      <StarterChips label="Form" :options="formChips" :current="form.id" :to-href="toAppHref" @select="(_id, href) => href && emit('navigate', href)" />
      <StarterChips label="Theme" :options="themeChips" :current="theme.id" :to-href="toAppHref" @select="(_id, href) => href && emit('navigate', href)" />
    </div>

    <h1 class="text-3xl font-semibold tracking-tight" :class="{ 'mt-8': !isClientRendered }">
      {{ form.title }}
    </h1>

    <!-- The key starts the example afresh for each form and theme. The custom styling theme's CSS is
         scoped to `data-scenario`. -->
    <div ref="previewRef" class="mt-6 rounded-xl border border-slate-200 bg-white p-5">
      <div :key="`${form.id}:${theme.id}`" class="demo-preview" :data-scenario="theme.id">
        <template v-if="isClientRendered">
          <RestClientForm v-if="transport === 'rest'" :form-handle="form.handle" @event="onClientEvent" />
          <GraphqlClientForm v-else :form-handle="form.handle" @event="onClientEvent" />
        </template>
        <template v-else>
          <RestHtmlForm v-if="transport === 'rest'" :form-handle="form.handle" :theme="theme.value" />
          <GraphqlHtmlForm v-else :form-handle="form.handle" :theme="theme.value" />
        </template>
      </div>
    </div>

    <template #about>
      <template v-if="isClientRendered">
        <code>&lt;FormieClientForm&gt;</code> loads the form’s definition over {{ transportLabels[transport] }} and draws it with the app’s own Vue components, so the app owns the markup and styling. This page always shows the Single-page form.
      </template>
      <template v-else>
        <code>useFormieHtml()</code> asks Craft over {{ transportLabels[transport] }} for the form’s HTML and mounts it with Formie’s own behaviour. {{ theme.summary }}
      </template>
    </template>

    <template #code>
      <CodeDrawer :title="`${form.title}, ${mode} over ${transportLabels[transport]}`" :files="files" :load-response="loadResponse" />
    </template>
  </StarterPage>
</template>
