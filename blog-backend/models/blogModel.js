const mongoose = require('mongoose');

// --- (commentSchema remains the same) ---
const commentSchema = new mongoose.Schema({
  text: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    tags: { type: [String] },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [commentSchema],

    // --- NEW FIELD FOR VIEWS ---
    views: {
      type: Number,
      default: 0,
    },
    // --- END NEW FIELD ---
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Blog', blogSchema);