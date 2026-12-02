import multer from 'multer';
import fs from 'fs';
fs.mkdirSync('uploads', { recursive: true });
export default multer({
  storage: multer.diskStorage({
    destination: 'uploads',
    filename: (r, f, cb) => cb(null, Date.now() + '-' + f.originalname.replace(/\s+/g, '_')),
  }),
  fileFilter: (r, f, cb) => f.mimetype === 'application/pdf' ? cb(null, true) : cb(new Error('Only PDF files are allowed')),
  limits: { fileSize: 5 * 1024 * 1024 },
});
