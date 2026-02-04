const express = require('express');
const router = express.Router();
// --- UPDATED: Import new controller function ---
const { 
  getFacultyDashboard, 
  getClassDetails,
  submitAttendance // <-- ADDED THIS
} = require('../controllers/facultyController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes here are protected and for faculty only
router.use(protect);
router.use(authorize('faculty'));

// @route   GET /api/faculty/dashboard
// @desc    Get dashboard data for a logged-in faculty member
router.route('/dashboard').get(getFacultyDashboard);

// @route   GET /api/faculty/class/:id
// @desc    Get details (student roster) for a specific class
router.route('/class/:id').get(getClassDetails);

// --- NEW ROUTE ---
// @route   POST /api/faculty/attendance/:id
// @desc    Submit attendance for a new session
router.route('/attendance/:id').post(submitAttendance); // <-- ADDED THIS

module.exports = router;