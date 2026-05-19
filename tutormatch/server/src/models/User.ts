import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  firebaseUid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  role: 'student' | 'tutor';
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    firebaseUid: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true },
    displayName: { type: String, default: null },
    photoURL: { type: String, default: null },
    role: { type: String, enum: ['student', 'tutor'], default: 'student' },
  },
  { timestamps: true }
);

export const User = model<IUser>('User', userSchema);
