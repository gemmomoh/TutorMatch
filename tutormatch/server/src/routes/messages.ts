import { Router, Request, Response } from 'express';
import { Message } from '../models/Message';
import { User } from '../models/User';
import { Lesson } from '../models/Lesson';
import { Booking } from '../models/Booking';
import { Transaction } from '../models/Transaction';

const router = Router();

// GET /api/messages/conversations?uid=
router.get('/conversations', async (req: Request, res: Response) => {
  const { uid } = req.query as { uid: string };
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const conversations = await Message.aggregate([
    { $match: { $or: [{ senderUid: uid }, { receiverUid: uid }] } },
    {
      $addFields: {
        partnerUid: { $cond: [{ $eq: ['$senderUid', uid] }, '$receiverUid', '$senderUid'] },
      },
    },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: '$partnerUid',
        lastMessage: { $first: '$$ROOT' },
        unreadCount: {
          $sum: {
            $cond: [
              { $and: [{ $eq: ['$receiverUid', uid] }, { $eq: ['$read', false] }] },
              1,
              0,
            ],
          },
        },
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: 'firebaseUid',
        as: 'partnerInfo',
      },
    },
    { $addFields: { partnerInfo: { $arrayElemAt: ['$partnerInfo', 0] } } },
    { $sort: { 'lastMessage.createdAt': -1 } },
  ]);

  res.json({ conversations });
});

// GET /api/messages/thread?uid=&otherUid=
router.get('/thread', async (req: Request, res: Response) => {
  const { uid, otherUid } = req.query as { uid: string; otherUid: string };
  if (!uid || !otherUid) { res.status(400).json({ error: 'Missing uid or otherUid' }); return; }

  const messages = await Message.find({
    $or: [
      { senderUid: uid, receiverUid: otherUid },
      { senderUid: otherUid, receiverUid: uid },
    ],
  }).sort({ createdAt: 1 });

  res.json({ messages });
});

// GET /api/messages/user-info?uid=
router.get('/user-info', async (req: Request, res: Response) => {
  const { uid } = req.query as { uid: string };
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const user = await User.findOne({ firebaseUid: uid }).select('firebaseUid displayName photoURL role');
  if (!user) { res.status(404).json({ error: 'User not found' }); return; }

  res.json({ user });
});

// POST /api/messages  — body: { senderUid, receiverUid, content }
router.post('/', async (req: Request, res: Response) => {
  const { senderUid, receiverUid, content } = req.body;
  if (!senderUid || !receiverUid || !content?.trim()) {
    res.status(400).json({ error: 'Missing senderUid, receiverUid, or content' });
    return;
  }

  const receiver = await User.findOne({ firebaseUid: receiverUid });
  if (!receiver) { res.status(404).json({ error: 'Receiver not found' }); return; }

  const message = await Message.create({ senderUid, receiverUid, content: content.trim() });
  res.status(201).json({ message });
});

// PATCH /api/messages/read  — body: { uid, otherUid }
router.patch('/read', async (req: Request, res: Response) => {
  const { uid, otherUid } = req.body;
  if (!uid || !otherUid) { res.status(400).json({ error: 'Missing uid or otherUid' }); return; }

  await Message.updateMany(
    { senderUid: otherUid, receiverUid: uid, read: false },
    { $set: { read: true } }
  );

  res.json({ ok: true });
});

// POST /api/messages/offer — tutor sends a custom offer
router.post('/offer', async (req: Request, res: Response) => {
  const { senderUid, receiverUid, lessonId, title, description, price, currency, duration, scheduledAt } = req.body;
  if (!senderUid || !receiverUid || !lessonId || !title || price == null || !duration || !scheduledAt) {
    res.status(400).json({ error: 'Missing required fields' }); return;
  }

  const sender = await User.findOne({ firebaseUid: senderUid });
  if (!sender) { res.status(404).json({ error: 'Sender not found' }); return; }
  if (sender.activeRole !== 'tutor') { res.status(403).json({ error: 'Only tutors can send offers' }); return; }

  const receiver = await User.findOne({ firebaseUid: receiverUid });
  if (!receiver) { res.status(404).json({ error: 'Receiver not found' }); return; }

  const lesson = await Lesson.findById(lessonId);
  if (!lesson) { res.status(404).json({ error: 'Lesson not found' }); return; }
  if (lesson.tutorFirebaseUid !== senderUid) { res.status(403).json({ error: 'Lesson does not belong to you' }); return; }
  if (lesson.status !== 'active') { res.status(400).json({ error: 'Lesson is not active' }); return; }

  const message = await Message.create({
    senderUid,
    receiverUid,
    content: '',
    type: 'offer',
    offerData: {
      title: title.trim(),
      description: (description || '').trim(),
      price: Number(price),
      currency: currency || lesson.currency || 'NGN',
      duration: Number(duration),
      scheduledAt: new Date(scheduledAt),
      lessonId: lesson._id,
      tutorProfileId: lesson.tutorId,
      status: 'pending',
    },
  });

  res.status(201).json({ message });
});

