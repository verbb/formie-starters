<script setup lang="ts">
/**
 * The app's own wrapper for every field in a client-rendered form. Formie's input for the field, or
 * the app's own where it has one, arrives in the default slot.
 */
import { computed } from 'vue';
import type { FormieFieldProps } from '@verbb/formie-vue';

const props = defineProps<Pick<FormieFieldProps, 'field' | 'errors'>>();

// A Name field's first and last name are fields of their own, drawn inside the Name field's card.
const isSubfield = computed(() => props.field.type === 'name-first' || props.field.type === 'name-last');
</script>

<template>
  <div :class="isSubfield ? 'starter-component-subfield' : 'starter-component-card'">
    <label v-if="field.label" :class="isSubfield ? 'starter-component-subfield-label' : 'starter-component-label'">{{ field.label }}</label>
    <p v-if="field.instructions && !isSubfield" class="starter-component-help">{{ field.instructions }}</p>

    <div class="starter-component-injected-control grid gap-2 text-slate-900">
      <slot />
    </div>

    <ul v-if="errors.length" class="grid gap-1 text-sm text-red-600">
      <li v-for="(error, index) in errors" :key="`${index}:${error}`">{{ error }}</li>
    </ul>
  </div>
</template>
