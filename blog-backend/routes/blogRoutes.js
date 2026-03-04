const express = require('express');
const router = express.Router();
const {
  getBlogs, createBlog, getBlogById,
  getBlogsByAuthor, updateBlog, deleteBlog,
  likeBlog, addComment, incrementView,
  searchBlogs, likeComment,
} = require('../controllers/blogController');
const { protect } = require('../middleware/authMiddleware');

// --- Public Routes (specific paths MUST come before /:id) ---
router.get('/', getBlogs);
router.get('/search', searchBlogs);
router.get('/author/:authorId', getBlogsByAuthor);
router.get('/:id', getBlogById);

// --- View Route (Public) ---
router.put('/:id/view', incrementView);

// --- Private (Protected) Routes ---
router.post('/', protect, createBlog);
router.put('/:id/like', protect, likeBlog);
router.post('/:id/comment', protect, addComment);
router.put('/:id/comment/:commentId/like', protect, likeComment);
router.put('/:id', protect, updateBlog);
router.delete('/:id', protect, deleteBlog);

module.exports = router;