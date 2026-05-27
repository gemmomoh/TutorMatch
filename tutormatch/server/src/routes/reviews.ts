import { Router, Request, Response } from 'express';
import { User } from '../models/User';
import { Booking } from '../models/Booking';
import { Review } from '../models/Review';
import { TutorProfile } from '../models/TutorProfile';

const router = Router();

// POST /api/reviews  — body: { uid, bookingId, rating, comment }
router.post('/', async (req: Request, res: Response) => {
  const { uid, bookingId, rating, comment } = req.body;
  if (!uid || !bookingId || !rating) {
    res.status(400).json({ error: 'Missing uid, bookingId, or rating' });
    return;
  }

  const student = await User.findOne({ firebaseUid: uid });
  if (!student) { res.status(404).json({ error: 'User not found' }); return; }

  const booking = await Booking.findOne({ _id: bookingId, studentId: student._id });
  if (!booking) { res.status(404).json({ error: 'Booking not found' }); return; }

  if (booking.status !== 'confirmed' && booking.status !== 'completed') {
    res.status(400).json({ error: 'Booking must be confirmed or completed to leave a review' });
    return;
  }

  // Check for duplicate review
  const existingReview = await Review.findOne({ bookingId: booking._id });
  if (existingReview) {
    res.status(409).json({ error: 'A review already exists for this booking' });
    return;
  }

  booking.status = 'completed';
  await booking.save();

  const review = await Review.create({
    studentId: student._id,
    tutorProfileId: booking.tutorProfileId,
    bookingId: booking._id,
    rating,
    comment: comment ?? '',
  });

  res.status(201).json({ review });
});

// GET /api/reviews?tutorUid=
router.get('/', async (req: Request, res: Response) => {
  const tutorUid = req.query.tutorUid as string;
  if (!tutorUid) { res.status(400).json({ error: 'Missing tutorUid' }); return; }

  const profile = await TutorProfile.findOne({ firebaseUid: tutorUid });
  if (!profile) { res.status(404).json({ error: 'Tutor profile not found' }); return; }

  const reviews = await Review.find({ tutorProfileId: profile._id })
    .sort({ createdAt: -1 })
    .populate('studentId', 'displayName photoURL');

  res.json({ reviews });
});

export default router;
