<script setup>
import { useToastStore } from '../stores/toast';

const toastStore = useToastStore();
</script>

<template>
  <div class="toasts" aria-live="polite" aria-atomic="false">
    <div
      v-for="toast in toastStore.toasts"
      :key="toast.id"
      class="toast"
      :class="`toast--${toast.type}`"
      :role="toast.type === 'error' ? 'alert' : 'status'"
    >
      <p>{{ toast.message }}</p>
      <button type="button" class="toast__close" aria-label="Dismiss message" @click="toastStore.dismiss(toast.id)">
        &times;
      </button>
    </div>
  </div>
</template>
