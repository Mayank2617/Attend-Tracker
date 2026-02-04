# AttendTrack — AI-Powered Attendance Management

Short, focused repository README. This repo contains the frontend and backend for AttendTrack. The AI/recognition code (local Python notebooks and scripts) is kept out of this repo and is not referenced here.

## Key Features
- User authentication (JWT-based backend)
- Role-based UIs: Faculty / HOD / Students
- Faculty attendance sessions (start/stop sessions, real-time marking) — see [`AttendanceSession`](attendence-system-frontend/src/pages/faculty/AttendanceSession.tsx)
- Class roster management and student listing — see [`ClassRoster`](attendence-system-frontend/src/pages/faculty/ClassRoster.tsx)
- Dashboards for Faculty and HOD with stats & charts — see [`FacultyDashboard`](attendence-system-frontend/src/pages/faculty/FacultyDashboard.tsx) and [`HODDashboard`](attendence-system-frontend/src/pages/hod/HODDashboard.tsx)
- Student profile photo upload (used for face enrollment) with server-side validation and storage
- Exportable attendance records (CSV export from server)
- Responsive public pages (home, register, auth) — see [`Home`](attendence-system-frontend/src/pages/Home.tsx) and [`Register`](attendence-system-frontend/src/pages/Register.tsx)

## Tech Stack
- Frontend: React + TypeScript + Vite + Tailwind CSS
  - Config & metadata: [attendence-system-frontend/package.json](attendence-system-frontend/package.json) · [attendence-system-frontend/README.md](attendence-system-frontend/README.md)
  - Public layout components: [`PublicNavbar`](attendence-system-frontend/src/components/PublicNavbar.tsx), [`PublicFooter`](attendence-system-frontend/src/components/PublicFooter.tsx)
- Backend: Node.js + Express + MongoDB (Mongoose)
  - Start scripts & deps: [attendence-system-backend/package.json](attendence-system-backend/package.json)
  - Main server file: [attendence-system-backend/server.js](attendence-system-backend/server.js)

## Quick Start

Backend
```sh
cd attendence-system-backend
npm install
# copy .env.example -> .env and set DB/SECRET values
npm run dev    # uses nodemon
# or: npm start
```

Frontend
```sh
cd attendence-system-frontend
npm install
npm run dev
# open http://localhost:5173 (or port shown by Vite)
```

## Uploads & File Rules
- Upload middleware validates MIME and size. See [`upload`](attendence-system-backend/middleware/uploadMiddleware.js) and controller handler [`uploadFace`](attendence-system-backend/controllers/studentController.js).
- Expected upload field name: `profileImage`.
- Allowed file types: jpeg/jpg/png/gif; max size enforced in middleware.
- Uploaded files stored under `attendence-system-backend/uploads/` (check the uploads folder).

## Important Files & Symbols
- Backend
  - [attendence-system-backend/package.json](attendence-system-backend/package.json)
  - [attendence-system-backend/server.js](attendence-system-backend/server.js)
  - [`uploadFace`](attendence-system-backend/controllers/studentController.js) · [attendence-system-backend/controllers/studentController.js](attendence-system-backend/controllers/studentController.js)
  - [`upload`](attendence-system-backend/middleware/uploadMiddleware.js) · [attendence-system-backend/middleware/uploadMiddleware.js](attendence-system-backend/middleware/uploadMiddleware.js)
  - [attendence-system-backend/uploads/](attendence-system-backend/uploads/)
  - [attendence-system-backend/models/](attendence-system-backend/models/)
  - [attendence-system-backend/routes/](attendence-system-backend/routes/)
- Frontend
  - [attendence-system-frontend/package.json](attendence-system-frontend/package.json)
  - [attendence-system-frontend/README.md](attendence-system-frontend/README.md)
  - [`Home`](attendence-system-frontend/src/pages/Home.tsx) · [attendence-system-frontend/src/pages/Home.tsx](attendence-system-frontend/src/pages/Home.tsx)
  - [`ClassRoster`](attendence-system-frontend/src/pages/faculty/ClassRoster.tsx) · [attendence-system-frontend/src/pages/faculty/ClassRoster.tsx](attendence-system-frontend/src/pages/faculty/ClassRoster.tsx)
  - [`AttendanceSession`](attendence-system-frontend/src/pages/faculty/AttendanceSession.tsx) · [attendence-system-frontend/src/pages/faculty/AttendanceSession.tsx](attendence-system-frontend/src/pages/faculty/AttendanceSession.tsx)
  - [`FacultyDashboard`](attendence-system-frontend/src/pages/faculty/FacultyDashboard.tsx) · [attendence-system-frontend/src/pages/faculty/FacultyDashboard.tsx](attendence-system-frontend/src/pages/faculty/FacultyDashboard.tsx)
  - [`HODDashboard`](attendence-system-frontend/src/pages/hod/HODDashboard.tsx) · [attendence-system-frontend/src/pages/hod/HODDashboard.tsx](attendence-system-frontend/src/pages/hod/HODDashboard.tsx)
  - [`Register`](attendence-system-frontend/src/pages/Register.tsx) · [attendence-system-frontend/src/pages/Register.tsx](attendence-system-frontend/src/pages/Register.tsx)
  - [`PublicNavbar`](attendence-system-frontend/src/components/PublicNavbar.tsx) · [attendence-system-frontend/src/components/PublicNavbar.tsx](attendence-system-frontend/src/components/PublicNavbar.tsx)
  - [`PublicFooter`](attendence-system-frontend/src/components/PublicFooter.tsx) · [attendence-system-frontend/src/components/PublicFooter.tsx](attendence-system-frontend/src/components/PublicFooter.tsx)

## Troubleshooting
- File upload errors: confirm `profileImage` is used in FormData and file meets type/size constraints; see the backend upload middleware.
- Auth errors: ensure .env has correct JWT secret and the frontend passes Authorization headers for protected endpoints.
- Frontend dev server: check the port in Vite output and update backend CORS origins if needed.

## Contributing
- Fork → branch → PR.
- Keep frontend/backend changes isolated and add tests when possible.
- Add or update docs in this README or the relevant subfolder README.

## License
Add your chosen license (e.g., MIT) in a LICENSE file.
