const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  googleLogin,
  getMe,
  updateProfile,
  getUserProfileByName,
  getUserAnalytics,
  getPublicProfile,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/multer');

// --- Public Routes ---
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/google', googleLogin);

// --- Private (Protected) Routes ---
router.get('/profile', protect, getMe);
router.put('/profile', protect, upload.single('profileImage'), updateProfile);
router.get('/analytics', protect, getUserAnalytics);

// --- Public Profile Route ---
router.get('/public/:id', getPublicProfile);

// --- Public Profile by Name (MUST BE LAST) ---
router.get('/:name', getUserProfileByName);

module.exports = router;