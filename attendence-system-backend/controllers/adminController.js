// --- FIX: Use 'require' instead of 'import' ---
const asyncHandler = require('express-async-handler');
const Course = require('../models/courseModel.js');
const User = require('../models/userModel.js');

/**
 * @desc    Get HOD dashboard stats
...
// ... (code for getHODDashboard remains the same)
...
 */
const getHODDashboard = asyncHandler(async (req, res) => {
  // req.user is added by authMiddleware
  const department = req.user.department;

  const totalStudents = await User.countDocuments({ role: 'student', department });
  const totalFaculty = await User.countDocuments({ role: 'faculty', department });
  const totalCourses = await Course.countDocuments({ department });

  // TODO: Add Avg Attendance logic later
  const avgAttendance = 0; 

  res.json({
    totalStudents,
    totalFaculty,
    totalCourses,
    avgAttendance
  });
});

/**
 * @desc    Get all faculty for course creation
...
// ... (code for getFacultyList remains the same)
...
 */
const getFacultyList = asyncHandler(async (req, res) => {
  const department = req.user.department;
  
  // We select _id, firstName, and lastName
  // This sends a list of objects: [{ _id: "123", firstName: "Dr.", lastName: "Smith" }]
  const faculty = await User.find({ role: 'faculty', department })
                            .select('_id firstName lastName');
  
  res.json(faculty);
});

/**
 * @desc    Create a new semester (batch create courses)
...
// ... (code for createSemester remains the same)
...
 */
const createSemester = asyncHandler(async (req, res) => {
  const { courses, registrationDeadline } = req.body;
  const department = req.user.department;

  if (!courses || courses.length === 0) {
    res.status(400);
    throw new Error('No courses provided');
  }

  // --- FIX: We must add year and semester ---
  const currentYear = new Date().getFullYear();
  // Simple logic: Jan-June (0-5) = Spring (Sem 2), July-Dec (6-11) = Fall (Sem 1)
  const currentMonth = new Date().getMonth(); 
  const semester = (currentMonth >= 6) ? 1 : 2; 
  // ------------------------------------------

  // Map courses to include the department and registration deadline
  const coursesToCreate = courses.map(course => ({
    ...course,
    department: department,
    registrationDeadline: registrationDeadline,
    year: currentYear,   // <-- ADDED
    semester: semester,  // <-- ADDED
    // 'faculty' field now correctly contains the faculty's _id from the frontend
  }));

  const createdCourses = await Course.insertMany(coursesToCreate);
  res.status(201).json(createdCourses);
});

/**
 * @desc    Get all courses for the department
...
// ... (code for getCourses remains the same)
...
 */
const getCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find({ department: req.user.department })
    .populate('faculty', 'firstName lastName') // Convert faculty ID to name
    .populate('students', '_id'); // Renamed from enrolledStudents

  // We map to send a clean response
  const formattedCourses = courses.map(course => ({
    _id: course._id,
    code: course.courseCode,
    name: course.courseName,
    // Handle cases where faculty might be deleted
    faculty: course.faculty ? `${course.faculty.firstName} ${course.faculty.lastName}` : 'N/A',
    enrolled: course.students.length, // Renamed from enrolledStudents
  }));

  res.json(formattedCourses);
});

/**
 * @desc    Delete a course
...
// ... (code for deleteCourse is updated)
...
 */
const deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);

  if (!course) {
    res.status(404); // Corrected status to 404
    throw new Error('Course not found');
  }

  // --- FIX: Add a check for 'course.department' ---
  // This prevents a crash if the course is old and has no department
  if (course.department && course.department.toString() !== req.user.department) {
    res.status(403);
    throw new Error('User not authorized to delete this course');
  }

  await course.deleteOne();
  res.json({ message: 'Course removed' });
});


// --- FIX: Use 'module.exports' instead of 'export' ---
module.exports = {
  getHODDashboard,
  getFacultyList,
  createSemester,
  getCourses, 
  deleteCourse, // <-- FIX: This was 'deleteCode'
};