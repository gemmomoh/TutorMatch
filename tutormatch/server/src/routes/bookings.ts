import { Router, Request, Response } from 'express';
import { Booking } from '../models/Booking';
import { Lesson } from '../models/Lesson';
import { User } from '../models/User';
import { Transaction } from '../models/Transaction';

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

  const studentBalanceBefore = studentBalance;
  const tutorBalanceBefore = tutor.walletBalance ?? 0;

  student.walletBalance = studentBalance - lesson.price;
  tutor.walletBalance = tutorBalanceBefore + lesson.price;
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

  await Promise.all([
    Lesson.findByIdAndUpdate(lesson._id, { $inc: { totalBookings: 1 } }),
    Transaction.create({
      userFirebaseUid: uid,
      type: 'payment',
      amount: lesson.price,
      balanceBefore: studentBalanceBefore,
      balanceAfter: student.walletBalance,
      description: `Lesson booking: ${lesson.title}`,
      relatedBookingId: booking._id,
    }),
    Transaction.create({
      userFirebaseUid: lesson.tutorFirebaseUid,
      type: 'earning',
      amount: lesson.price,
      balanceBefore: tutorBalanceBefore,
      balanceAfter: tutor.walletBalance,
      description: `Earning from lesson: ${lesson.title}`,
      relatedBookingId: booking._id,
    }),
  ]);

  res.status(201).json({ booking });
});

// GET /api/bookings/tutor?uid= — bookings for a tutor's lessons
router.get('/tutor', async (req: Request, res: Response) => {
  const uid = req.query.uid as string;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const { TutorProfile } = await import('../models/TutorProfile');
  const profile = await TutorProfile.findOne({ firebaseUid: uid }, '_id');
  if (!profile) { res.status(404).json({ error: 'Tutor profile not found' }); return; }

  const bookings = await Booking.find({
    tutorProfileId: profile._id,
    status: { $in: ['confirmed', 'completed'] },
  })
    .sort({ scheduledAt: 1 })
    .populate({ path: 'lessonId', select: 'title category subject price currency duration coverImage' })
    .populate({ path: 'studentId', select: 'displayName photoURL firebaseUid' });

  res.json({ bookings });
});

// PATCH /api/bookings/:id/complete  — body: { uid } (tutor marks session done)
router.patch('/:id/complete', async (req: Request, res: Response) => {
  const { uid } = req.body;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const { TutorProfile } = await import('../models/TutorProfile');
  const profile = await TutorProfile.findOne({ firebaseUid: uid }, '_id');
  if (!profile) { res.status(404).json({ error: 'Tutor profile not found' }); return; }

  const booking = await Booking.findOne({ _id: req.params.id, tutorProfileId: profile._id });
  if (!booking) { res.status(404).json({ error: 'Booking not found' }); return; }
  if (booking.status === 'completed') { res.status(400).json({ error: 'Already completed' }); return; }
  if (booking.status !== 'confirmed') { res.status(400).json({ error: 'Booking is not confirmed' }); return; }

  booking.status = 'completed';
  await booking.save();

  await TutorProfile.findByIdAndUpdate(profile._id, { $inc: { totalSessions: 1 } });

  res.json({ booking });
});

// GET /api/bookings/between?uid=A&otherUid=B — active bookings between two users
router.get('/between', async (req: Request, res: Response) => {
  const { uid, otherUid } = req.query as { uid: string; otherUid: string };
  if (!uid || !otherUid) { res.status(400).json({ error: 'Missing uid or otherUid' }); return; }

  const [userA, userB] = await Promise.all([
    User.findOne({ firebaseUid: uid }),
    User.findOne({ firebaseUid: otherUid }),
  ]);
  if (!userA || !userB) { res.status(404).json({ error: 'User not found' }); return; }

  // Find bookings where A is student and B is tutor, or B is student and A is tutor
  const { TutorProfile } = await import('../models/TutorProfile');
  const [profileA, profileB] = await Promise.all([
    TutorProfile.findOne({ firebaseUid: uid }, '_id'),
    TutorProfile.findOne({ firebaseUid: otherUid }, '_id'),
  ]);

  const orClauses: object[] = [];
  if (profileB) orClauses.push({ studentId: userA._id, tutorProfileId: profileB._id });
  if (profileA) orClauses.push({ studentId: userB._id, tutorProfileId: profileA._id });

  if (orClauses.length === 0) { res.json({ bookings: [] }); return; }

  const bookings = await Booking.find({
    $or: orClauses,
    status: { $in: ['pending', 'confirmed'] },
  })
    .sort({ createdAt: -1 })
    .populate({ path: 'lessonId', select: 'title category subject price currency duration coverImage' })
    .populate({ path: 'tutorProfileId', select: 'headline rating profilePhoto userId', populate: { path: 'userId', select: 'displayName' } });

  res.json({ bookings });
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

  // Populate lesson to get tutorFirebaseUid and title
  await booking.populate('lessonId');
  const lesson = booking.lessonId as unknown as import('../models/Lesson').ILesson;

  const tutor = await User.findOne({ firebaseUid: lesson.tutorFirebaseUid });

  booking.status = 'cancelled';
  await booking.save();
  await Lesson.findByIdAndUpdate(lesson._id, { $inc: { totalBookings: -1 } });

  const studentBalanceBefore = student.walletBalance ?? 0;
  student.walletBalance = studentBalanceBefore + booking.totalPrice;

  const txPromises: Promise<unknown>[] = [
    student.save(),
    Transaction.create({
      userFirebaseUid: uid,
      type: 'refund',
      amount: booking.totalPrice,
      balanceBefore: studentBalanceBefore,
      balanceAfter: student.walletBalance,
      description: `Refund: ${lesson.title}`,
      relatedBookingId: booking._id,
    }),
  ];

  if (tutor) {
    const tutorBalanceBefore = tutor.walletBalance ?? 0;
    const deduction = Math.min(tutorBalanceBefore, booking.totalPrice);
    tutor.walletBalance = tutorBalanceBefore - deduction;
    txPromises.push(
      tutor.save(),
      Transaction.create({
        userFirebaseUid: lesson.tutorFirebaseUid,
        type: 'refund_debit',
        amount: deduction,
        balanceBefore: tutorBalanceBefore,
        balanceAfter: tutor.walletBalance,
        description: `Booking cancelled: ${lesson.title}`,
        relatedBookingId: booking._id,
      })
    );
  }

  await Promise.all(txPromises);

  res.json({ booking });
});

export default router;
