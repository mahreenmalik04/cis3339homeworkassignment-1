<script setup>
import { onMounted, ref } from 'vue';
import StudentForm from '../components/StudentForm.vue';
import StudentSearchForm from '../components/StudentSearchForm.vue';
import StudentTable from '../components/StudentTable.vue';
import StateMessage from '../components/StateMessage.vue';
import { useStudentStore } from '../stores/students';
import { useToastStore } from '../stores/toast';

const studentStore = useStudentStore();
const toastStore = useToastStore();
const deletingId = ref('');

onMounted(() => studentStore.fetchStudents(''));

async function removeStudent(student) {
  const ok = window.confirm(
    `Delete ${student.name} (ID ${student.studentId})? Their course enrollments will be removed too.`
  );
  if (!ok) return;

  deletingId.value = student.id;
  try {
    const result = await studentStore.deleteStudent(student.id);
    const extra = result.removedEnrollments ? ` ${result.removedEnrollments} enrollment(s) removed.` : '';
    toastStore.success(`Deleted ${student.name}.${extra}`);
  } catch (e) {
    toastStore.error(e.message);
  } finally {
    deletingId.value = '';
  }
}
</script>

<template>
  <div>
    <div class="page-head">
      <h1>Students</h1>
      <p>Find a student, add a new one, or remove a record.</p>
    </div>

    <div class="split">
      <section class="panel" aria-labelledby="search-heading">
        <h2 id="search-heading">Search for a student</h2>
        <StudentSearchForm />
      </section>
      <section class="panel" aria-labelledby="add-heading">
        <h2 id="add-heading">Add a student</h2>
        <StudentForm />
      </section>
    </div>

    <section class="panel" aria-labelledby="results-heading">
      <h2 id="results-heading">
        {{ studentStore.query ? `Results for "${studentStore.query}"` : 'All students' }}
        <span v-if="!studentStore.loading && !studentStore.error" class="count">{{ studentStore.count }}</span>
      </h2>
      <StateMessage v-if="studentStore.loading" kind="loading" message="Loading students…" />
      <StateMessage v-else-if="studentStore.error" kind="error" :message="studentStore.error">
        <button type="button" class="btn" @click="studentStore.fetchStudents(studentStore.query)">Try again</button>
      </StateMessage>
      <StateMessage
        v-else-if="!studentStore.students.length"
        kind="empty"
        :message="studentStore.query ? 'No student matches that search.' : 'No students yet. Add the first one above.'"
      />
      <StudentTable v-else :students="studentStore.students" :deleting-id="deletingId" @delete="removeStudent" />
    </section>
  </div>
</template>
