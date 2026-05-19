import { Schema, model, Document, Types } from 'mongoose';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface IBooking extends Document {
  studentId: Types.ObjectId;
  tutorProfileId: Types.ObjectId;
  lessonId: Types.ObjectId;
  scheduledAt: Date;
  duration: number; // minutes
  status: BookingStatus;
  totalPrice: number;
  currency: string;
  studentNotes: string;
  tutorNotes: string;
  meetingLink: string;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    studentId:      { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tutorProfileId: { type: Schema.Types.ObjectId, ref: 'TutorProfile', required: true, index: true },
    lessonId:       { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
    scheduledAt:    { type: Date, required: true },
    duration:       { type: Number, required: true, default: 60 },
    status:         { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
    totalPrice:     { type: Number, required: true },
    currency:       { type: String, default: 'USD' },
    studentNotes:   { type: String, default: '' },
    tutorNotes:     { type: String, default: '' },
    meetingLink:    { type: String, default: '' },
  },
  { timestamps: true }
);

export const Booking = model<IBooking>('Booking', bookingSchema);
