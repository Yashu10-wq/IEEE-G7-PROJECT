const User = require('../models/userModel');
const Blog = require('../models/blogModel'); // <-- NEW: We need the Blog model
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cloudinary = require('../config/cloudinary');
const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose'); // <-- NEW: We need mongoose for aggregation

// ... (generateToken, registerUser, loginUser, updateProfile, getMe, getUserProfileByName... all remain) ...
const generateToken = (id) => { return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' }); };
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) { res.status(400); throw new Error('Please fill in all fields'); }
  const userExists = await User.findOne({ email });
  if (userExists) { res.status(400); throw new Error('User with this email already exists'); }
  const user = await User.create({ name, email, password });
  if (user) {
    res.status(201).json({ _id: user.id, name: user.name, email: user.email, profilePhoto: user.profilePhoto, bio: user.bio, showProfilePhotoOnPosts: user.showProfilePhotoOnPosts, token: generateToken(user._id) });
  } else { res.status(400); throw new Error('Invalid user data'); }
});
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (user && (await user.matchPassword(password))) {
    res.json({ _id: user.id, name: user.name, email: user.email, profilePhoto: user.profilePhoto, bio: user.bio, showProfilePhotoOnPosts: user.showProfilePhotoOnPosts, token: generateToken(user._id) });
  } else { res.status(401); throw new Error('Invalid email or password'); }
});
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  if (user) { res.status(200).json(user); } else { res.status(404); throw new Error('User not found'); }
});
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  let profilePhotoUrl = user.profilePhoto;
  let cloudinaryId = user.profilePhotoCloudinaryId;
  if (req.file) {
    if (user.profilePhotoCloudinaryId) { await cloudinary.uploader.destroy(user.profilePhotoCloudinaryId); }
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream({ folder: "blog_profiles" }, (error, result) => { if (error) return reject(error); resolve(result); });
      uploadStream.end(req.file.buffer);
    });
    profilePhotoUrl = uploadResult.secure_url;
    cloudinaryId = uploadResult.public_id;
  }
  user.name = req.body.name || user.name;
  user.bio = req.body.bio || user.bio;
  user.profilePhoto = profilePhotoUrl;
  user.profilePhotoCloudinaryId = cloudinaryId;
  if (req.body.showProfilePhotoOnPosts !== undefined) { user.showProfilePhotoOnPosts = req.body.showProfilePhotoOnPosts; }
  if (req.body.password) { user.password = req.body.password; }
  const updatedUser = await user.save();
  res.status(200).json({ _id: updatedUser.id, name: updatedUser.name, email: updatedUser.email, profilePhoto: updatedUser.profilePhoto, bio: updatedUser.bio, showProfilePhotoOnPosts: updatedUser.showProfilePhotoOnPosts, token: generateToken(updatedUser._id) });
});
const getUserProfileByName = asyncHandler(async (req, res) => {
  const user = await User.findOne({ name: req.params.name }).select('-password -email');
  if (user) { res.status(200).json(user); } else { res.status(404); throw new Error('User not found'); }
});


// --- NEW ANALYTICS FUNCTION ---
// @desc    Get aggregated analytics for the logged-in user
// @route   GET /api/users/analytics
// @access  Private
const getUserAnalytics = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user.id);

  // 1. Get simple list of posts for the chart
  const postsForChart = await Blog.find({ author: userId })
    .select('title views likes comments') // Select only the data we need
    .sort({ views: -1 }) // Sort by most views
    .limit(5); // Get top 5 posts

  // Format data for the chart (calculating likes/comments count)
  const chartData = postsForChart.map(post => ({
    name: post.title.length > 15 ? post.title.substring(0, 15) + '...' : post.title,
    views: post.views,
    likes: post.likes.length,
    comments: post.comments.length,
  }));

  // 2. Get total aggregated stats
  const stats = await Blog.aggregate([
    {
      $match: { author: userId } // Find all blogs by this user
    },
    {
      $group: {
        _id: null, // Group them all into one document
        totalPosts: { $sum: 1 },
        totalViews: { $sum: '$views' },
        totalLikes: { $sum: { $size: '$likes' } },
        totalComments: { $sum: { $size: '$comments' } }
      }
    }
  ]);

  // Format the stats
  const totalStats = stats[0] || {
    totalPosts: 0,
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
  };

  res.status(200).json({ totalStats, chartData });
});
// --- END NEW FUNCTION ---


module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  getUserProfileByName,
  getUserAnalytics, // <-- Export the new function
};