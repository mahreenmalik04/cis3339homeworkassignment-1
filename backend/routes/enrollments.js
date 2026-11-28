const express = require('express');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { isId } = require('../utils');

const router = express.Router();

router.get('/', async (_req, res) => {
  res.json(await Enrollment.find().sort({ enrolledAt: -1 }));
});

// POST /api/enrollments  { student: <student _id>, course: <course _id> }
router.post('/', async (req, res) => {
  const { student, course } = req.body ?? {};

  const fields = {};
  if (!isId(student)) fields.student = 'Select a student';
  if (!isId(course)) fields.course = 'Select a course';
  if (Object.keys(fields).length) {
    return res.status(400).json({ error: 'Select both a student and a course', fields });
  }

  // An enrollment may only reference an existing student and an existing course.
  const [studentExists, courseExists] = await Promise.all([
    Student.exists({ _id: student }),
    Course.exists({ _id: course }),
  ]);
  if (!studentExists) {
    return res.status(404).json({ error: 'Student not found', fields: { student: 'This student no longer exists' } });
  }
  if (!courseExists) {
    return res.status(404).json({ error: 'Course not found', fields: { course: 'This course no longer exists' } });
  }

  // Duplicates are rejected by the unique {student, course} index (see error handler -> 409).
  const enrollment = await Enrollment.create({ student, course });
  res.status(201).json({ message: 'Student enrolled successfully', enrollment });
});

router.delete('/:id', async (req, res) => {
  const enrollment = isId(req.params.id) ? await Enrollment.findByIdAndDelete(req.params.id) : null;
  if (!enrollment) return res.status(404).json({ error: 'Enrollment not found' });
  res.json({ message: 'Enrollment removed', enrollment });
});

module.exports = router;
