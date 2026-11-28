<script setup>
defineProps({
  courses: { type: Array, required: true },
  deletingId: { type: String, default: '' },
});
defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="data">
      <caption class="sr-only">Courses</caption>
      <thead>
        <tr>
          <th scope="col">Course ID</th>
          <th scope="col">Course name</th>
          <th scope="col"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="course in courses" :key="course.id">
          <td data-label="Course ID">{{ course.courseId }}</td>
          <td data-label="Course name">{{ course.courseName }}</td>
          <td class="actions">
            <button
              type="button"
              class="btn btn--danger btn--small"
              :disabled="deletingId === course.id"
              :aria-label="`Delete ${course.courseId}`"
              @click="$emit('delete', course)"
            >
              {{ deletingId === course.id ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
