import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { api } from '../api/http';

export const useCourseStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);
  const error = ref('');

  const count = computed(() => courses.value.length);

  async function fetchCourses() {
    loading.value = true;
    error.value = '';
    try {
      courses.value = await api.get('/courses');
    } catch (e) {
      courses.value = [];
      error.value = e.message;
    } finally {
      loading.value = false;
    }
  }

  async function addCourse(payload) {
    const { course } = await api.post('/courses', payload);
    await fetchCourses();
    return course;
  }

  async function deleteCourse(id) {
    const result = await api.delete(`/courses/${id}`);
    courses.value = courses.value.filter((c) => c.id !== id);
    return result;
  }

  return { courses, loading, error, count, fetchCourses, addCourse, deleteCourse };
});
