import { Router, Request, Response } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';

const router = Router();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

const documentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only image and PDF files are allowed'));
    }
  },
});

// POST /api/upload/image
router.post('/image', upload.single('image'), async (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ error: 'No image provided' });
    return;
  }

  const stream = cloudinary.uploader.upload_stream(
    { folder: 'lesson-covers', resource_type: 'image' },
    (error, result) => {
      if (error || !result) {
        res.status(500).json({ error: 'Upload to Cloudinary failed' });
        return;
      }
      res.json({ url: result.secure_url });
    }
  );

  Readable.from(req.file.buffer).pipe(stream);
});

// POST /api/upload/document
router.post('/document', documentUpload.single('document'), async (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ error: 'No document provided' });
    return;
  }

  const resourceType = req.file.mimetype === 'application/pdf' ? 'raw' : 'image';

  const stream = cloudinary.uploader.upload_stream(
    { folder: 'credentials', resource_type: resourceType },
    (error, result) => {
      if (error || !result) {
        res.status(500).json({ error: 'Upload to Cloudinary failed' });
        return;
      }
      res.json({ url: result.secure_url });
    }
  );

  Readable.from(req.file.buffer).pipe(stream);
});

// POST /api/upload/avatar
router.post('/avatar', upload.single('avatar'), async (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ error: 'No image provided' });
    return;
  }

  const stream = cloudinary.uploader.upload_stream(
    { folder: 'avatars', resource_type: 'image' },
    (error, result) => {
      if (error || !result) {
        res.status(500).json({ error: 'Upload to Cloudinary failed' });
        return;
      }
      res.json({ url: result.secure_url });
    }
  );

  Readable.from(req.file.buffer).pipe(stream);
});

export default router;
