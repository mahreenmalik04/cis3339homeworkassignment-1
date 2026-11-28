const express = require('express');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { isId, escapeRegex } = require('../utils');

const router = express.Router();

// GET /api/students?q=term  -> all students, or those whose name/ID contains the term
router.get('/', async (req, res) => {
  const q = String(req.query.q ?? '').trim().slice(0, 100);
  const filter = {};
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: pattern }, { studentId: pattern }];
  }
  const students = await Student.find(filter).sort({ name: 1, studentId: 1 }).collation({ locale: 'en' });
  res.json(students);
});

router.get('/:id', async (req, res) => {
  const student = isId(req.params.id) ? await Student.findById(req.params.id) : null;
  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json(student);
});

router.post('/', async (req, res) => {
  const { name, studentId, phone, zip } = req.body ?? {};
  // Validation and duplicate detection (unique index) are handled by the model + error handler.
  const student = await Student.create({ name, studentId, phone, zip });
  res.status(201).json({ message: 'Student added successfully', student });
});

router.delete('/:id', async (req, res) => {
  const student = isId(req.params.id) ? await Student.findByIdAndDelete(req.params.id) : null;
  if (!student) return res.status(404).json({ error: 'Student not found' });

  // Cascade: remove this student's enrollments.
  const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
  res.json({ message: 'Student deleted successfully', student, removedEnrollments: deletedCount });
});

module.exports = router;
