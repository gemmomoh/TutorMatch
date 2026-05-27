import { Router, Request, Response } from 'express';
import { Lesson } from '../models/Lesson';
import { TutorProfile } from '../models/TutorProfile';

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
      .populate({
        path: 'tutorId',
        select: 'headline rating totalReviews totalSessions profilePhoto userId',
        populate: { path: 'userId', select: 'displayName' },
      }),
    Lesson.countDocuments(filter),
  ]);

  res.json({ lessons, total, page: pageNum, pages: Math.ceil(total / limitNum) });
});

// GET /api/lessons/:id
router.get('/:id', async (req: Request, res: Response) => {
  const lesson = await Lesson.findById(req.params.id).populate({
    path: 'tutorId',
    select: 'headline bio rating totalReviews totalSessions profilePhoto userId firebaseUid',
    populate: { path: 'userId', select: 'displayName photoURL' },
  });
  if (!lesson) { res.status(404).json({ error: 'Lesson not found' }); return; }
  res.json({ lesson });
});

// POST /api/lessons
router.post('/', async (req: Request, res: Response) => {
  const { uid, title, description, category, subject, tags,
    price, currency, duration, format, maxStudents, coverImage, status } = req.body;

  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }
  if (!title || !description || !category || !subject || !price || !duration) {
    res.status(400).json({ error: 'Missing required fields' }); return;
  }

  const profile = await TutorProfile.findOne({ firebaseUid: uid });
  if (!profile) { res.status(404).json({ error: 'Tutor profile not found' }); return; }

  const lesson = await Lesson.create({
    tutorId: profile._id,
    tutorFirebaseUid: uid,
    title,
    description,
    category,
    subject,
    tags: tags ?? [],
    price: Number(price),
    currency: currency ?? 'NGN',
    duration: Number(duration),
    format: format ?? 'online',
    maxStudents: maxStudents ?? 1,
    coverImage: coverImage ?? null,
    status: status ?? 'draft',
  });

  res.status(201).json({ lesson });
});

export default router;
