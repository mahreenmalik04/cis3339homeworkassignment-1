const express = require('express');
const Course = require('../models/Course');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { isId } = require('../utils');

const router = express.Router();

router.get('/', async (_req, res) => {
  const courses = await Course.find().sort({ courseId: 1 }).collation({ locale: 'en', numericOrdering: true });
  res.json(courses);
});

router.post('/', async (req, res) => {
  const { courseId, courseName } = req.body ?? {};
  const course = await Course.create({ courseId, courseName });
  res.status(201).json({ message: 'Course added successfully', course });
});

// GET /api/courses/:id/students -> the course and every student enrolled in it
router.get('/:id/students', async (req, res) => {
  const course = isId(req.params.id) ? await Course.findById(req.params.id) : null;
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const enrollments = await Enrollment.find({ course: course._id });
  const byStudent = new Map(enrollments.map((e) => [String(e.student), e]));
  const students = await Student.find({ _id: { $in: [...byStudent.keys()] } })
    .sort({ name: 1 })
    .collation({ locale: 'en' });

  res.json({
    course,
    students: students.map((s) => ({
      ...s.toJSON(),
      enrollmentId: String(byStudent.get(String(s._id)).id),
      enrolledAt: byStudent.get(String(s._id)).enrolledAt,
    })),
  });
});

router.delete('/:id', async (req, res) => {
  const course = isId(req.params.id) ? await Course.findByIdAndDelete(req.params.id) : null;
  if (!course) return res.status(404).json({ error: 'Course not found' });

  // Cascade: remove this course's enrollments.
  const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
  res.json({ message: 'Course deleted successfully', course, removedEnrollments: deletedCount });
});

module.exports = router;
