<script setup>
import { onMounted, ref } from 'vue';
import CourseForm from '../components/CourseForm.vue';
import CourseTable from '../components/CourseTable.vue';
import StateMessage from '../components/StateMessage.vue';
import { useCourseStore } from '../stores/courses';
import { useToastStore } from '../stores/toast';

const courseStore = useCourseStore();
const toastStore = useToastStore();
const deletingId = ref('');

onMounted(() => courseStore.fetchCourses());

async function removeCourse(course) {
  const ok = window.confirm(`Delete ${course.courseId}? Its enrollments will be removed too.`);
  if (!ok) return;

  deletingId.value = course.id;
  try {
    const result = await courseStore.deleteCourse(course.id);
    const extra = result.removedEnrollments ? ` ${result.removedEnrollments} enrollment(s) removed.` : '';
    toastStore.success(`Deleted ${course.courseId}.${extra}`);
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
      <h1>Courses</h1>
      <p>Keep the course catalog up to date.</p>
    </div>

    <section class="panel" aria-labelledby="add-course-heading">
      <h2 id="add-course-heading">Add a course</h2>
      <CourseForm />
    </section>

    <section class="panel" aria-labelledby="course-list-heading">
      <h2 id="course-list-heading">
        All courses
        <span v-if="!courseStore.loading && !courseStore.error" class="count">{{ courseStore.count }}</span>
      </h2>
      <StateMessage v-if="courseStore.loading" kind="loading" message="Loading courses…" />
      <StateMessage v-else-if="courseStore.error" kind="error" :message="courseStore.error">
        <button type="button" class="btn" @click="courseStore.fetchCourses()">Try again</button>
      </StateMessage>
      <StateMessage v-else-if="!courseStore.courses.length" kind="empty" message="No courses yet. Add the first one above." />
      <CourseTable v-else :courses="courseStore.courses" :deleting-id="deletingId" @delete="removeCourse" />
    </section>
  </div>
</template>