// POST /api/messages/offer/:id/accept — student accepts offer
router.post('/offer/:id/accept', async (req: Request, res: Response) => {
  const { uid } = req.body;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const message = await Message.findById(req.params.id);
  if (!message) { res.status(404).json({ error: 'Message not found' }); return; }
  if (message.type !== 'offer') { res.status(400).json({ error: 'Not an offer message' }); return; }
  if (message.receiverUid !== uid) { res.status(403).json({ error: 'Not authorized' }); return; }
  if (message.offerData?.status !== 'pending') {
    res.status(400).json({ error: `Offer is already ${message.offerData?.status}` }); return;
  }

  const od = message.offerData!;

  const student = await User.findOne({ firebaseUid: uid });
  if (!student) { res.status(404).json({ error: 'Student not found' }); return; }

  const studentBalance = student.walletBalance ?? 0;
  if (studentBalance < od.price) {
    res.status(402).json({
      error: `Insufficient balance. You need ₦${od.price.toLocaleString()} but have ₦${studentBalance.toLocaleString()}.`,
      required: od.price,
      balance: studentBalance,
    });
    return;
  }

  // Check duplicate booking
  const existing = await Booking.findOne({
    studentId: student._id,
    lessonId: od.lessonId,
    status: { $in: ['pending', 'confirmed'] },
  });
  if (existing) { res.status(409).json({ error: 'You already have an active booking for this lesson' }); return; }

  const lesson = await Lesson.findById(od.lessonId);
  if (!lesson) { res.status(404).json({ error: 'Lesson not found' }); return; }

  const tutor = await User.findOne({ firebaseUid: lesson.tutorFirebaseUid });
  if (!tutor) { res.status(404).json({ error: 'Tutor account not found' }); return; }

  const studentBalanceBefore = studentBalance;
  const tutorBalanceBefore = tutor.walletBalance ?? 0;
  student.walletBalance = studentBalance - od.price;
  tutor.walletBalance = tutorBalanceBefore + od.price;
  await Promise.all([student.save(), tutor.save()]);

  const booking = await Booking.create({
    studentId: student._id,
    tutorProfileId: od.tutorProfileId,
    lessonId: od.lessonId,
    scheduledAt: od.scheduledAt,
    duration: od.duration,
    totalPrice: od.price,
    currency: od.currency,
    status: 'confirmed',
  });

  await Promise.all([
    Lesson.findByIdAndUpdate(od.lessonId, { $inc: { totalBookings: 1 } }),
    Transaction.create({
      userFirebaseUid: uid,
      type: 'payment',
      amount: od.price,
      balanceBefore: studentBalanceBefore,
      balanceAfter: student.walletBalance,
      description: `Lesson booking (offer): ${od.title}`,
      relatedBookingId: booking._id,
    }),
    Transaction.create({
      userFirebaseUid: lesson.tutorFirebaseUid,
      type: 'earning',
      amount: od.price,
      balanceBefore: tutorBalanceBefore,
      balanceAfter: tutor.walletBalance,
      description: `Earning from offer: ${od.title}`,
      relatedBookingId: booking._id,
    }),
  ]);

  message.offerData!.status = 'accepted';
  message.offerData!.bookingId = booking._id;
  message.markModified('offerData');
  await message.save();

  res.json({ message, booking });
});

// POST /api/messages/offer/:id/decline — student declines offer
router.post('/offer/:id/decline', async (req: Request, res: Response) => {
  const { uid } = req.body;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const message = await Message.findById(req.params.id);
  if (!message) { res.status(404).json({ error: 'Message not found' }); return; }
  if (message.type !== 'offer') { res.status(400).json({ error: 'Not an offer message' }); return; }
  if (message.receiverUid !== uid) { res.status(403).json({ error: 'Not authorized' }); return; }
  if (message.offerData?.status !== 'pending') {
    res.status(400).json({ error: `Offer is already ${message.offerData?.status}` }); return;
  }

  message.offerData!.status = 'declined';
  message.markModified('offerData');
  await message.save();
  res.json({ message });
});

// POST /api/messages/offer/:id/cancel — tutor cancels offer
router.post('/offer/:id/cancel', async (req: Request, res: Response) => {
  const { uid } = req.body;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const message = await Message.findById(req.params.id);
  if (!message) { res.status(404).json({ error: 'Message not found' }); return; }
  if (message.type !== 'offer') { res.status(400).json({ error: 'Not an offer message' }); return; }
  if (message.senderUid !== uid) { res.status(403).json({ error: 'Not authorized' }); return; }
  if (message.offerData?.status !== 'pending') {
    res.status(400).json({ error: `Offer is already ${message.offerData?.status}` }); return;
  }

  message.offerData!.status = 'cancelled';
  message.markModified('offerData');
  await message.save();
  res.json({ message });
});

export default router;
