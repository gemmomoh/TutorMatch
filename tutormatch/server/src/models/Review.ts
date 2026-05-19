import { Schema, model, Document, Types } from 'mongoose';

export interface IReview extends Document {
  studentId: Types.ObjectId;
  tutorProfileId: Types.ObjectId;
  bookingId: Types.ObjectId;
  rating: number; // 1–5
  comment: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    studentId:      { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tutorProfileId: { type: Schema.Types.ObjectId, ref: 'TutorProfile', required: true, index: true },
    bookingId:      { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    rating:         { type: Number, required: true, min: 1, max: 5 },
    comment:        { type: String, default: '', maxlength: 1000 },
    isPublic:       { type: Boolean, default: true },
  },
  { timestamps: true }
);

// After saving a review, re-compute tutor's average rating
reviewSchema.post('save', async function (this: IReview) {
  const { TutorProfile } = await import('./TutorProfile');
  const { Review } = await import('./Review');
  const reviews = await Review.find({ tutorProfileId: this.tutorProfileId });
  const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  await TutorProfile.findByIdAndUpdate(this.tutorProfileId, {
    rating: Math.round(avg * 100) / 100,
    totalReviews: reviews.length,
  });
});

export const Review = model<IReview>('Review', reviewSchema);
