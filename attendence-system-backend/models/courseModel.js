const mongoose = require('mongoose');

// --- This schema matches your database ---

// Sub-document schema for an individual student's record
const attendanceRecordSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['Present', 'Absent'],
    required: true,
    default: 'Absent'
  }
}, { _id: false }); // _id: false is important for sub-documents

// Sub-document schema for a single class session
const sessionSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  records: [attendanceRecordSchema]
});

// --- Main Course Schema ---
const courseSchema = new mongoose.Schema({
  courseCode: {
    type: String,
    required: [true, 'Course code is required'],
    trim: true,
  },
  courseName: {
    type: String,
    required: [true, 'Course name is required'],
    trim: true
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
  },
  semester: {
    type: Number,
    required: [true, 'Semester is required']
  },
  year: {
    type: Number,
    required: [true, 'Year is required']
  },
  credits: {
    type: Number,
    required: [true, 'Credits are required']
  },
  details: {
    type: String,
    trim: true,
    default: ''
  },
  registrationDeadline: {
    type: Date,
    required: [true, 'Registration deadline is required']
  },
  
  // --- MATCHING YOUR DATABASE DUMP ---
  faculty: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', 
    required: [true, 'Faculty is required']
  },
  
  // --- MATCHING YOUR DATABASE DUMP ---
  students: [{ 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' 
  }],
  
  // --- MATCHING YOUR DATABASE DUMP ---
  sessions: [sessionSchema] 
}, {
  timestamps: true // Adds createdAt and updatedAt
});

const Course = mongoose.model('Course', courseSchema);

module.exports = Course;