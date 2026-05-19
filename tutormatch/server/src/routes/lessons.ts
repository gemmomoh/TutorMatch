import { Router, Request, Response } from 'express';
import { Lesson } from '../models/Lesson';

const router = Router();

// GET /api/lessons?category=&subject=&page=&limit=
router.get('/', async (req: Request, res: Response) => {
  const { category, subject, search, page = '1', limit = '20' } = req.query;

  const filter: Record<string, unknown> = { status: 'active' };
  if (category) filter.category = category;
  if (subject) filter.subject = subject;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
      { subject: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page as string, 10));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10)));

  const [lessons, total] = await Promise.all([
    Lesson.find(filter)
      .sort({ totalBookings: -1, createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('tutorId', 'headline rating totalReviews profilePhoto'),
    Lesson.countDocuments(filter),
  ]);

  res.json({ lessons, total, page: pageNum, pages: Math.ceil(total / limitNum) });
});

export default router;
