<script setup>
import { reactive, ref } from 'vue';
import FormField from './FormField.vue';
import { useStudentStore } from '../stores/students';
import { useToastStore } from '../stores/toast';

const studentStore = useStudentStore();
const toastStore = useToastStore();

const form = reactive({ name: '', studentId: '', phone: '', zip: '' });
const errors = reactive({ name: '', studentId: '', phone: '', zip: '' });
const formError = ref('');
const submitting = ref(false);

function clearErrors() {
  Object.keys(errors).forEach((key) => (errors[key] = ''));
  formError.value = '';
}

function validate() {
  clearErrors();
  if (!form.name.trim()) errors.name = 'Enter the student\'s name.';
  if (!form.studentId.trim()) errors.studentId = 'Enter a student ID.';
  else if (!/^[A-Za-z0-9-]{1,20}$/.test(form.studentId.trim()))
    errors.studentId = 'Use only letters, numbers, and hyphens.';
  if (!form.phone.trim()) errors.phone = 'Enter a phone number.';
  else if (!/^[0-9+()\-.\s]{7,20}$/.test(form.phone.trim())) errors.phone = 'Enter a valid phone number, such as 555-123-4567.';
  if (!form.zip.trim()) errors.zip = 'Enter a ZIP code.';
  else if (!/^\d{5}(-\d{4})?$/.test(form.zip.trim())) errors.zip = 'Enter a 5-digit ZIP code, such as 77004.';
  return !Object.values(errors).some(Boolean);
}

async function submit() {
  if (!validate()) return;
  submitting.value = true;
  try {
    const student = await studentStore.addStudent({
      name: form.name.trim(),
      studentId: form.studentId.trim(),
      phone: form.phone.trim(),
      zip: form.zip.trim(),
    });
    toastStore.success(`Added ${student.name} (ID ${student.studentId}).`);
    Object.assign(form, { name: '', studentId: '', phone: '', zip: '' });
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
      <FormField v-model="form.name" label="Name" required autocomplete="off" :error="errors.name" />
      <FormField v-model="form.studentId" label="Student ID" required autocomplete="off" :error="errors.studentId" />
      <FormField v-model="form.phone" label="Phone" type="tel" required autocomplete="off" hint="Example: 555-123-4567" :error="errors.phone" />
      <FormField v-model="form.zip" label="ZIP code" required inputmode="numeric" autocomplete="off" :error="errors.zip" />
    </div>
    <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
    <div class="form-actions">
      <button type="submit" class="btn btn--primary" :disabled="submitting">
        {{ submitting ? 'Adding…' : 'Add student' }}
      </button>
    </div>
  </form>
</template>
