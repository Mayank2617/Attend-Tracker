const asyncHandler = require('express-async-handler');
const Course = require('../models/courseModel');
const User = require('../models/userModel');

/**
 * @desc    Get dashboard data for the logged-in student
 * @route   GET /api/student/dashboard
 * @access  Private (Student)
 */
const getStudentDashboard = asyncHandler(async (req, res) => {
  // Find courses where the student's ID is in the 'students' array
  const courses = await Course.find({ students: req.user._id })
    .populate('faculty', 'firstName lastName'); // Get faculty name

  if (!courses) {
    res.status(200).json([]); // Send empty array, not an error
    return;
  }

  // --- THIS IS THE FIX ---
  // We re-format the data for the student's dashboard
  const dashboardData = courses.map(course => {
    
    // 1. Calculate attendance for this specific student
    let attended = 0;
    const total = course.sessions.length; // This is '2'. Correct.

    // 2. Loop through each session (class)
    course.sessions.forEach(session => {
      // 3. Find this student's specific record in that session
      const record = session.records.find(
        (rec) => rec.studentId.equals(req.user._id) // .equals() is safer for ObjectIds
      );

      // 4. --- THE CRITICAL LOGIC ---
      // Only increment 'attended' IF a record exists AND status is 'Present'
      if (record && record.status === 'Present') {
        attended++;
      }
      // If the record is 'Absent' or missing, 'attended' does not increase.
    });

    // 5. Return the correct data. This will now be 'attended: 1' and 'total: 2'
    return {
      _id: course._id,
      name: course.courseName,
      code: course.courseCode,
      faculty: course.faculty ? `${course.faculty.firstName} ${course.faculty.lastName}` : 'N/A',
      attended: attended,
      total: total,
      percentage: total > 0 ? Math.round((attended / total) * 100) : 0, // Will be 50%
    };
  });
  // -------------------------

  res.status(200).json(dashboardData);
});

/**
 * @desc    Get all courses available for registration
 * @route   GET /api/student/available-courses
 * @access  Private (Student)
 */
const getAvailableCourses = asyncHandler(async (req, res) => {
  const student = req.user;

  // Find faculty in student's department
  const facultyInDept = await User.find({
    department: student.department,
    role: 'faculty',
  }).select('_id');
  const facultyIds = facultyInDept.map(f => f._id);

  const availableCourses = await Course.find({
    faculty: { $in: facultyIds }, // In student's department
    registrationDeadline: { $gt: new Date() }, // Deadline is in the future
    students: { $nin: [student._id] }, // Student is NOT in the 'students' array
  }).populate('faculty', 'firstName lastName');

  res.status(200).json(availableCourses);
});

/**
 * @desc    Register student for selected courses
 * @route   POST /api/student/register-courses
 * @access  Private (Student)
 */
const registerForCourses = asyncHandler(async (req, res) => {
  const { courseIds } = req.body; // Expect an array of course IDs
  const studentId = req.user._id;

  if (!courseIds || courseIds.length === 0) {
    res.status(400);
    throw new Error('No course IDs provided');
  }

  // Use $addToSet to prevent duplicate entries
  await Course.updateMany(
    { _id: { $in: courseIds } }, // Find all courses with these IDs
    { $addToSet: { students: studentId } } // Add this student's ID
  );

  res.status(200).json({ message: 'Successfully registered for courses' });
});

/**
 * @desc    Get detailed attendance for a single course
 * @route   GET /api/student/course/:id
 * @access  Private (Student)
 */
const getCourseDetails = asyncHandler(async (req, res) => {
  const courseId = req.params.id;
  const studentId = req.user._id;

  const course = await Course.findById(courseId)
    .populate('faculty', 'firstName lastName');

  if (!course) {
    res.status(404);
    throw new Error('Course not found');
  }

  // Check if student is actually enrolled
  const isEnrolled = course.students.some(id => id.equals(studentId));
  if (!isEnrolled) {
    res.status(403);
    throw new Error('You are not enrolled in this course');
  }

  // --- THIS LOGIC IS ALSO FIXED ---
  let attended = 0;
  const total = course.sessions.length;
  
  // Format the detailed attendance records
  const attendanceRecords = course.sessions.map(session => {
    const record = session.records.find(
      (rec) => rec.studentId.equals(studentId)
    );
    
    const status = record ? record.status : 'Absent'; // Default to Absent if no record
    if (status === 'Present') {
      attended++;
    }
    
    return {
      date: session.date,
      status: status,
    };
  }).reverse(); // Show most recent first
  // ---------------------------------

  // Final payload
  const courseDetails = {
    _id: course._id,
    name: course.courseName,
    code: course.courseCode,
    faculty: course.faculty ? `${course.faculty.firstName} ${course.faculty.lastName}` : 'N/A',
    attended: attended,
    total: total,
    percentage: total > 0 ? Math.round((attended / total) * 100) : 0,
    attendanceRecords: attendanceRecords,
  };

  res.status(200).json(courseDetails);
});

/**
 * @desc    Upload a student's profile photo
 * @route   POST /api/student/upload-face
 * @access  Private (Student)
 */
const uploadFace = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  // File path relative to the server root
  const relativePath = `/uploads/images/${req.file.filename}`;

  const user = await User.findById(req.user._id);
  
  if (user) {
    user.profileImagePath = relativePath;
    user.modelTrained = false; 
    await user.save();
    
    // We send back the full user object to update the auth store
    res.status(200).json({
      message: 'File uploaded successfully',
      path: relativePath,
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        department: user.department,
        rollNumber: user.rollNumber,
        programme: user.programme,
        specialization: user.specialization,
        year: user.year,
        section: user.section,
        profileImagePath: user.profileImagePath,
        modelTrained: user.modelTrained,
      }
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

module.exports = {
  getStudentDashboard,
  getAvailableCourses,
  registerForCourses,
  getCourseDetails,
  uploadFace,
};