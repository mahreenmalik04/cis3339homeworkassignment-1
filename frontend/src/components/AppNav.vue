<script setup>
const links = [
  { to: '/students', label: 'Students' },
  { to: '/courses', label: 'Courses' },
  { to: '/enrollments', label: 'Enrollments' },
];
</script>

<template>
  <nav class="nav" aria-label="Main">
    <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="nav__link">
      {{ link.label }}
    </RouterLink>
  </nav>
</template>
