const multer = require('multer');
const path = require('path');

// Configure Multer for in-memory storage
module.exports = multer({
  storage: multer.memoryStorage(), // Use memory, not disk
  fileFilter: (req, file, cb) => {
    // Check if the file is an image
    let ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.jpg' && ext !== '.jpeg' && ext !== '.png') {
      // Pass an error to the callback
      cb(new Error('File type is not supported. Only JPG, JPEG, or PNG are allowed.'), false);
      return;
    }
    // Accept the file
    cb(null, true);
  },
  limits: {
    fileSize: 1024 * 1024 * 5 // 5MB file size limit
  }
});

