/**
 * upload.js (Middleware)
 * Multer + Cloudinary storage configuration for file uploads.
 * Uses multer-storage-cloudinary to stream files directly to Cloudinary.
 */

const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

// ── Cloudinary Storage for Project Files ────────────────────────────────────
const projectFileStorage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const folder = `flowdesk/projects/${req.params.projectId || 'general'}`;
    return {
      folder,
      resource_type: 'auto', // Detect type: image, video, raw
      public_id: `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`,
    };
  },
});

// ── Cloudinary Storage for Avatars ──────────────────────────────────────────
const avatarStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'flowdesk/avatars',
    resource_type: 'image',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
  },
});

// ── Cloudinary Storage for Invoice PDFs / Documents ─────────────────────────
const documentStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'flowdesk/documents',
    resource_type: 'raw',
    allowed_formats: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'txt'],
  },
});

// ── File size limits ─────────────────────────────────────────────────────────
const fileSizeLimits = {
  avatar: 5 * 1024 * 1024,       // 5 MB
  document: 20 * 1024 * 1024,    // 20 MB
  projectFile: 100 * 1024 * 1024, // 100 MB
};

// ── MIME type filter ─────────────────────────────────────────────────────────
const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed for avatars'), false);
  }
};

const allFilesFilter = (req, file, cb) => {
  // Accept all file types for project files
  cb(null, true);
};

// ── Multer instances ─────────────────────────────────────────────────────────

/**
 * Upload a single avatar image
 */
const uploadAvatar = multer({
  storage: avatarStorage,
  limits: { fileSize: fileSizeLimits.avatar },
  fileFilter: imageFilter,
}).single('avatar');

/**
 * Upload a single project file (any type)
 */
const uploadProjectFile = multer({
  storage: projectFileStorage,
  limits: { fileSize: fileSizeLimits.projectFile },
  fileFilter: allFilesFilter,
}).single('file');

/**
 * Upload multiple project files (up to 10)
 */
const uploadProjectFiles = multer({
  storage: projectFileStorage,
  limits: { fileSize: fileSizeLimits.projectFile },
  fileFilter: allFilesFilter,
}).array('files', 10);

/**
 * Upload a single document
 */
const uploadDocument = multer({
  storage: documentStorage,
  limits: { fileSize: fileSizeLimits.document },
}).single('document');

/**
 * Middleware wrapper for async Multer errors
 * Converts Multer callbacks into Express promise-style handlers
 */
const handleUpload = (multerMiddleware) => (req, res, next) => {
  multerMiddleware(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'File size exceeds the allowed limit' });
      }
      return res.status(400).json({ success: false, message: err.message || 'File upload error' });
    }
    next();
  });
};

module.exports = {
  uploadAvatar: handleUpload(uploadAvatar),
  uploadProjectFile: handleUpload(uploadProjectFile),
  uploadProjectFiles: handleUpload(uploadProjectFiles),
  uploadDocument: handleUpload(uploadDocument),
};
