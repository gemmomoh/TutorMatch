import { Schema, model, Document, Types } from 'mongoose';

export type MessageType = 'text' | 'offer';
export type OfferStatus = 'pending' | 'accepted' | 'declined' | 'cancelled';

export interface IOfferData {
  title: string;
  description: string;
  price: number;
  currency: string;
  duration: number;
  scheduledAt: Date;
  lessonId: Types.ObjectId;
  tutorProfileId: Types.ObjectId;
  status: OfferStatus;
  bookingId?: Types.ObjectId | null;
}

export interface IMessage extends Document {
  senderUid: string;
  receiverUid: string;
  content: string;
  type: MessageType;
  offerData?: IOfferData | null;
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const offerDataSchema = new Schema<IOfferData>(
  {
    title:         { type: String, required: true },
    description:   { type: String, default: '' },
    price:         { type: Number, required: true },
    currency:      { type: String, default: 'NGN' },
    duration:      { type: Number, required: true },
    scheduledAt:   { type: Date, required: true },
    lessonId:      { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
    tutorProfileId:{ type: Schema.Types.ObjectId, ref: 'TutorProfile', required: true },
    status:        { type: String, enum: ['pending', 'accepted', 'declined', 'cancelled'], default: 'pending' },
    bookingId:     { type: Schema.Types.ObjectId, ref: 'Booking', default: null },
  },
  { _id: false }
);

const messageSchema = new Schema<IMessage>(
  {
    senderUid:   { type: String, required: true, index: true },
    receiverUid: { type: String, required: true, index: true },
    content:     { type: String, default: '' },
    type:        { type: String, enum: ['text', 'offer'], default: 'text' },
    offerData:   { type: offerDataSchema, default: null },
    read:        { type: Boolean, default: false },
  },
  { timestamps: true }
);

messageSchema.index({ senderUid: 1, receiverUid: 1 });

export const Message = model<IMessage>('Message', messageSchema);
