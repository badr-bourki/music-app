import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = process.env.UPLOAD_TEMP_DIR || './uploads';
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'audio/mpeg',
    'audio/wav',
    'audio/webm',
    'audio/ogg',
    'image/jpeg',
    'image/png',
    'image/webp',
  ];

  const allowedExts = ['.mp3', '.wav', '.webm', '.ogg', '.jpg', '.jpeg', '.png', '.webp'];

  if (
    allowedMimes.includes(file.mimetype) ||
    allowedExts.includes(path.extname(file.originalname).toLowerCase())
  ) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} not allowed`), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: process.env.UPLOAD_MAX_SIZE || 52428800, // 50MB
  },
});

export const uploadSingle = (fieldName) => upload.single(fieldName);
export const uploadFields = (fields) => upload.fields(fields);
