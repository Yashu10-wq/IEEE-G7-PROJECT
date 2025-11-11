const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    // The user who receives the notification (the post author)
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // The user who triggered the notification (the liker/commenter)
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // The post that was interacted with
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Blog',
      required: true,
    },
    // The type of notification
    type: {
      type: String,
      required: true,
      enum: ['like', 'comment'], // Only allows these two values
    },
    // Has the user seen this notification?
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt
  }
);

module.exports = mongoose.model('Notification', notificationSchema);
