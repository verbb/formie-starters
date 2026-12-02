<script setup lang="ts">
/**
 * The app draws the form itself. Formie sends the form's definition over REST, and `<FormieClientForm>`
 * draws it with the app's own components where it has them and Formie's everywhere else, then
 * validates and submits it.
 */
import { computed } from 'vue';
import { FormieClientForm, type FormieDefinitionSource, type FormieVueEvent } from '@verbb/formie-vue';

import { endpoint } from './craft';
import ErrorSummary from './ErrorSummary.vue';
import Field from './Field.vue';
import TextField from './TextField.vue';

const props = defineProps<{ formHandle: string }>();
defineEmits<{ event: [event: FormieVueEvent] }>();

const source = computed((): FormieDefinitionSource => ({
  transport: 'rest',
  // The app is on another origin from Craft, so it sends no cookies and Craft answers it as a public
  // visitor.
  profile: 'cross-origin-public',
  endpoint: endpoint,
  formHandle: props.formHandle,
}));
const components = { Field, ErrorSummary };
const fieldComponents = { 'single-line-text': TextField };
</script>

<template>
  <FormieClientForm
    class-name="starter-component-form"
    :source="source"
    :components="components"
    :field-components="fieldComponents"
    @event="$emit('event', $event)"
  />
</template>
