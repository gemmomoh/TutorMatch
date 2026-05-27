import { Router, Request, Response } from 'express';
import { User } from '../models/User';
import { Transaction } from '../models/Transaction';

const router = Router();

// GET /api/wallet/balance?uid=
router.get('/balance', async (req: Request, res: Response) => {
  const uid = req.query.uid as string;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const user = await User.findOne({ firebaseUid: uid });
  if (!user) { res.status(404).json({ error: 'User not found' }); return; }

  res.json({ balance: user.walletBalance });
});

// GET /api/wallet/transactions?uid=&type=&limit=&page=
router.get('/transactions', async (req: Request, res: Response) => {
  const uid = req.query.uid as string;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const type = req.query.type as string | undefined;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

  const filter: Record<string, unknown> = { userFirebaseUid: uid };
  if (type && type !== 'all') filter.type = type;

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Transaction.countDocuments(filter),
  ]);

  res.json({ transactions, total, page, pages: Math.ceil(total / limit) });
});

// POST /api/wallet/fund  — body: { uid, amount }
router.post('/fund', async (req: Request, res: Response) => {
  const { uid, amount } = req.body;
  if (!uid) { res.status(400).json({ error: 'Missing uid' }); return; }

  const amt = Number(amount);
  if (!amt || amt <= 0) { res.status(400).json({ error: 'Invalid amount' }); return; }

  const user = await User.findOne({ firebaseUid: uid });
  if (!user) { res.status(404).json({ error: 'User not found' }); return; }

  const balanceBefore = user.walletBalance;
  user.walletBalance += amt;
  await user.save();

  await Transaction.create({
    userFirebaseUid: uid,
    type: 'fund',
    amount: amt,
    balanceBefore,
    balanceAfter: user.walletBalance,
    description: 'Wallet top-up',
  });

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

  const balanceBefore = user.walletBalance;
  user.walletBalance -= amt;
  await user.save();

  await Transaction.create({
    userFirebaseUid: uid,
    type: 'withdraw',
    amount: amt,
    balanceBefore,
    balanceAfter: user.walletBalance,
    description: 'Withdrawal',
  });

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

  const balanceBefore = user.walletBalance;
  user.walletBalance -= amt;
  await user.save();

  await Transaction.create({
    userFirebaseUid: uid,
    type: 'payment',
    amount: amt,
    balanceBefore,
    balanceAfter: user.walletBalance,
    description: 'Payment',
  });

  res.json({ balance: user.walletBalance, paid: amt });
});

export default router;
