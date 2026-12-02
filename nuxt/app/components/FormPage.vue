<script setup lang="ts">
/**
 * One rendering mode: the form drawn by the matching example in `app/examples`, with pickers for the
 * form and theme, and an aside with the example's code, Craft's response and the form's events. Only
 * the example is needed to use Formie.
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import ClientForm from '../examples/ClientForm.vue';
import GraphqlHtmlForm from '../examples/GraphqlHtmlForm.vue';
import RestHtmlForm from '../examples/RestHtmlForm.vue';
import { useCraft } from '../examples/craft';
import { THEMES, createForms, resolveForm, resolveTheme, type DemoForm, type DemoTheme, type Mode, type Transport } from '../lib/demo-data';
import { createEventEntry, OBSERVED_FORMIE_EVENTS, type EventLogEntry } from '../lib/event-log';
import { requestGraphqlDefinitionEnvelopeResponse, requestGraphqlHtmlPayloadResponse, requestRestDefinitionEnvelope, requestRestHtmlPayload } from '../lib/server-payloads';
import { sources } from '../lib/sources';
import CodeDrawer from './CodeDrawer.vue';
import StarterChips from './StarterChips.vue';
import StarterPage from './StarterPage.vue';

const props = defineProps<{ mode: Mode; transport: Transport }>();

const transportLabels: Record<Transport, string> = { rest: 'REST', graphql: 'GraphQL' };

const route = useRoute();
const config = useRuntimeConfig().public;
const { endpoint, graphqlEndpoint } = useCraft();
const forms = createForms({
  singlePage: String(config.formieSinglePageHandle || 'singlePage'),
  multiPage: String(config.formieMultiPageHandle || 'multiPage'),
  advanced: String(config.formieAdvancedHandle || 'advanced'),
});

const eventLog = ref<EventLogEntry[]>([]);
const previewRef = ref<HTMLElement | null>(null);
const isClientRendered = computed(() => props.mode === 'client-rendered');
// Client-rendered mode always draws the single-page form with the app's own markup, so it has no
// form or theme to choose.
const form = computed(() => isClientRendered.value ? forms[0] : resolveForm(forms, typeof route.query.example === 'string' ? route.query.example : null));
const theme = computed(() => isClientRendered.value ? THEMES[0] : resolveTheme(typeof route.query.scenario === 'string' ? route.query.scenario : null));
const files = computed(() => sources[`${props.mode}:${props.transport}`]);

function buildUrl(item: DemoForm, itemTheme: DemoTheme) {
  return { path: `/${props.mode}/${props.transport}`, query: { example: item.id, scenario: itemTheme.id } };
}

const formOptions = computed(() => forms.map((item) => ({ id: item.id, label: item.title, to: buildUrl(item, theme.value), current: item.id === form.value.id })));
const themeOptions = computed(() => THEMES.map((item) => ({ id: item.id, label: item.title, to: buildUrl(form.value, item), current: item.id === theme.value.id })));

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

function onClientEvent(event: { name: string; payload: unknown }) {
  pushEvent(event.name, event.payload);
}

// A form Craft renders sends its `formie:*` events as DOM events, which bubble up to the preview. The
// client-rendered form reports core's form events through its `event` emit instead.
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
  <StarterPage :events="eventLog" :event-source="isClientRendered ? 'core' : 'page'" @clear-events="eventLog = []">
    <div v-if="!isClientRendered" class="mb-8 space-y-4">
      <StarterChips label="Form" :options="formOptions" />
      <StarterChips label="Theme" :options="themeOptions" />
    </div>

    <h1 class="text-3xl font-semibold tracking-tight">
      {{ form.title }}
    </h1>

    <!-- The key starts the example afresh for each form and theme. The custom styling theme's CSS is
         scoped to `data-scenario`. -->
    <div ref="previewRef" class="mt-6 rounded-xl border border-slate-200 bg-white p-5">
      <div :key="`${form.id}:${theme.id}`" class="demo-preview" :data-scenario="theme.id">
        <ClientForm v-if="isClientRendered" :form-handle="form.handle" :transport="transport" @event="onClientEvent" />
        <RestHtmlForm v-else-if="transport === 'rest'" :form-handle="form.handle" :theme="theme.value" />
        <GraphqlHtmlForm v-else :form-handle="form.handle" :theme="theme.value" />
      </div>
    </div>

    <template #about>
      <template v-if="isClientRendered">
        <code>@verbb/formie-core</code> loads the form’s definition over {{ transportLabels[transport] }} and keeps its state, and the app draws every field with its own markup. This page always shows the Single-page form.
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
