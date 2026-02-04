const jwt = require('jsonwebtoken');

/**
 * Generates a JSON Web Token (JWT)
 * @param {string} id - The user's MongoDB document ID
 * @param {string} role - The user's role (student, faculty, admin)
 */
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role }, // The payload
    process.env.JWT_SECRET, // Your secret key from .env
    { expiresIn: '30d' }
  );
};

module.exports = generateToken;

