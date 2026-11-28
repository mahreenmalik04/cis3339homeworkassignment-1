<script setup>
import AppNav from './components/AppNav.vue';
import ToastHost from './components/ToastHost.vue';
</script>

<template>
  <a class="skip-link" href="#main">Skip to main content</a>
  <div class="shell">
    <header class="shell__side">
      <RouterLink to="/students" class="brand">
        <span class="brand__mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
            <path d="M5 12l11-5 11 5-11 5z" />
            <path d="M10 15v5c0 2 12 2 12 0v-5" />
          </svg>
        </span>
        <span class="brand__text">Registrar</span>
      </RouterLink>
      <AppNav />
    </header>
    <main id="main" class="shell__main" tabindex="-1">
      <RouterView />
    </main>
  </div>
  <ToastHost />
</template>
