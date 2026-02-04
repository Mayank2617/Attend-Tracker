const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create the uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
const imagesDir = path.join(uploadDir, 'images');
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

// --- Set up Multer Storage Engine ---
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Save files to the 'uploads/images' directory
    cb(null, imagesDir);
  },
  filename: function (req, file, cb) {
    // We need to name the file based on the user's ID or roll number
    // req.user is attached by our 'protect' middleware which runs before this
    if (!req.user) {
      return cb(new Error('User not authenticated for file upload'), null);
    }
    
    // Create a unique filename: <userId><extension>
    const fileExt = path.extname(file.originalname);
    const uniqueFilename = `${req.user._id}${fileExt}`;
    cb(null, uniqueFilename);
  },
});

// --- File Type Filter ---
// Ensure we only accept image files
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const mimetype = allowedTypes.test(file.mimetype);
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Error: Images Only!'), false);
  }
};

// --- Initialize Multer ---
const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB file size limit
  fileFilter: fileFilter,
});

// Export a single-file upload middleware named 'profileImage'
module.exports = upload.single('profileImage');