import { ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '../api/http';

export const useEnrollmentStore = defineStore('enrollments', () => {
  const roster = ref([]); // students enrolled in the selected course
  const rosterCourseId = ref('');
  const loading = ref(false);
  const error = ref('');

  async function loadRoster(courseId) {
    rosterCourseId.value = courseId;
    loading.value = true;
    error.value = '';
    try {
      const data = await api.get(`/courses/${courseId}/students`);
      if (rosterCourseId.value !== courseId) return; // user picked another course meanwhile
      roster.value = data.students;
    } catch (e) {
      if (rosterCourseId.value !== courseId) return;
      roster.value = [];
      error.value = e.message;
    } finally {
      if (rosterCourseId.value === courseId) loading.value = false;
    }
  }

  function clearRoster() {
    rosterCourseId.value = '';
    roster.value = [];
    error.value = '';
    loading.value = false;
  }

  async function enroll(studentId, courseId) {
    const { enrollment } = await api.post('/enrollments', { student: studentId, course: courseId });
    // Keep an open roster in sync
    if (rosterCourseId.value === courseId) await loadRoster(courseId);
    return enrollment;
  }

  async function unenroll(enrollmentId) {
    await api.delete(`/enrollments/${enrollmentId}`);
    roster.value = roster.value.filter((s) => s.enrollmentId !== enrollmentId);
  }

  return { roster, rosterCourseId, loading, error, loadRoster, clearRoster, enroll, unenroll };
});
