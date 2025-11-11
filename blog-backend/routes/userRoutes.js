const express = require('express');
const router = express.Router();
const {
  registerUser, loginUser, getMe,
  updateProfile, getUserProfileByName,
  getUserAnalytics, // <-- Import new function
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/multer');

// --- Public Routes ---
router.post('/register', registerUser);
router.post('/login', loginUser);

// --- Private (Protected) Routes ---
router.get('/profile', protect, getMe);
router.put('/profile', protect, upload.single('profileImage'), updateProfile);

// --- NEW ANALYTICS ROUTE ---
router.get('/analytics', protect, getUserAnalytics); // Get stats for logged-in user
// --- END NEW ROUTE ---


// --- Public Profile Route (MUST BE LAST) ---
router.get('/:name', getUserProfileByName);

module.exports = router;