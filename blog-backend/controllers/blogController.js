const Blog = require('../models/blogModel');
const User = require('../models/userModel');
const Notification = require('../models/notificationModel');
const asyncHandler = require('express-async-handler');

// --- (getBlogs, createBlog, getBlogById, ... all other functions remain) ---
// ... (keep all your existing functions: getBlogs, createBlog, getBlogById, etc.) ...
const getBlogs = asyncHandler(async (req, res) => {
  const blogs = await Blog.find({}).populate('author', 'name profilePhoto showProfilePhotoOnPosts').populate({ path: 'comments', populate: { path: 'user', select: 'name profilePhoto' } }).sort({ createdAt: -1 });
  res.status(200).json(blogs);
});
const createBlog = asyncHandler(async (req, res) => {
  if (!req.user) { res.status(401); throw new Error('User not authorized'); }
  const { title, description, tags } = req.body;
  if (!title || !description) { res.status(400); throw new Error('Title and description are required'); }
  const newBlog = await Blog.create({ title, description, tags, author: req.user.id });
  res.status(201).json(newBlog);
});
const getBlogById = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id).populate('author', 'name profilePhoto showProfilePhotoOnPosts').populate({ path: 'comments', populate: { path: 'user', select: 'name profilePhoto' }, options: { sort: { createdAt: -1 } } });
  if (blog) { res.status(200).json(blog); } else { res.status(404); throw new Error('Blog post not found'); }
});
const getBlogsByAuthor = asyncHandler(async (req, res) => {
  const blogs = await Blog.find({ author: req.params.authorId }).populate('author', 'name profilePhoto showProfilePhotoOnPosts').populate({ path: 'comments', populate: { path: 'user', select: 'name profilePhoto' } }).sort({ createdAt: -1 });
  res.status(200).json(blogs);
});
const updateBlog = asyncHandler(async (req, res) => {
  if (!req.user) { res.status(401); throw new Error('User not authorized'); }
  const { title, description, tags } = req.body;
  const blog = await Blog.findById(req.params.id);
  if (!blog) { res.status(404); throw new Error('Blog post not found'); }
  if (blog.author.toString() !== req.user.id) { res.status(401); throw new Error('User not authorized'); }
  blog.title = title || blog.title;
  blog.description = description || blog.description;
  blog.tags = tags || blog.tags;
  const updatedBlog = await blog.save();
  res.status(200).json(updatedBlog);
});
const deleteBlog = asyncHandler(async (req, res) => {
  if (!req.user) { res.status(401); throw new Error('User not authorized'); }
  const blog = await Blog.findById(req.params.id);
  if (!blog) { res.status(404); throw new Error('Blog post not found'); }
  if (blog.author.toString() !== req.user.id) { res.status(401); throw new Error('User not authorized'); }
  await blog.deleteOne();
  res.status(200).json({ id: req.params.id, message: 'Blog deleted successfully' });
});
const likeBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog) { res.status(404); throw new Error('Blog not found'); }
  const userId = req.user.id;
  const alreadyLikedIndex = blog.likes.findIndex(likeId => likeId.toString() === userId);
  if (alreadyLikedIndex > -1) {
    blog.likes.splice(alreadyLikedIndex, 1);
  } else {
    blog.likes.push(userId);
    if (blog.author.toString() !== userId) {
      await Notification.create({ user: blog.author, sender: userId, post: blog._id, type: 'like' });
    }
  }
  await blog.save();
  const populatedBlog = await blog.populate('author', 'name profilePhoto showProfilePhotoOnPosts');
  res.status(200).json(populatedBlog);
});
const addComment = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text) { res.status(400); throw new Error('Please add text to your comment'); }
  const blog = await Blog.findById(req.params.id);
  if (!blog) { res.status(404); throw new Error('Blog not found'); }
  const newComment = { text: text, user: req.user.id };
  blog.comments.unshift(newComment);
  await blog.save();
  if (blog.author.toString() !== req.user.id) {
    await Notification.create({ user: blog.author, sender: req.user.id, post: blog._id, type: 'comment' });
  }
  await blog.populate('comments.user', 'name profilePhoto');
  res.status(201).json(blog.comments[0]);
});

// --- NEW FUNCTION TO INCREMENT VIEW ---
// @desc    Increment a blog post's view count
// @route   PUT /api/blogs/:id/view
// @access  Public
const incrementView = asyncHandler(async (req, res) => {
  // We use $inc to atomically increment the 'views' field by 1.
  // This is very fast and efficient.
  const blog = await Blog.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { new: true } // Return the updated document
  );

  if (!blog) {
    res.status(404);
    throw new Error('Blog not found');
  }

  // We just send a simple success message, or the new view count
  res.status(200).json({ views: blog.views });
});
// --- END NEW FUNCTION ---

// @desc    Search blogs by title or tag
// @route   GET /api/blogs/search?q=
// @access  Public
const searchBlogs = asyncHandler(async (req, res) => {
  const query = req.query.q;
  if (!query || query.trim() === '') {
    res.status(200).json([]);
    return;
  }

  const trimmed = query.trim();
  const regex = new RegExp(trimmed, 'i');

  // Find all blogs that match title OR have the tag
  const blogs = await Blog.find({
    $or: [
      { title: { $regex: regex } },
      { tags: { $regex: regex } },
    ],
  })
    .populate('author', 'name profilePhoto showProfilePhotoOnPosts')
    .populate({ path: 'comments', populate: { path: 'user', select: 'name profilePhoto' } })
    .sort({ createdAt: -1 });

  // Sort: blogs with matching tag come first
  const tagRegex = new RegExp(`^${trimmed}$`, 'i');
  const sorted = blogs.sort((a, b) => {
    const aHasTag = (a.tags || []).some(t => tagRegex.test(t));
    const bHasTag = (b.tags || []).some(t => tagRegex.test(t));
    if (aHasTag && !bHasTag) return -1;
    if (!aHasTag && bHasTag) return 1;
    return 0;
  });

  res.status(200).json(sorted);
});

// @desc    Like/unlike a comment
// @route   PUT /api/blogs/:id/comment/:commentId/like
// @access  Private
const likeComment = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog) { res.status(404); throw new Error('Blog not found'); }

  const comment = blog.comments.id(req.params.commentId);
  if (!comment) { res.status(404); throw new Error('Comment not found'); }

  const userId = req.user.id;
  const alreadyLikedIndex = comment.likes.findIndex(likeId => likeId.toString() === userId);

  if (alreadyLikedIndex > -1) {
    comment.likes.splice(alreadyLikedIndex, 1);
  } else {
    comment.likes.push(userId);
    // Send notification to comment author (not to yourself)
    if (comment.user.toString() !== userId) {
      await Notification.create({ user: comment.user, sender: userId, post: blog._id, type: 'like' });
    }
  }

  await blog.save();
  await blog.populate('comments.user', 'name profilePhoto');
  res.status(200).json(blog.comments);
});

module.exports = {
  getBlogs,
  createBlog,
  getBlogById,
  getBlogsByAuthor,
  updateBlog,
  deleteBlog,
  likeBlog,
  addComment,
  incrementView,
  searchBlogs,
  likeComment,
};