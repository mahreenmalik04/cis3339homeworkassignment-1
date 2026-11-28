<script setup>
import { ref } from 'vue';
import FormField from './FormField.vue';
import { useStudentStore } from '../stores/students';

const studentStore = useStudentStore();
const term = ref('');

function search() {
  studentStore.fetchStudents(term.value);
}

function clear() {
  term.value = '';
  studentStore.fetchStudents('');
}
</script>

<template>
  <form role="search" novalidate @submit.prevent="search">
    <FormField v-model="term" label="Student name or ID" type="search" autocomplete="off" hint="Partial matches work. Leave blank to see everyone." />
    <div class="form-actions">
      <button type="submit" class="btn btn--primary" :disabled="studentStore.loading">Search</button>
      <button v-if="studentStore.query" type="button" class="btn" @click="clear">Clear search</button>
    </div>
  </form>
</template>
