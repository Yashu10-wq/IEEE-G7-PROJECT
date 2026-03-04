const User = require('../models/userModel');
const Blog = require('../models/blogModel');
const jwt = require('jsonwebtoken');
const cloudinary = require('../config/cloudinary');
const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const { OAuth2Client } = require('google-auth-library');

// Initialize Google Client (Ensure GOOGLE_CLIENT_ID is in your .env)
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Login/Register with Google
// @route   POST /api/users/google
// @access  Public
const googleLogin = asyncHandler(async (req, res) => {
  const { credential } = req.body;

  if (!credential) {
    res.status(400);
    throw new Error('Google credential is required');
  }

  // 1. Verify the Google Token
  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  const { sub: googleId, email, name, picture } = payload;

  // 2. Find or Create the user
  let user = await User.findOne({ email });

  if (user) {
    // If user exists but doesn't have a googleId recorded yet, update it
    if (!user.googleId) {
      user.googleId = googleId;
      await user.save();
    }
  } else {
    // Create new user if they don't exist in your DB
    user = await User.create({
      name,
      email,
      googleId,
      profilePhoto: picture, // Use Google's picture as initial photo
      showProfilePhotoOnPosts: true,
    });
  }

  // 3. Respond with user data and your custom JWT
  res.status(200).json({
    _id: user.id,
    name: user.name,
    email: user.email,
    profilePhoto: user.profilePhoto,
    bio: user.bio,
    showProfilePhotoOnPosts: user.showProfilePhotoOnPosts,
    token: generateToken(user._id)
  });
});

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please fill in all fields');
  }
  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User with this email already exists');
  }
  const user = await User.create({ name, email, password });
  if (user) {
    res.status(201).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      profilePhoto: user.profilePhoto,
      bio: user.bio,
      showProfilePhotoOnPosts: user.showProfilePhotoOnPosts,
      token: generateToken(user._id)
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user.id,
      name: user.name,
      email: user.email,
      profilePhoto: user.profilePhoto,
      bio: user.bio,
      showProfilePhotoOnPosts: user.showProfilePhotoOnPosts,
      token: generateToken(user._id)
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  if (user) {
    res.status(200).json(user);
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  let profilePhotoUrl = user.profilePhoto;
  let cloudinaryId = user.profilePhotoCloudinaryId;

  if (req.file) {
    if (user.profilePhotoCloudinaryId) {
      await cloudinary.uploader.destroy(user.profilePhotoCloudinaryId);
    }
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream({ folder: "blog_profiles" }, (error, result) => {
        if (error) return reject(error);
        resolve(result);
      });
      uploadStream.end(req.file.buffer);
    });
    profilePhotoUrl = uploadResult.secure_url;
    cloudinaryId = uploadResult.public_id;
  }

  user.name = req.body.name || user.name;
  user.bio = req.body.bio || user.bio;
  user.profilePhoto = profilePhotoUrl;
  user.profilePhotoCloudinaryId = cloudinaryId;

  if (req.body.showProfilePhotoOnPosts !== undefined) {
    user.showProfilePhotoOnPosts = req.body.showProfilePhotoOnPosts;
  }
  if (req.body.password) {
    user.password = req.body.password;
  }

  const updatedUser = await user.save();
  res.status(200).json({
    _id: updatedUser.id,
    name: updatedUser.name,
    email: updatedUser.email,
    profilePhoto: updatedUser.profilePhoto,
    bio: updatedUser.bio,
    showProfilePhotoOnPosts: updatedUser.showProfilePhotoOnPosts,
    token: generateToken(updatedUser._id)
  });
});

const getUserProfileByName = asyncHandler(async (req, res) => {
  const user = await User.findOne({ name: req.params.name }).select('-password -email');
  if (user) {
    res.status(200).json(user);
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

const getUserAnalytics = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user.id);

  const postsForChart = await Blog.find({ author: userId })
    .select('title views likes comments')
    .sort({ views: -1 })
    .limit(5);

  const chartData = postsForChart.map(post => ({
    name: post.title.length > 15 ? post.title.substring(0, 15) + '...' : post.title,
    views: post.views,
    likes: post.likes.length,
    comments: post.comments.length,
  }));

  const stats = await Blog.aggregate([
    { $match: { author: userId } },
    {
      $group: {
        _id: null,
        totalPosts: { $sum: 1 },
        totalViews: { $sum: '$views' },
        totalLikes: { $sum: { $size: '$likes' } },
        totalComments: { $sum: { $size: '$comments' } }
      }
    }
  ]);

  const totalStats = stats[0] || {
    totalPosts: 0,
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
  };

  res.status(200).json({ totalStats, chartData });
});

// @desc    Get a user's public profile by ID (limited info)
// @route   GET /api/users/public/:id
// @access  Public
const getPublicProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('name profilePhoto bio createdAt showProfilePhotoOnPosts');
  if (!user) { res.status(404); throw new Error('User not found'); }

  const blogCount = await Blog.countDocuments({ author: req.params.id });

  res.status(200).json({
    _id: user._id,
    name: user.name,
    profilePhoto: user.profilePhoto,
    bio: user.bio,
    showProfilePhotoOnPosts: user.showProfilePhotoOnPosts,
    createdAt: user.createdAt,
    blogCount,
  });
});

module.exports = {
  registerUser,
  loginUser,
  googleLogin,
  getMe,
  updateProfile,
  getUserProfileByName,
  getUserAnalytics,
  getPublicProfile,
};