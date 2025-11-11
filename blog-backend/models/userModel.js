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
    required: true,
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

// --- THIS IS THE PASSWORD HASHING LOGIC ---
// This function runs automatically BEFORE a user document is saved
userSchema.pre('save', async function (next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) {
    return next(); // 'return' is important here
  }
  
  // Hash the password
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// --- THIS IS THE PASSWORD COMPARISON LOGIC ---
// This function lets us call 'user.matchPassword(password)' in our controller
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
// --- END LOGIC ---

module.exports = mongoose.model('User', userSchema);

