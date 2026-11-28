<script setup>
import { computed, onMounted, ref } from 'vue';
import EnrollForm from '../components/EnrollForm.vue';
import RosterPanel from '../components/RosterPanel.vue';
import StateMessage from '../components/StateMessage.vue';
import { useStudentStore } from '../stores/students';
import { useCourseStore } from '../stores/courses';

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const ready = ref(false);

const loadError = computed(() => studentStore.error || courseStore.error);

async function load() {
  ready.value = false;
  await Promise.all([studentStore.fetchStudents(''), courseStore.fetchCourses()]);
  ready.value = true;
}

onMounted(load);
</script>

<template>
  <div>
    <div class="page-head">
      <h1>Enrollments</h1>
      <p>Enroll students in courses and see who is in each course.</p>
    </div>

    <StateMessage v-if="!ready" kind="loading" message="Loading students and courses…" />
    <StateMessage v-else-if="loadError" kind="error" :message="loadError">
      <button type="button" class="btn" @click="load">Try again</button>
    </StateMessage>
    <template v-else>
      <section class="panel" aria-labelledby="enroll-heading">
        <h2 id="enroll-heading">Enroll a student in a course</h2>
        <p v-if="!studentStore.count || !courseStore.count" class="notice">
          You need at least one student and one course first.
          <RouterLink v-if="!studentStore.count" to="/students">Add a student</RouterLink>
          <template v-if="!studentStore.count && !courseStore.count"> or </template>
          <RouterLink v-if="!courseStore.count" to="/courses">add a course</RouterLink>.
        </p>
        <EnrollForm />
      </section>

      <section class="panel" aria-labelledby="roster-heading">
        <h2 id="roster-heading">Students in a course</h2>
        <RosterPanel />
      </section>
    </template>
  </div>
</template>
