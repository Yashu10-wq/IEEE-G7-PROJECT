const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/userModel');

const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // 1. Get token from header
      token = req.headers.authorization.split(' ')[1];

      // 2. Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 3. Get user from the token ID
      req.user = await User.findById(decoded.id).select('-password');

      // --- THIS IS THE CRITICAL FIX ---
      // If we decoded a token but that user ID no longer exists
      // in the database, we must stop the request RIGHT HERE.
      if (!req.user) {
        res.status(401); // 401 Unauthorized
        throw new Error('User not found (token was valid, but user is gone)');
      }
      // --- END FIX ---

      // If we found the user, call next() to proceed to the controller
      next();

    } catch (error) {
      // This will catch a FAILED token verification (e.g., expired)
      console.error(error);
      res.status(401);
      throw new Error('Not authorized, token failed');
    }
  }

  // If there was no token at all
  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token');
  }
});

module.exports = { protect };

