<script setup>
import { reactive, ref } from 'vue';
import FormField from './FormField.vue';
import { useCourseStore } from '../stores/courses';
import { useToastStore } from '../stores/toast';

const courseStore = useCourseStore();
const toastStore = useToastStore();

const form = reactive({ courseId: '', courseName: '' });
const errors = reactive({ courseId: '', courseName: '' });
const formError = ref('');
const submitting = ref(false);

function validate() {
  errors.courseId = '';
  errors.courseName = '';
  formError.value = '';
  if (!form.courseId.trim()) errors.courseId = 'Enter a course ID.';
  else if (!/^[A-Za-z0-9][A-Za-z0-9 _.-]{0,19}$/.test(form.courseId.trim()))
    errors.courseId = 'Use letters, numbers, spaces, and - _ . (up to 20 characters).';
  if (!form.courseName.trim()) errors.courseName = 'Enter a course name.';
  else if (form.courseName.trim().length > 120) errors.courseName = 'Keep the name to 120 characters or fewer.';
  return !errors.courseId && !errors.courseName;
}

async function submit() {
  if (!validate()) return;
  submitting.value = true;
  try {
    const course = await courseStore.addCourse({
      courseId: form.courseId.trim(),
      courseName: form.courseName.trim(),
    });
    toastStore.success(`Added ${course.courseId}: ${course.courseName}.`);
    form.courseId = '';
    form.courseName = '';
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
      <FormField v-model="form.courseId" label="Course ID" required autocomplete="off" hint="Example: CIS 3339" :error="errors.courseId" />
      <FormField v-model="form.courseName" label="Course name" required autocomplete="off" :error="errors.courseName" />
    </div>
    <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
    <div class="form-actions">
      <button type="submit" class="btn btn--primary" :disabled="submitting">
        {{ submitting ? 'Adding…' : 'Add course' }}
      </button>
    </div>
  </form>
</template>
