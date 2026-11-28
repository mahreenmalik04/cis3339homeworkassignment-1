const mongoose = require('mongoose');

// Central JSON error handler: every failure returns { error, fields? } with a sensible status.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const fields = {};
    for (const [path, detail] of Object.entries(err.errors)) {
      fields[path] = detail.name === 'CastError' ? 'Invalid value' : detail.message;
    }
    const first = Object.values(fields)[0] || 'Validation failed';
    return res.status(400).json({ error: first, fields });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }

  if (err.code === 11000) {
    const keys = Object.keys(err.keyPattern || {});
    if (keys.includes('student') && keys.includes('course')) {
      return res.status(409).json({ error: 'This student is already enrolled in this course' });
    }
    if (keys.includes('studentId')) {
      return res.status(409).json({
        error: 'A student with this ID already exists',
        fields: { studentId: 'This student ID is already in use' },
      });
    }
    if (keys.includes('courseId')) {
      return res.status(409).json({
        error: 'A course with this ID already exists',
        fields: { courseId: 'This course ID is already in use' },
      });
    }
    return res.status(409).json({ error: 'This record already exists' });
  }

  if (err instanceof mongoose.Error.MongooseServerSelectionError || err.name === 'MongoNetworkError') {
    return res.status(503).json({ error: 'The database is unavailable. Please try again shortly.' });
  }

  console.error('Unexpected error:', err);
  res.status(500).json({ error: 'Internal server error' });
}

module.exports = errorHandler;
