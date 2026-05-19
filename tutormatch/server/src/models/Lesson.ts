import { Schema, model, Document, Types } from 'mongoose';

export interface ILesson extends Document {
  tutorId: Types.ObjectId;
  tutorFirebaseUid: string;
  title: string;
  description: string;
  category: string;
  subject: string;
  tags: string[];
  price: number;
  currency: string;
  duration: number; // minutes
  format: 'online' | 'in-person' | 'both';
  maxStudents: number; // 1 = 1-on-1, >1 = group
  coverImage: string | null;
  status: 'active' | 'draft' | 'archived';
  totalBookings: number;
  createdAt: Date;
  updatedAt: Date;
}

const lessonSchema = new Schema<ILesson>(
  {
    tutorId:         { type: Schema.Types.ObjectId, ref: 'TutorProfile', required: true, index: true },
    tutorFirebaseUid:{ type: String, required: true, index: true },
    title:           { type: String, required: true, maxlength: 160 },
    description:     { type: String, required: true, maxlength: 2000 },
    category:        { type: String, required: true },
    subject:         { type: String, required: true },
    tags:            { type: [String], default: [] },
    price:           { type: Number, required: true, min: 0 },
    currency:        { type: String, default: 'USD' },
    duration:        { type: Number, required: true, default: 60 }, // minutes
    format:          { type: String, enum: ['online', 'in-person', 'both'], default: 'online' },
    maxStudents:     { type: Number, default: 1, min: 1 },
    coverImage:      { type: String, default: null },
    status:          { type: String, enum: ['active', 'draft', 'archived'], default: 'draft' },
    totalBookings:   { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Lesson = model<ILesson>('Lesson', lessonSchema);
