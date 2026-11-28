<script setup>
import { reactive, ref } from 'vue';
import SelectField from './SelectField.vue';
import { useStudentStore } from '../stores/students';
import { useCourseStore } from '../stores/courses';
import { useEnrollmentStore } from '../stores/enrollments';
import { useToastStore } from '../stores/toast';

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();
const toastStore = useToastStore();

const form = reactive({ student: '', course: '' });
const errors = reactive({ student: '', course: '' });
const formError = ref('');
const submitting = ref(false);

async function submit() {
  errors.student = form.student ? '' : 'Select a student.';
  errors.course = form.course ? '' : 'Select a course.';
  formError.value = '';
  if (errors.student || errors.course) return;

  const student = studentStore.students.find((s) => s.id === form.student);
  const course = courseStore.courses.find((c) => c.id === form.course);

  submitting.value = true;
  try {
    await enrollmentStore.enroll(form.student, form.course);
    toastStore.success(`Enrolled ${student?.name ?? 'student'} in ${course?.courseId ?? 'course'}.`);
    form.student = '';
    form.course = '';
  } catch (e) {
    for (const [field, message] of Object.entries(e.fields ?? {})) {
      if (field in errors) errors[field] = message;
    }
    formError.value = e.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form novalidate @submit.prevent="submit">
    <div class="form-grid">
      <SelectField v-model="form.student" label="Student" required :error="errors.student">
        <option value="" disabled>Select a student</option>
        <option v-for="student in studentStore.students" :key="student.id" :value="student.id">
          {{ student.name }} ({{ student.studentId }})
        </option>
      </SelectField>
      <SelectField v-model="form.course" label="Course" required :error="errors.course">
        <option value="" disabled>Select a course</option>
        <option v-for="course in courseStore.courses" :key="course.id" :value="course.id">
          {{ course.courseName }} ({{ course.courseId }})
        </option>
      </SelectField>
    </div>
    <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
    <div class="form-actions">
      <button type="submit" class="btn btn--primary" :disabled="submitting">
        {{ submitting ? 'Enrolling…' : 'Enroll student' }}
      </button>
    </div>
  </form>
</template>
