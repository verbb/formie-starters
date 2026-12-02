<script setup lang="ts">
/** The app's own list of the form's errors, shown above the form after a failed submit. */
import type { FormieErrorSummaryProps } from '@verbb/formie-vue';

defineProps<FormieErrorSummaryProps>();
</script>

<template>
  <div v-if="errors.length" class="formie-vue-errors" role="alert">
    <ul>
      <li v-for="(error, index) in errors" :key="`${index}:${error}`">{{ error }}</li>
    </ul>
  </div>
</template>
