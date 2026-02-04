const express = require('express');
const router = express.Router();
const {
  getStudentDashboard,
  getAvailableCourses,
  registerForCourses,
  getCourseDetails,
  uploadFace,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const uploadMiddleware = require('../middleware/uploadMiddleware');

// All routes in this file are for logged-in students
router.use(protect);
router.use(authorize('student'));

// @route   GET /api/student/dashboard
router.route('/dashboard').get(getStudentDashboard);

// @route   GET /api/student/available-courses
router.route('/available-courses').get(getAvailableCourses);

// @route   POST /api/student/register-courses
router.route('/register-courses').post(registerForCourses);

// @route   GET /api/student/course/:id
router.route('/course/:id').get(getCourseDetails);

// @route   POST /api/student/upload-face
// We add the 'uploadMiddleware' here. It will handle the file first,
// then pass control to the 'uploadFace' controller.
router.route('/upload-face').post(uploadMiddleware, uploadFace);

module.exports = router;