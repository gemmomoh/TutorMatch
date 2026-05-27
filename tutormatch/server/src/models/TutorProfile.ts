import { Schema, model, Document, Types } from 'mongoose';

export interface IEducation {
  degree: string;
  institution: string;
  year?: number;
}

export interface IAvailabilitySlot {
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  slots: string[]; // e.g. ['09:00', '14:00', '18:00']
}

export interface ICredential {
  url: string;
  label: string;
  type: 'degree' | 'certificate' | 'id' | string;
  uploadedAt: Date;
}

export interface ITutorProfile extends Document {
  userId: Types.ObjectId;
  firebaseUid: string;
  headline: string;
  bio: string;
  category: string;
  subjects: string[];
  tags: string[];
  hourlyRate: number;
  currency: string;
  languages: string[];
  location: string;
  timezone: string;
  availability: IAvailabilitySlot[];
  profilePhoto: string | null;
  education: IEducation[];
  yearsExperience: number;
  format: 'online' | 'in-person' | 'both';
  // Computed / maintained by backend
  rating: number;
  totalReviews: number;
  totalSessions: number;
  status: 'pending' | 'active' | 'suspended';
  isVerified: boolean;
  credentials: ICredential[];
  verificationStatus: 'unsubmitted' | 'pending' | 'verified' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

const tutorProfileSchema = new Schema<ITutorProfile>(
  {
    userId:          { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    firebaseUid:     { type: String, required: true, unique: true, index: true },
    headline:        { type: String, required: true, maxlength: 120 },
    bio:             { type: String, required: true, maxlength: 1200 },
    category:        { type: String, required: true },
    subjects:        { type: [String], required: true },
    tags:            { type: [String], default: [] },
    hourlyRate:      { type: Number, required: true, min: 1 },
    currency:        { type: String, default: 'USD' },
    languages:       { type: [String], default: ['English'] },
    location:        { type: String, default: '' },
    timezone:        { type: String, default: 'UTC' },
    availability:    { type: [{ day: String, slots: [String] }], default: [] },
    profilePhoto:    { type: String, default: null },
    education: {
      type: [{ degree: String, institution: String, year: Number }],
      default: [],
    },
    yearsExperience: { type: Number, default: 0, min: 0 },
    format:          { type: String, enum: ['online', 'in-person', 'both'], default: 'online' },
    rating:          { type: Number, default: 0 },
    totalReviews:    { type: Number, default: 0 },
    totalSessions:   { type: Number, default: 0 },
    status:          { type: String, enum: ['pending', 'active', 'suspended'], default: 'pending' },
    isVerified:      { type: Boolean, default: false },
    credentials: {
      type: [{ url: String, label: String, type: String, uploadedAt: Date }],
      default: [],
    },
    verificationStatus: {
      type: String,
      enum: ['unsubmitted', 'pending', 'verified', 'rejected'],
      default: 'unsubmitted',
    },
  },
  { timestamps: true }
);

export const TutorProfile = model<ITutorProfile>('TutorProfile', tutorProfileSchema);
