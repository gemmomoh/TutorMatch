import { Schema, model, Document, Types } from 'mongoose';

export type TransactionType = 'fund' | 'withdraw' | 'payment' | 'earning' | 'refund' | 'refund_debit';

export interface ITransaction extends Document {
  userFirebaseUid: string;
  type: TransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  description: string;
  relatedBookingId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const transactionSchema = new Schema<ITransaction>(
  {
    userFirebaseUid: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ['fund', 'withdraw', 'payment', 'earning', 'refund', 'refund_debit'],
      required: true,
    },
    amount: { type: Number, required: true },
    balanceBefore: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    description: { type: String, required: true },
    relatedBookingId: { type: Schema.Types.ObjectId, ref: 'Booking' },
  },
  { timestamps: true }
);

export const Transaction = model<ITransaction>('Transaction', transactionSchema);
