import { Router, Request, Response } from 'express';
import admin from '../config/firebaseAdmin';
import { User } from '../models/User';
import { TutorProfile } from '../models/TutorProfile';

const router = Router();

// POST /api/tutor/apply
// Student submits tutor application — creates TutorProfile, updates user role
router.post('/apply', async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  let decoded;
  try {
    decoded = await admin.auth().verifyIdToken(authHeader.split('Bearer ')[1]);
  } catch {
    res.status(401).json({ error: 'Invalid token' });
    return;
  }

  const user = await User.findOne({ firebaseUid: decoded.uid });
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  const existing = await TutorProfile.findOne({ firebaseUid: decoded.uid });
  if (existing) {
    res.status(409).json({ error: 'Tutor profile already exists', profile: existing });
    return;
  }

  const {
    headline, bio, category, subjects, tags,
    hourlyRate, currency, languages, location,
    timezone, availability, education, yearsExperience, format,
  } = req.body;

  if (!headline || !bio || !category || !subjects?.length || !hourlyRate) {
    res.status(400).json({ error: 'Missing required fields' });
    return;
  }

  const profile = await TutorProfile.create({
    userId: user._id,
    firebaseUid: decoded.uid,
    headline,
    bio,
    category,
    subjects,
    tags: tags ?? [],
    hourlyRate,
    currency: currency ?? 'USD',
    languages: languages ?? ['English'],
    location: location ?? '',
    timezone: timezone ?? 'UTC',
    availability: availability ?? [],
    education: education ?? [],
    yearsExperience: yearsExperience ?? 0,
    format: format ?? 'online',
    profilePhoto: user.photoURL,
    status: 'pending',
  });

  await User.findByIdAndUpdate(user._id, { role: 'tutor' });

  res.status(201).json({ profile });
});

// GET /api/tutor/profile
// Get the logged-in user's tutor profile
router.get('/profile', async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  let decoded;
  try {
    decoded = await admin.auth().verifyIdToken(authHeader.split('Bearer ')[1]);
  } catch {
    res.status(401).json({ error: 'Invalid token' });
    return;
  }

  const profile = await TutorProfile.findOne({ firebaseUid: decoded.uid });
  if (!profile) {
    res.status(404).json({ error: 'No tutor profile found' });
    return;
  }

  res.json({ profile });
});

export default router;
