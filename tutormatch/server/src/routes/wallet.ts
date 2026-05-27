import { Router, Request, Response } from 'express';
import { User } from '../models/User';

const router = Router();

// GET /api/wallet/balance?uid=
router.get('/balance', async (req: Request, res: Response) => {
  const uid = req.query.uid as string;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const user = await User.findOne({ firebaseUid: uid });
  if (!user) { res.status(404).json({ error: 'User not found' }); return; }

  res.json({ balance: user.walletBalance });
});

// POST /api/wallet/fund  — body: { uid, amount }
router.post('/fund', async (req: Request, res: Response) => {
  const { uid, amount } = req.body;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const amt = Number(amount);
  if (!amt || amt <= 0) { res.status(400).json({ error: 'Invalid amount' }); return; }

  const user = await User.findOneAndUpdate(
    { firebaseUid: uid },
    { $inc: { walletBalance: amt } },
    { returnDocument: 'after' }
  );
  if (!user) { res.status(404).json({ error: 'User not found' }); return; }

  res.json({ balance: user.walletBalance, funded: amt });
});

// POST /api/wallet/withdraw  — body: { uid, amount }
router.post('/withdraw', async (req: Request, res: Response) => {
  const { uid, amount } = req.body;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const amt = Number(amount);
  if (!amt || amt <= 0) { res.status(400).json({ error: 'Invalid amount' }); return; }

  const user = await User.findOne({ firebaseUid: uid });
  if (!user) { res.status(404).json({ error: 'User not found' }); return; }
  if (user.walletBalance < amt) { res.status(400).json({ error: 'Insufficient balance' }); return; }

  user.walletBalance -= amt;
  await user.save();

  res.json({ balance: user.walletBalance, withdrawn: amt });
});

// POST /api/wallet/pay  — body: { uid, amount }
router.post('/pay', async (req: Request, res: Response) => {
  const { uid, amount } = req.body;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const amt = Number(amount);
  if (!amt || amt <= 0) { res.status(400).json({ error: 'Invalid amount' }); return; }

  const user = await User.findOne({ firebaseUid: uid });
  if (!user) { res.status(404).json({ error: 'User not found' }); return; }
  if (user.walletBalance < amt) { res.status(400).json({ error: 'Insufficient balance' }); return; }

  user.walletBalance -= amt;
  await user.save();

  res.json({ balance: user.walletBalance, paid: amt });
});

export default router;
