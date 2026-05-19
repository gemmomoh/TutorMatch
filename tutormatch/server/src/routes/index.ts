import { Router } from 'express';
import authRoutes from './auth';
import tutorRoutes from './tutor';
import lessonRoutes from './lessons';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'API running' });
});

router.use('/auth', authRoutes);
router.use('/tutor', tutorRoutes);
router.use('/lessons', lessonRoutes);

export default router;
