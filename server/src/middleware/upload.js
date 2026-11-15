import multer from 'multer';
import path from 'path';
import { UPLOAD_DIR } from '../config.js';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `complaint-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  // Strictly allow JPG and PNG as requested
  const allowedMime = ['image/jpeg', 'image/png'];
  const allowedExts = ['.jpg', '.jpeg', '.png'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedMime.includes(file.mimetype) && allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Only JPG and PNG image files are allowed.'), false);
  }
};

// Multer upload allowing up to 3 attachments (field: "images" or legacy "image")
export const uploadComplaintImages = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file
    files: 3 // up to 3 files
  },
  fileFilter
}).fields([
  { name: 'images', maxCount: 3 },
  { name: 'image', maxCount: 1 }
]);

// Backward compatibility export
export const uploadComplaintImage = uploadComplaintImages;
