const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/userModel');

/**
 * @desc    Middleware to protect routes.
 * Verifies token and attaches user to req object.
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in 'Authorization' header (e.g., 'Bearer <token>')
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify the token using our secret
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from the token's ID and attach it to the request object.
      // We exclude the password from being attached.
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        res.status(401);
        throw new Error('Not authorized, user not found');
      }

      // Move to the next middleware or the controller
      next();
    } catch (error) {
      console.error(error);
      res.status(401);
      throw new Error('Not authorized, token failed');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token');
  }
});

/**
 * @desc    Middleware to check for specific roles.
 * @param   {...string} roles - List of roles that are allowed.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    // We assume 'protect' middleware has already run and attached req.user
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403); // 403 Forbidden
      throw new Error(
        `User role '${req.user.role}' is not authorized to access this route`
      );
    }
    // User has the correct role, proceed
    next();
  };
};

module.exports = { protect, authorize };

