const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please fill a valid email address',
    ],
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false, // Don't send password in responses by default
  },
  role: {
    type: String,
    enum: ['student', 'faculty', 'admin'], // 'admin' is for HOD
    required: [true, 'Role is required'],
  },
  
  // --- KEY FIX: Department is required for ALL users ---
  department: {
    type: String,
    required: [true, 'Department is required'],
  },

  // --- Student-Specific Fields ---
  rollNumber: {
    type: String,
    // Only required if the role is 'student'
    required: [
      function () {
        return this.role === 'student';
      },
      'Roll Number is required for students',
    ],
    // Must be unique, but sparse index ignores nulls (for faculty/admin)
    unique: true,
    sparse: true, 
  },
  programme: {
    type: String,
    required: [
      function () {
        return this.role === 'student';
      },
      'Programme is required for students',
    ],
  },
  specialization: {
    type: String,
    required: [
      function () {
        return this.role === 'student';
      },
      'Specialization is required for students',
    ],
  },
  year: {
    type: Number,
    required: [
      function () {
        return this.role === 'student';
      },
      'Year is required for students',
    ],
  },
  section: {
    type: String,
    required: [
      function () {
        return this.role === 'student';
      },
      'Section is required for students',
    ],
  },
  profileImagePath: {
    type: String, // Path to the stored image, e.g., 'uploads/profiles/student_id.jpg'
  },
  modelTrained: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true, // Adds createdAt and updatedAt fields
});

// --- Password Hashing Middleware ---
// This runs BEFORE a user document is saved
userSchema.pre('save', async function (next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) {
    return next();
  }

  // Hash the password with a cost of 12
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// --- Password Comparison Method ---
// This adds a new method to all user documents
userSchema.methods.comparePassword = async function (enteredPassword) {
  // 'this.password' is the hashed password from the database
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = User;