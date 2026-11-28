<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import SelectField from './SelectField.vue';
import StateMessage from './StateMessage.vue';
import { useCourseStore } from '../stores/courses';
import { useEnrollmentStore } from '../stores/enrollments';
import { useToastStore } from '../stores/toast';

const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();
const toastStore = useToastStore();

const selectedCourseId = ref('');
const removingId = ref('');

const selectedCourse = computed(() => courseStore.courses.find((c) => c.id === selectedCourseId.value));

watch(selectedCourseId, (id) => {
  if (id) enrollmentStore.loadRoster(id);
  else enrollmentStore.clearRoster();
});

onBeforeUnmount(() => enrollmentStore.clearRoster());

async function remove(student) {
  if (!window.confirm(`Remove ${student.name} from ${selectedCourse.value?.courseId}?`)) return;
  removingId.value = student.enrollmentId;
  try {
    await enrollmentStore.unenroll(student.enrollmentId);
    toastStore.success(`Removed ${student.name} from the course.`);
  } catch (e) {
    toastStore.error(e.message);
  } finally {
    removingId.value = '';
  }
}
</script>

<template>
  <div>
    <SelectField v-model="selectedCourseId" label="Course">
      <option value="">Select a course</option>
      <option v-for="course in courseStore.courses" :key="course.id" :value="course.id">
        {{ course.courseName }} ({{ course.courseId }})
      </option>
    </SelectField>

    <div class="roster" aria-live="polite">
      <StateMessage v-if="!selectedCourseId" kind="empty" message="Select a course to see who is enrolled." />
      <StateMessage v-else-if="enrollmentStore.loading" kind="loading" message="Loading roster…" />
      <StateMessage v-else-if="enrollmentStore.error" kind="error" :message="enrollmentStore.error">
        <button type="button" class="btn" @click="enrollmentStore.loadRoster(selectedCourseId)">Try again</button>
      </StateMessage>
      <StateMessage
        v-else-if="!enrollmentStore.roster.length"
        kind="empty"
        :message="`No students are enrolled in ${selectedCourse?.courseId ?? 'this course'} yet.`"
      />
      <template v-else>
        <p class="roster__count">
          {{ enrollmentStore.roster.length }}
          {{ enrollmentStore.roster.length === 1 ? 'student' : 'students' }} in {{ selectedCourse?.courseId }}
        </p>
        <div class="table-wrap">
          <table class="data">
            <caption class="sr-only">Students enrolled in {{ selectedCourse?.courseId }}</caption>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">ID</th>
                <th scope="col">Phone</th>
                <th scope="col">ZIP</th>
                <th scope="col"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="student in enrollmentStore.roster" :key="student.enrollmentId">
                <td data-label="Name">{{ student.name }}</td>
                <td data-label="ID">{{ student.studentId }}</td>
                <td data-label="Phone">{{ student.phone }}</td>
                <td data-label="ZIP">{{ student.zip }}</td>
                <td class="actions">
                  <button
                    type="button"
                    class="btn btn--small"
                    :disabled="removingId === student.enrollmentId"
                    :aria-label="`Remove ${student.name} from course`"
                    @click="remove(student)"
                  >
                    Unenroll
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </div>
  </div>
</template>
