const express = require('express');
const router = express.Router();
const {
  getBlogs, createBlog, getBlogById,
  getBlogsByAuthor, updateBlog, deleteBlog,
  likeBlog, addComment, incrementView, // <-- Import new function
} = require('../controllers/blogController');
const { protect } = require('../middleware/authMiddleware');

// --- Public Routes ---
router.get('/', getBlogs);
router.get('/:id', getBlogById);
router.get('/author/:authorId', getBlogsByAuthor);

// --- NEW VIEW ROUTE (Public) ---
router.put('/:id/view', incrementView); // Increment view count
// --- END NEW ROUTE ---

// --- Private (Protected) Routes ---
router.post('/', protect, createBlog);
router.put('/:id/like', protect, likeBlog);
router.post('/:id/comment', protect, addComment);
router.put('/:id', protect, updateBlog);
router.delete('/:id', protect, deleteBlog);

module.exports = router;