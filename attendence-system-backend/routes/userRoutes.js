const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/userController');

// @route   POST /api/users/register
// This endpoint will be called by your Register.tsx
router.post('/register', registerUser);

// @route   POST /api/users/login
// This endpoint will be called by your Login.tsx
router.post('/login', loginUser);

module.exports = router;

