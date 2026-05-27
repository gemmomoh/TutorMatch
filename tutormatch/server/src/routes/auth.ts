import { Router, Request, Response } from 'express';
import { User } from '../models/User';
import { TutorProfile } from '../models/TutorProfile';

const router = Router();

// POST /api/auth/sync  — body: { uid, email, displayName, photoURL }
router.post('/sync', async (req: Request, res: Response) => {
  const { uid, email, displayName, photoURL } = req.body;

  if (!uid) {
    res.status(400).json({ error: 'Missing uid' });
    return;
  }

  const dbUser = await User.findOneAndUpdate(
    { firebaseUid: uid },
    {
      $set: { email: email ?? '', displayName: displayName ?? null, photoURL: photoURL ?? null },
      $setOnInsert: { firebaseUid: uid, role: 'student' },
    },
    { upsert: true, returnDocument: 'after', runValidators: true }
  );

  res.json({ user: dbUser });
});

// POST /api/auth/switch-role  — body: { uid, activeRole }
router.post('/switch-role', async (req: Request, res: Response) => {
  const { uid, activeRole } = req.body;
  if (!uid || !activeRole) { res.status(400).json({ error: 'Missing uid or activeRole' }); return; }
  if (!['student', 'tutor'].includes(activeRole)) { res.status(400).json({ error: 'Invalid role' }); return; }

  const user = await User.findOne({ firebaseUid: uid });
  if (!user) { res.status(404).json({ error: 'User not found' }); return; }
  if (user.role !== 'tutor') { res.status(403).json({ error: 'Not a registered tutor' }); return; }

  const updated = await User.findByIdAndUpdate(user._id, { activeRole }, { returnDocument: 'after' });
  res.json({ user: updated });
});

// DELETE /api/auth/account  — body: { uid }
router.delete('/account', async (req: Request, res: Response) => {
  const { uid } = req.body;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  await Promise.all([
    User.deleteOne({ firebaseUid: uid }),
    TutorProfile.deleteOne({ firebaseUid: uid }),
  ]);

  res.json({ success: true });
});

export default router;
