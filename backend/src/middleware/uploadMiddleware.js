const fs = require('fs');
const path = require('path');
const multer = require('multer');
const ApiError = require('../utils/ApiError');

// Writable upload directory. Local development and Render use backend/uploads;
// on read-only serverless filesystems (Vercel) fall back to the temp directory.
function resolveUploadsRoot() {
  const preferred = path.resolve(__dirname, '../../uploads');
  try {
    if (!fs.existsSync(preferred)) {
      fs.mkdirSync(preferred, { recursive: true });
    }
    fs.accessSync(preferred, fs.constants.W_OK);
    return preferred;
  } catch {
    const fallback = path.join(require('os').tmpdir(), 'novamart-uploads');
    fs.mkdirSync(fallback, { recursive: true });
    return fallback;
  }
}

const uploadsRoot = resolveUploadsRoot();

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsRoot);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
    const safeExt = /^\.[a-z0-9]+$/.test(ext) ? ext : '.png';
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `img-${uniqueSuffix}${safeExt}`);
  },
});

const fileFilter = (_req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(new ApiError(400, 'Only image files (JPEG, PNG, WebP, GIF, SVG) are allowed.'));
  }
  return cb(null, true);
};

const uploadImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

function buildUploadedFileUrl(file) {
  if (!file) return null;
  return `/uploads/${file.filename}`;
}

module.exports = { uploadImage, buildUploadedFileUrl, uploadsRoot };
