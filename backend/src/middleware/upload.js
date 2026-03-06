import multer from 'multer';
import path from 'path';
import { logger } from '../utils/logger.js';

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(process.cwd(), 'uploads');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: timestamp + random string + original extension
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const filename = `travelmate-${uniqueSuffix}${ext}`;
    cb(null, filename);
  }
});

// File filter - only allow images and PDFs
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/jpg',
    'image/webp',
    'application/pdf'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type: ${file.mimetype}. Only JPG, PNG, WEBP, and PDF allowed.`), false);
  }
};

// Multer configuration
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 5 // Max 5 files per request
  },
  fileFilter: fileFilter
});

// Single file upload middleware
export const uploadSingle = (fieldName = 'file') => {
  return (req, res, next) => {
    upload.single(fieldName)(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        // Multer-specific errors
        logger.error('Multer upload error:', err);
        return res.status(400).json({
          success: false,
          message: `Upload failed: ${err.message}`
        });
      } else if (err) {
        // Custom validation errors
        logger.error('File validation error:', err);
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      
      // Success - file info available in req.file
      if (req.file) {
        logger.info(`File uploaded: ${req.file.filename} (${req.file.size} bytes)`);
        
        // Add file URL to request for easy access in controllers
        req.fileUrl = `/uploads/${req.file.filename}`;
      }
      
      next();
    });
  };
};

// Multiple files upload middleware
export const uploadMultiple = (fieldName = 'files', maxCount = 5) => {
  return (req, res, next) => {
    upload.array(fieldName, maxCount)(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        logger.error('Multer upload error:', err);
        return res.status(400).json({
          success: false,
          message: `Upload failed: ${err.message}`
        });
      } else if (err) {
        logger.error('File validation error:', err);
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      
      // Success - files info available in req.files
      if (req.files && req.files.length > 0) {
        logger.info(`Uploaded ${req.files.length} files`);
        
        // Add file URLs to request
        req.fileUrls = req.files.map(file => `/uploads/${file.filename}`);
      }
      
      next();
    });
  };
};

// Memory storage for small files (e.g., avatar uploads)
const memoryStorage = multer.memoryStorage();

export const uploadMemory = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 2 * 1024 * 1024 // 2MB limit for memory storage
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only images allowed for avatar uploads'), false);
    }
  }
});

// Error handler middleware for upload routes
export const handleUploadError = (err, req, res, next) => {
  if (err) {
    logger.error('Upload error handler:', err);
    return res.status(500).json({
      success: false,
      message: 'Unexpected upload error',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
  next();
};

// Ensure uploads directory exists
import fs from 'fs';
const ensureUploadsDir = () => {
  const uploadPath = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
    logger.info(`Created uploads directory at: ${uploadPath}`);
  }
};

// Initialize on module load
ensureUploadsDir();

export default {
  uploadSingle,
  uploadMultiple,
  uploadMemory,
  handleUploadError
};