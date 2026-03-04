const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    // Password is no longer strictly required at the schema level 
    // to allow for Google users who won't have one.
    required: false, 
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true, // Allows multiple nulls but keeps existing IDs unique
  },
  profilePhoto: {
    type: String,
    default: '',
  },
  profilePhotoCloudinaryId: {
    type: String,
  },
  bio: {
    type: String,
    default: '',
    maxlength: 200,
  },
  showProfilePhotoOnPosts: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// --- PASSWORD HASHING LOGIC ---
userSchema.pre('save', async function (next) {
  // Only hash the password if it exists AND has been modified
  if (!this.password || !this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// --- PASSWORD COMPARISON LOGIC ---
userSchema.methods.matchPassword = async function (enteredPassword) {
  // If a user registered with Google and has no password, comparison should fail
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);