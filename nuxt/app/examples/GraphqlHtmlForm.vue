<script setup lang="ts">
/**
 * Craft renders the form's HTML, asked for through its GraphQL API, and Formie's own script runs it in
 * the page, the same as on a Craft template. The app only gives it somewhere to go.
 */
import { useFormieHtml } from '@verbb/formie-vue';

import { useCraft } from './craft';
import type { FormTheme } from './themes';

const props = defineProps<{ formHandle: string; theme: FormTheme }>();

const { graphqlEndpoint } = useCraft();
const form = useFormieHtml({
  transport: 'graphql',
  // The app is on another origin from Craft, so it sends no cookies and Craft answers it as a
  // public visitor.
  profile: 'cross-origin-public',
  endpoint: graphqlEndpoint,
  formHandle: props.formHandle,
  ...props.theme,
});
const error = form.state.error;
</script>

<template>
  <p v-if="error" role="alert" class="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
    The form couldn’t load. {{ error.message }}
  </p>
  <!-- Formie mounts the form inside this element. -->
  <div :ref="form.rootRef" />
</template>
