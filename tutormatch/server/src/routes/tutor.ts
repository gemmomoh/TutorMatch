import { Router, Request, Response } from 'express';
import { User } from '../models/User';
import { TutorProfile } from '../models/TutorProfile';
import { Lesson } from '../models/Lesson';
import { Booking } from '../models/Booking';

const router = Router();

// POST /api/tutor/apply  — body includes uid + profile fields
router.post('/apply', async (req: Request, res: Response) => {
  const { uid, headline, bio, category, subjects, tags,
    hourlyRate, currency, languages, location,
    timezone, availability, education, yearsExperience, format } = req.body;

  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const user = await User.findOne({ firebaseUid: uid });
  if (!user) { res.status(404).json({ error: 'User not found' }); return; }

  const existing = await TutorProfile.findOne({ firebaseUid: uid });
  if (existing) {
    res.status(409).json({ error: 'Tutor profile already exists', profile: existing });
    return;
  }

  if (!headline || !bio || !category || !subjects?.length || !hourlyRate) {
    res.status(400).json({ error: 'Missing required fields' });
    return;
  }

  const profile = await TutorProfile.create({
    userId: user._id,
    firebaseUid: uid,
    headline, bio, category, subjects,
    tags: tags ?? [],
    hourlyRate,
    currency: currency ?? 'NGN',
    languages: languages ?? ['English'],
    location: location ?? '',
    timezone: timezone ?? 'UTC',
    availability: availability ?? [],
    education: education ?? [],
    yearsExperience: yearsExperience ?? 0,
    format: format ?? 'online',
    profilePhoto: user.photoURL,
    status: 'active',
  });

  await User.findByIdAndUpdate(user._id, { role: 'tutor', activeRole: 'tutor' });

  res.status(201).json({ profile });
});

// PUT /api/tutor/profile  — update existing tutor profile
router.put('/profile', async (req: Request, res: Response) => {
  const { uid, headline, bio, category, subjects, hourlyRate, currency } = req.body;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const profile = await TutorProfile.findOne({ firebaseUid: uid });
  if (!profile) { res.status(404).json({ error: 'No tutor profile found' }); return; }

  if (headline !== undefined) profile.headline = headline;
  if (bio !== undefined) profile.bio = bio;
  if (category !== undefined) profile.category = category;
  if (subjects !== undefined) profile.subjects = subjects;
  if (hourlyRate !== undefined) profile.hourlyRate = hourlyRate;
  if (currency !== undefined) profile.currency = currency;

  await profile.save();
  res.json({ profile });
});

// GET /api/tutor/list?category=
router.get('/list', async (req: Request, res: Response) => {
  const { category } = req.query;
  const filter: Record<string, unknown> = { status: 'active' };
  if (category) filter.category = category;

  const tutors = await TutorProfile.find(filter)
    .sort({ rating: -1, totalSessions: -1 })
    .limit(50)
    .populate('userId', 'displayName photoURL');

  res.json({ tutors });
});

// GET /api/tutor/profile?uid=
router.get('/profile', async (req: Request, res: Response) => {
  const uid = req.query.uid as string;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  let profile = await TutorProfile.findOne({ firebaseUid: uid }).populate('userId', 'displayName photoURL');
  if (!profile) { res.status(404).json({ error: 'No tutor profile found' }); return; }

  if (profile.status === 'pending') {
    profile.status = 'active';
    await profile.save();
  }

  res.json({ profile });
});

// GET /api/tutor/lessons?uid=
router.get('/lessons', async (req: Request, res: Response) => {
  const uid = req.query.uid as string;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const lessons = await Lesson.find({ tutorFirebaseUid: uid }).sort({ createdAt: -1 });
  res.json({ lessons });
});

// GET /api/tutor/students?uid=
router.get('/students', async (req: Request, res: Response) => {
  const uid = req.query.uid as string;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const profile = await TutorProfile.findOne({ firebaseUid: uid });
  if (!profile) { res.status(404).json({ error: 'No tutor profile found' }); return; }

  // Aggregate bookings grouped by studentId
  const rows = await Booking.aggregate([
    { $match: { tutorProfileId: profile._id, status: { $ne: 'cancelled' } } },
    {
      $group: {
        _id: '$studentId',
        totalSessions: { $sum: 1 },
        lastBookingAt: { $max: '$scheduledAt' },
        statuses: { $addToSet: '$status' },
      },
    },
    { $sort: { lastBookingAt: -1 } },
  ]);

  // Populate student user info
  const studentIds = rows.map(r => r._id);
  const users = await User.find({ _id: { $in: studentIds } }, 'displayName photoURL email firebaseUid');
  const userMap = new Map(users.map(u => [String(u._id), u]));

  const students = rows.map(r => {
    const u = userMap.get(String(r._id));
    const hasActive = r.statuses.includes('pending') || r.statuses.includes('confirmed');
    return {
      studentId: String(r._id),
      displayName: u?.displayName ?? null,
      photoURL: u?.photoURL ?? null,
      firebaseUid: u?.firebaseUid ?? null,
      totalSessions: r.totalSessions,
      lastBookingAt: r.lastBookingAt,
      isActive: hasActive,
    };
  });

  res.json({ students });
});

// GET /api/tutor/featured
router.get('/featured', async (_req: Request, res: Response) => {
  const tutors = await TutorProfile.find({ status: 'active' })
    .sort({ rating: -1 })
    .limit(6)
    .populate('userId', 'displayName photoURL');

  res.json({ tutors });
});

// POST /api/tutor/credentials  — body: { uid, url, label, type }
router.post('/credentials', async (req: Request, res: Response) => {
  const { uid, url, label, type } = req.body;
  if (!uid || !url || !label || !type) {
    res.status(400).json({ error: 'Missing uid, url, label, or type' });
    return;
  }

  const profile = await TutorProfile.findOne({ firebaseUid: uid });
  if (!profile) { res.status(404).json({ error: 'No tutor profile found' }); return; }

  profile.credentials.push({ url, label, type, uploadedAt: new Date() });

  if (profile.verificationStatus === 'unsubmitted') {
    profile.verificationStatus = 'pending';
  }

  await profile.save();
  res.json({ profile });
});

// GET /api/admin/verifications
router.get('/admin/verifications', async (_req: Request, res: Response) => {
  const profiles = await TutorProfile.find({ verificationStatus: 'pending' })
    .populate('userId', 'displayName photoURL');

  res.json({ profiles });
});

// PATCH /api/admin/verify/:id  — body: { approved: boolean }
router.patch('/admin/verify/:id', async (req: Request, res: Response) => {
  const { approved } = req.body;
  if (approved === undefined) { res.status(400).json({ error: 'Missing approved flag' }); return; }

  const profile = await TutorProfile.findById(req.params.id);
  if (!profile) { res.status(404).json({ error: 'Tutor profile not found' }); return; }

  if (approved) {
    profile.verificationStatus = 'verified';
    profile.isVerified = true;
  } else {
    profile.verificationStatus = 'rejected';
  }

  await profile.save();
  res.json({ profile });
});

export default router;
