const express = require('express');
const router = express.Router();
const {
  getNotifications,
  markNotificationsAsRead,
} = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

// All routes in this file are protected
router.use(protect);

// Get all notifications for the logged-in user
router.get('/', getNotifications);

// Mark all notifications as read
router.put('/read', markNotificationsAsRead);

module.exports = router;
