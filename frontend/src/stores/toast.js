import { ref } from 'vue';
import { defineStore } from 'pinia';

export const useToastStore = defineStore('toast', () => {
  const toasts = ref([]);
  let nextId = 1;

  function dismiss(id) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  function push(message, type, timeout) {
    const id = nextId++;
    toasts.value.push({ id, message, type });
    setTimeout(() => dismiss(id), timeout);
  }

  const success = (message) => push(message, 'success', 4500);
  const error = (message) => push(message, 'error', 8000);

  return { toasts, success, error, dismiss };
});
