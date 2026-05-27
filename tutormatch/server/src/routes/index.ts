import { Router } from 'express';
import authRoutes from './auth';
import tutorRoutes from './tutor';
import lessonRoutes from './lessons';
import walletRoutes from './wallet';
import uploadRoutes from './upload';
import bookingRoutes from './bookings';
import reviewRoutes from './reviews';
import statsRoutes from './stats';
import messageRoutes from './messages';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'API running' });
});

router.use('/auth', authRoutes);
router.use('/tutor', tutorRoutes);
router.use('/lessons', lessonRoutes);
router.use('/wallet', walletRoutes);
router.use('/upload', uploadRoutes);
router.use('/bookings', bookingRoutes);
router.use('/reviews', reviewRoutes);
router.use('/stats', statsRoutes);
router.use('/messages', messageRoutes);

export default router;
