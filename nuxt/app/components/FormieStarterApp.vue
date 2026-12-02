<script setup lang="ts">
/**
 * The page around each demo: the shared header, the rendering modes as tabs, then the REST or
 * GraphQL demo, and the footer. The shell is presentation and isn't needed to use Formie. The
 * Formie code is in `app/examples`, which `FormPage.vue` mounts.
 */
import StarterFooter from './StarterFooter.vue';
import StarterHeader from './StarterHeader.vue';
import FormPage from './FormPage.vue';
import StarterTabs from './StarterTabs.vue';

defineProps<{
  mode: 'server-rendered' | 'client-rendered';
  transport: 'rest' | 'graphql';
}>();
</script>

<template>
  <StarterHeader />

  <main class="mx-auto max-w-5xl px-6 py-10">
    <StarterTabs :mode="mode" :transport="transport" />
    <FormPage :key="`${mode}:${transport}`" :mode="mode" :transport="transport" />
  </main>

  <StarterFooter />
</template>
