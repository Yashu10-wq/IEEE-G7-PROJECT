const Notification = require('../models/notificationModel');
const asyncHandler = require('express-async-handler');

// @desc    Get all notifications for the logged-in user
// @route   GET /api/notifications
// @access  Private
const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user.id })
    .populate('sender', 'name profilePhoto') // Get the sender's info
    .populate('post', 'title') // Get the post's title
    .sort({ createdAt: -1 }); // Newest first

  res.status(200).json(notifications);
});

// @desc    Mark notifications as read
// @route   PUT /api/notifications/read
// @access  Private
const markNotificationsAsRead = asyncHandler(async (req, res) => {
  // Find all unread notifications for this user and update them
  await Notification.updateMany(
    { user: req.user.id, read: false },
    { $set: { read: true } }
  );

  res.status(200).json({ message: 'Notifications marked as read' });
});

module.exports = {
  getNotifications,
  markNotificationsAsRead,
};
