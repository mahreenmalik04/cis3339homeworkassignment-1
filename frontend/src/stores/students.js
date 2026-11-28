import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { api } from '../api/http';

export const useStudentStore = defineStore('students', () => {
  const students = ref([]);
  const query = ref('');
  const loading = ref(false);
  const error = ref('');

  const count = computed(() => students.value.length);

  async function fetchStudents(term = '') {
    query.value = term.trim();
    loading.value = true;
    error.value = '';
    try {
      const qs = query.value ? `?q=${encodeURIComponent(query.value)}` : '';
      students.value = await api.get(`/students${qs}`);
    } catch (e) {
      students.value = [];
      error.value = e.message;
    } finally {
      loading.value = false;
    }
  }

  // add/delete let errors propagate so forms can show field-level messages
  async function addStudent(payload) {
    const { student } = await api.post('/students', payload);
    await fetchStudents(query.value);
    return student;
  }

  async function deleteStudent(id) {
    const result = await api.delete(`/students/${id}`);
    students.value = students.value.filter((s) => s.id !== id);
    return result;
  }

  return { students, query, loading, error, count, fetchStudents, addStudent, deleteStudent };
});
