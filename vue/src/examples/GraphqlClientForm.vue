<script setup lang="ts">
/**
 * The app draws the form itself. Formie sends the form's definition through Craft's GraphQL API, and
 * `<FormieClientForm>` draws it with the app's own components where it has them and Formie's
 * everywhere else, then validates and submits it with GraphQL mutations.
 */
import { computed } from 'vue';
import { FormieClientForm, type FormieDefinitionSource, type FormieVueEvent } from '@verbb/formie-vue';

import { graphqlEndpoint } from './craft';
import ErrorSummary from './ErrorSummary.vue';
import Field from './Field.vue';
import TextField from './TextField.vue';

const props = defineProps<{ formHandle: string }>();
defineEmits<{ event: [event: FormieVueEvent] }>();

const source = computed((): FormieDefinitionSource => ({
  transport: 'graphql',
  // The app is on another origin from Craft, so it sends no cookies and Craft answers it as a public
  // visitor.
  profile: 'cross-origin-public',
  endpoint: graphqlEndpoint,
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
