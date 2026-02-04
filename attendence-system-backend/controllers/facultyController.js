const asyncHandler = require('express-async-handler');
const Course = require('../models/courseModel');
const User = require('../models/userModel');

/**
 * @desc    Get dashboard data for the logged-in faculty
 * @route   GET /api/faculty/dashboard
 * @access  Private (Faculty)
 */
const getFacultyDashboard = asyncHandler(async (req, res) => {
  // Find courses where the faculty's ID matches
  const courses = await Course.find({ faculty: req.user._id }); 

  if (!courses) {
    res.status(200).json([]);
    return;
  }

  // Format data for the faculty dashboard
  const dashboardData = courses.map(course => ({
    _id: course._id,
    courseName: course.courseName,
    courseCode: course.courseCode,
    totalClasses: course.sessions.length, 
  }));

  res.status(200).json(dashboardData);
});

/**
 * @desc    Get details for a single class (roster)
 * @route   GET /api/faculty/class/:id
 * @access  Private (Faculty)
 */
const getClassDetails = asyncHandler(async (req, res) => {
  const courseId = req.params.id;
  const facultyId = req.user._id;

  // 1. Find the course by its ID
  const course = await Course.findById(courseId)
    .populate('students', 'firstName lastName rollNumber profileImagePath') 
    .populate('faculty', 'firstName lastName'); 

  if (!course) {
    res.status(404);
    throw new Error('Course not found');
  }

  // 2. Security Check: Ensure the logged-in faculty teaches this course
  if (!course.faculty || course.faculty._id.toString() !== facultyId.toString()) {
    res.status(403); // Forbidden
    throw new Error('You are not authorized to view this course');
  }

  // 3. Format the student list to include attendance
  const studentList = course.students
    .filter(student => student) // Filter out any null students
    .map(student => {
      // Calculate attendance for this student
      let attended = 0;
      const total = course.sessions.length;

      course.sessions.forEach(session => {
        const record = session.records.find(
          (rec) => rec.studentId.toString() === student._id.toString()
        );
        if (record && record.status === 'Present') {
          attended++;
        }
      });

      return {
        _id: student._id,
        name: `${student.firstName} ${student.lastName}`,
        rollNumber: student.rollNumber,
        profileImagePath: student.profileImagePath,
        attended,
        total,
        percentage: total > 0 ? Math.round((attended / total) * 100) : 0,
      };
    });

  // 4. Return all course data
  const classDetails = {
    _id: course._id,
    courseName: course.courseName,
    courseCode: course.courseCode,
    facultyName: `${course.faculty.firstName} ${course.faculty.lastName}`,
    students: studentList,
    sessions: course.sessions, 
  };

  res.status(200).json(classDetails);
});


// --- NEW FUNCTION ---

/**
 * @desc    Submit attendance for a new session
 * @route   POST /api/faculty/attendance/:id
 * @access  Private (Faculty)
 */
const submitAttendance = asyncHandler(async (req, res) => {
  const courseId = req.params.id;
  const facultyId = req.user._id;
  const { attendanceRecords } = req.body; // e.g., [{ studentId: "...", status: "Present" }, ...]

  if (!attendanceRecords) {
    res.status(400);
    throw new Error('No attendance records provided');
  }

  const course = await Course.findById(courseId);

  if (!course) {
    res.status(404);
    throw new Error('Course not found');
  }

  // Security check: Ensure the logged-in faculty teaches this course
  if (!course.faculty || course.faculty.toString() !== facultyId.toString()) {
    res.status(403);
    throw new Error('You are not authorized to submit attendance for this course');
  }

  // Create the new session
  const newSession = {
    date: new Date(),
    records: attendanceRecords,
  };

  // Add the new session to the course's sessions array
  course.sessions.push(newSession);

  // Save the updated course
  await course.save();

  res.status(201).json({ message: 'Attendance submitted successfully' });
});


module.exports = {
  getFacultyDashboard,
  getClassDetails,
  submitAttendance, // <-- Export the new function
};