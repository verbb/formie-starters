<script setup lang="ts">
/**
 * The app's own input for single-line text fields in a client-rendered form. Formie keeps the value
 * and validates it, so the input only shows the value and reports changes through `setValue`.
 */
import type { FormieFieldComponentProps } from '@verbb/formie-vue';

defineProps<Pick<FormieFieldComponentProps, 'field' | 'value' | 'disabled' | 'setValue'>>();
</script>

<template>
  <input
    type="text"
    :value="typeof value === 'string' ? value : ''"
    :disabled="disabled"
    :placeholder="typeof field.input.placeholder === 'string' ? field.input.placeholder : undefined"
    class="starter-component-control"
    @input="setValue(($event.target as HTMLInputElement).value)"
  >
</template>
