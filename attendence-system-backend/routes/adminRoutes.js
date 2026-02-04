const express = require('express');
const router = express.Router();

// --- FIX: Importing the new, correct function names ---
const {
  getHODDashboard,
  getFacultyList,
  createSemester,
  getCourses,
  deleteCourse
} = require('../controllers/adminController');
// -----------------------------------------------------

const { protect, authorize } = require('../middleware/authMiddleware');

// All routes in this file are protected and require 'admin' role
router.use(protect);
router.use(authorize('admin'));

// @route   GET /api/admin/dashboard
// --- FIX: Using the new function name ---
router.route('/dashboard').get(getHODDashboard);

// @route   GET /api/admin/faculty
// @desc    Get all faculty in HOD's department
// --- FIX: Using the new function name ---
router.route('/faculty').get(getFacultyList);

// @route   POST /api/admin/create-semester
// @desc    Create all courses for a new semester
router.route('/create-semester').post(createSemester);

// @route   GET /api/admin/courses
// @desc    Get all courses in HOD's department
// --- FIX: Using the new function name ---
router.route('/courses').get(getCourses);

// @route   DELETE /api/admin/courses/:id
// @desc    Delete a course
router.route('/courses/:id').delete(deleteCourse);

module.exports = router;