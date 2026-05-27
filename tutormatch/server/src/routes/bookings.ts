import { Router, Request, Response } from 'express';
import { Booking } from '../models/Booking';
import { Lesson } from '../models/Lesson';
import { User } from '../models/User';
import { TutorProfile } from '../models/TutorProfile';

const router = Router();

// POST /api/bookings  — body: { uid, lessonId, scheduledAt? }
router.post('/', async (req: Request, res: Response) => {
  const { uid, lessonId, scheduledAt } = req.body;
  if (!uid || !lessonId) { res.status(400).json({ error: 'Missing uid or lessonId' }); return; }

  const student = await User.findOne({ firebaseUid: uid });
  if (!student) { res.status(404).json({ error: 'User not found' }); return; }

  const lesson = await Lesson.findById(lessonId);
  if (!lesson) { res.status(404).json({ error: 'Lesson not found' }); return; }
  if (lesson.status !== 'active') { res.status(400).json({ error: 'Lesson is not available' }); return; }
  if (lesson.tutorFirebaseUid === uid) { res.status(400).json({ error: 'Cannot book your own lesson' }); return; }

  // Check for duplicate booking
  const existing = await Booking.findOne({
    studentId: student._id,
    lessonId: lesson._id,
    status: { $in: ['pending', 'confirmed'] },
  });
  if (existing) { res.status(409).json({ error: 'You have already booked this lesson' }); return; }

  // Check wallet balance
  const studentBalance = student.walletBalance ?? 0;
  if (studentBalance < lesson.price) {
    res.status(402).json({
      error: `Insufficient balance. You need ₦${lesson.price.toLocaleString()} but have ₦${studentBalance.toLocaleString()}.`,
      required: lesson.price,
      balance: studentBalance,
    });
    return;
  }

  // Deduct from student, credit tutor
  const tutor = await User.findOne({ firebaseUid: lesson.tutorFirebaseUid });
  if (!tutor) { res.status(404).json({ error: 'Tutor account not found' }); return; }

  student.walletBalance = studentBalance - lesson.price;
  tutor.walletBalance = (tutor.walletBalance ?? 0) + lesson.price;
  await Promise.all([student.save(), tutor.save()]);

  const booking = await Booking.create({
    studentId: student._id,
    tutorProfileId: lesson.tutorId,
    lessonId: lesson._id,
    scheduledAt: scheduledAt ? new Date(scheduledAt) : new Date(),
    duration: lesson.duration,
    totalPrice: lesson.price,
    currency: lesson.currency,
    status: 'confirmed',
  });

  await Lesson.findByIdAndUpdate(lesson._id, { $inc: { totalBookings: 1 } });

  res.status(201).json({ booking });
});

// GET /api/bookings?uid=
router.get('/', async (req: Request, res: Response) => {
  const uid = req.query.uid as string;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const student = await User.findOne({ firebaseUid: uid });
  if (!student) { res.status(404).json({ error: 'User not found' }); return; }

  const bookings = await Booking.find({ studentId: student._id })
    .sort({ createdAt: -1 })
    .populate({
      path: 'lessonId',
      select: 'title category subject tags price currency duration coverImage tutorFirebaseUid',
    })
    .populate({
      path: 'tutorProfileId',
      select: 'headline rating profilePhoto userId',
      populate: { path: 'userId', select: 'displayName' },
    });

  res.json({ bookings });
});

// PATCH /api/bookings/:id/cancel  — body: { uid }
router.patch('/:id/cancel', async (req: Request, res: Response) => {
  const { uid } = req.body;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const student = await User.findOne({ firebaseUid: uid });
  if (!student) { res.status(404).json({ error: 'User not found' }); return; }

  const booking = await Booking.findOne({ _id: req.params.id, studentId: student._id });
  if (!booking) { res.status(404).json({ error: 'Booking not found' }); return; }
  if (booking.status === 'cancelled') { res.status(400).json({ error: 'Already cancelled' }); return; }
  if (booking.status === 'completed') { res.status(400).json({ error: 'Cannot cancel a completed booking' }); return; }

  // Populate lesson to get tutorFirebaseUid
  await booking.populate('lessonId');
  const lesson = booking.lessonId as unknown as import('../models/Lesson').ILesson;

  const tutor = await User.findOne({ firebaseUid: lesson.tutorFirebaseUid });

  booking.status = 'cancelled';
  await booking.save();
  await Lesson.findByIdAndUpdate(lesson._id, { $inc: { totalBookings: -1 } });

  // Refund student, deduct from tutor
  student.walletBalance = (student.walletBalance ?? 0) + booking.totalPrice;
  if (tutor) {
    const tutorBalance = tutor.walletBalance ?? 0;
    tutor.walletBalance = tutorBalance - Math.min(tutorBalance, booking.totalPrice);
    await Promise.all([student.save(), tutor.save()]);
  } else {
    await student.save();
  }

  res.json({ booking });
});

export default router;
