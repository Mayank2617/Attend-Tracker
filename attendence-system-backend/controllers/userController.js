const User = require('../models/userModel');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('express-async-handler');

/**
 * @desc    Register a new user
 * @route   POST /api/users/register
 * @access  Public
 */
const registerUser = asyncHandler(async (req, res) => {
  // Get all fields from the request body, matching your frontend form
  const {
    firstName,
    lastName,
    email,
    phone,
    password,
    role, // "student", "faculty", or "hod"
    department, // <-- THE FIX: Now required for all roles
    rollNumber, // <-- Added for students
    programme,
    specialization,
    year,
    section,
  } = req.body;

  // 1. Check if user already exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User with this email already exists');
  }

  // 2. Translate frontend role "hod" to backend role "admin"
  const roleToSave = role === 'hod' ? 'admin' : role;

  // 3. Create the new user in the database
  const user = await User.create({
    firstName,
    lastName,
    email,
    phone,
    password,
    role: roleToSave,
    department, // <-- THE FIX: Saving department for everyone
    rollNumber, // <-- Added
    programme,
    specialization,
    year,
    section,
  });

  // 4. If user was created, send back full user data and token
  if (user) {
    // We send back the full user object so the auth store is complete
    res.status(201).json({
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
      token: generateToken(user._id, user.role),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

/**
 * @desc    Authenticate/Login a user
 * @route   POST /api/users/login
 * @access  Public
 */
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  // Find user by email and include the password for comparison
  const user = await User.findOne({ email }).select('+password');

  // Check if user exists AND if passwords match
  if (user && (await user.comparePassword(password))) {
    // Passwords match! Send back full user data and token.
    res.json({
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
      token: generateToken(user._id, user.role),
    });
  } else {
    // User not found or password didn't match
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

module.exports = {
  registerUser,
  loginUser,
};