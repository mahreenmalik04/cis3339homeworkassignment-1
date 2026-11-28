# CIS 3339 Homework 1: Student Management System

A full-stack application for managing students, courses, and enrollments.

- **Frontend:** Vue 3 (Composition API, `<script setup>`), Vue Router, Pinia, built with Vite
- **Backend:** Node.js + Express 5 REST API
- **Database:** MongoDB (Mongoose), running locally

Express serves the compiled Vue app, so the whole application runs from one URL.

## Required software

| Software | Version |
| --- | --- |
| Node.js and npm | Node 18.18 or newer (20 LTS recommended) |
| MongoDB Community Edition | 6.0 or newer, running locally on the default port 27017 |
| A modern web browser | Current Chrome, Edge, Firefox, or Safari |

No MongoDB Atlas account, database credentials, or manual database setup is needed.

## Environment variables

The real `.env` file is committed to the repository (as the assignment requires). It contains no secrets.

| Variable | Value in `.env` | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/cis3339_homework1` | Local MongoDB connection string |
| `PORT` | `3000` | Port the Express server listens on |

## Start MongoDB Community Edition

Start the local MongoDB service before starting the app. Use the command for your system:

- **Windows** (installed as a service, which is the default): open *Services* and start **MongoDB Server**, or run in an administrator terminal:
  ```bash
  net start MongoDB
  ```
- **macOS** (Homebrew):
  ```bash
  brew services start mongodb-community
  ```
- **Linux** (systemd):
  ```bash
  sudo systemctl start mongod
  ```

The database `cis3339_homework1` does not need to exist. The app creates its collections and indexes automatically at startup.

## Install, build, and run

From the project root:

```bash
npm install      # installs root, backend/, and frontend/ dependencies
npm run build    # builds the Vue production assets into frontend/dist
npm start        # starts Express on http://localhost:3000
```

Then open **http://localhost:3000** in your browser.

Refreshing any page (for example `/courses`) works, because Express falls back to `index.html` for non-API routes and Vue Router renders the view.

## Development mode (optional)

Run these in two terminals for hot reloading:

```bash
npm run dev:backend    # Express API on http://localhost:3000
npm run dev:frontend   # Vite dev server on http://localhost:5173 (proxies /api to Express)
```

## Features

- **Students:** add (name, student ID, phone, ZIP), search by name or ID, view, delete
- **Courses:** add (course ID, course name), list, delete
- **Enrollments:** pick an existing student and course to enroll, pick a course to list its enrolled students (and unenroll)
- Validation on both the client and the server, with field-level error messages
- Duplicate student IDs, course IDs, and enrollments are rejected (unique MongoDB indexes, case-insensitive for IDs)
- Deleting a student removes their enrollments; deleting a course removes its enrollments
- Loading, empty, error, and success feedback; responsive layout; keyboard accessible with labelled controls

## REST API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/students?q=` | List students; `q` filters by name or ID (partial, case-insensitive) |
| POST | `/api/students` | Add a student: `{ name, studentId, phone, zip }` |
| DELETE | `/api/students/:id` | Delete a student and their enrollments |
| GET | `/api/courses` | List courses |
| POST | `/api/courses` | Add a course: `{ courseId, courseName }` |
| DELETE | `/api/courses/:id` | Delete a course and its enrollments |
| GET | `/api/courses/:id/students` | A course and the students enrolled in it |
| POST | `/api/enrollments` | Enroll: `{ student, course }` (MongoDB `_id` values, returned as `id`) |
| DELETE | `/api/enrollments/:id` | Remove a single enrollment |
| GET | `/api/health` | Server and database status |

Status codes: `201` created, `400` validation error, `404` not found, `409` duplicate, `503` database unavailable, `500` unexpected error. Error bodies look like `{ "error": "...", "fields": { "studentId": "..." } }`.

## Project structure

```
.env                      Local MongoDB configuration (committed)
package.json              Root scripts: build, start, dev
backend/
  server.js               Loads .env, connects to MongoDB, creates indexes, starts Express
  app.js                  Express app: API routes, static Vue build, SPA fallback
  errorHandler.js         Maps validation, duplicate, and database errors to JSON responses
  models/                 Mongoose schemas: Student, Course, Enrollment
  routes/                 students, courses, enrollments
frontend/
  src/
    main.js, App.vue      App entry and layout shell
    router/               Vue Router routes
    stores/               Pinia stores: students, courses, enrollments, toast
    api/http.js           fetch wrapper with error handling
    components/           Reusable forms, tables, fields, and state messages
    views/                Students, Courses, Enrollments, NotFound
    assets/main.css       Styles
```

## Data model

- **Student:** `name`, `studentId` (unique), `phone`, `zip`
- **Course:** `courseId` (unique), `courseName`
- **Enrollment:** `student` (ref), `course` (ref), `enrolledAt`; unique on `{ student, course }`

At startup the server calls `Model.init()` for each model, which creates the collections and indexes on an empty or nonexistent database. No seed, import, or migration step is needed.

## Troubleshooting

- **"Could not connect to MongoDB"**: start the MongoDB service (see above) and confirm `.env` has `MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1`.
- **"The frontend has not been built yet"**: run `npm run build`, then `npm start`.
- **Port already in use**: stop the other process or change `PORT` in `.env`.
