<script setup>
defineProps({
  kind: { type: String, default: 'empty' }, // 'loading' | 'error' | 'empty'
  message: { type: String, required: true },
});
</script>

<template>
  <div class="state" :class="`state--${kind}`" :role="kind === 'error' ? 'alert' : 'status'">
    <span v-if="kind === 'loading'" class="spinner" aria-hidden="true"></span>
    <p>{{ message }}</p>
    <div v-if="$slots.default" class="state__action"><slot /></div>
  </div>
</template>
