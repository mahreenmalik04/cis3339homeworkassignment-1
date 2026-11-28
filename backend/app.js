const fs = require('fs');
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');

const studentRoutes = require('./routes/students');
const courseRoutes = require('./routes/courses');
const enrollmentRoutes = require('./routes/enrollments');
const errorHandler = require('./errorHandler');

const DIST_DIR = path.join(__dirname, '..', 'frontend', 'dist');
const INDEX_FILE = path.join(DIST_DIR, 'index.html');

const app = express();
app.disable('x-powered-by');
app.use(express.json());

// ---- REST API ----
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found' }));

// ---- Vue production build ----
app.use(express.static(DIST_DIR));

// Single-page-app fallback: any other page request (e.g. a refresh on /courses)
// gets index.html so Vue Router can render the route instead of a 404.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (path.extname(req.path)) return next(); // missing asset such as /assets/x.js -> real 404
  if (!fs.existsSync(INDEX_FILE)) {
    return res.status(503).type('text/plain').send('The frontend has not been built yet. Run "npm run build" first.');
  }
  res.sendFile(INDEX_FILE);
});

app.use(errorHandler);

module.exports = app;
