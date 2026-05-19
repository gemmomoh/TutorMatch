import { Router, Request, Response } from 'express';
import admin from '../config/firebaseAdmin';
import { User } from '../models/User';
import { TutorProfile } from '../models/TutorProfile';

const router = Router();

// POST /api/auth/sync
// Verifies Firebase ID token, upserts user in MongoDB, returns the DB user
router.post('/sync', async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid Authorization header' });
    return;
  }

  const idToken = authHeader.split('Bearer ')[1];

  let decodedToken;
  try {
    decodedToken = await admin.auth().verifyIdToken(idToken);
  } catch {
    res.status(401).json({ error: 'Invalid Firebase token' });
    return;
  }

  const { uid, email, name, picture } = decodedToken;

  const dbUser = await User.findOneAndUpdate(
    { firebaseUid: uid },
    {
      $set: {
        email: email ?? '',
        displayName: name ?? null,
        photoURL: picture ?? null,
      },
      $setOnInsert: { firebaseUid: uid, role: 'student' },
    },
    { upsert: true, new: true, runValidators: true }
  );

  res.json({ user: dbUser });
});

// DELETE /api/auth/account
// Deletes the user's MongoDB records and their Firebase account
router.delete('/account', async (req: Request, res: Response) => {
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

  const { uid } = decoded;

  // Delete MongoDB records
  await Promise.all([
    User.deleteOne({ firebaseUid: uid }),
    TutorProfile.deleteOne({ firebaseUid: uid }),
  ]);

  // Delete Firebase account
  await admin.auth().deleteUser(uid);

  res.json({ success: true });
});

export default router;
