import { Router, Request, Response } from 'express';
import { TutorProfile } from '../models/TutorProfile';
import { Lesson } from '../models/Lesson';

const router = Router();

// GET /api/stats
router.get('/', async (_req: Request, res: Response) => {
  const [tutorCount, lessonCount, sessionAgg, verifiedCount] = await Promise.all([
    TutorProfile.countDocuments({ status: 'active' }),
    Lesson.countDocuments({ status: 'active' }),
    TutorProfile.aggregate([
      { $group: { _id: null, total: { $sum: '$totalSessions' } } },
    ]),
    TutorProfile.countDocuments({ isVerified: true }),
  ]);

  const totalSessions: number = sessionAgg.length > 0 ? (sessionAgg[0].total as number) : 0;

  res.json({ tutorCount, lessonCount, totalSessions, verifiedCount });
});

export default router;
