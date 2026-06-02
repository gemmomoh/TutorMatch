const API_BASE = import.meta.env.VITE_API_URL || '/api';

export interface DbUser {
  _id: string;
  firebaseUid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  role: 'student' | 'tutor';
  activeRole: 'student' | 'tutor';
  walletBalance: number;
  createdAt: string;
  updatedAt: string;
}

export interface DbLesson {
  _id: string;
  title: string;
  category: string;
  subject: string;
  tags: string[];
  price: number;
  currency: string;
  duration: number;
  coverImage: string | null;
  totalBookings: number;
  tutorFirebaseUid: string;
  tutorId: {
    _id: string;
    headline: string;
    rating: number;
    totalReviews: number;
    totalSessions: number;
    profilePhoto: string | null;
    userId: { displayName: string | null };
  };
}

export interface LessonsResponse {
  lessons: DbLesson[];
  total: number;
  page: number;
  pages: number;
}

export async function syncUser(user: {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}): Promise<DbUser> {
  const res = await fetch(`${API_BASE}/auth/sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Sync failed: ${res.status}`);
  }
  const data = await res.json();
  return data.user as DbUser;
}

export async function switchRole(uid: string, activeRole: 'student' | 'tutor'): Promise<DbUser> {
  const res = await fetch(`${API_BASE}/auth/switch-role`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, activeRole }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to switch role');
  }
  const data = await res.json();
  return data.user as DbUser;
}

export async function getWalletBalance(uid: string): Promise<number> {
  const res = await fetch(`${API_BASE}/wallet/balance?uid=${encodeURIComponent(uid)}`);
  if (!res.ok) throw new Error('Failed to fetch balance');
  const data = await res.json();
  return data.balance as number;
}

export async function fundWallet(uid: string, amount: number): Promise<number> {
  const res = await fetch(`${API_BASE}/wallet/fund`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, amount }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to fund wallet');
  }
  const data = await res.json();
  return data.balance as number;
}

export async function withdrawFromWallet(uid: string, amount: number): Promise<number> {
  const res = await fetch(`${API_BASE}/wallet/withdraw`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, amount }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to withdraw');
  }
  const data = await res.json();
  return data.balance as number;
}

export async function payFromWallet(uid: string, amount: number): Promise<number> {
  const res = await fetch(`${API_BASE}/wallet/pay`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, amount }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to process payment');
  }
  const data = await res.json();
  return data.balance as number;
}

export interface TutorProfile {
  _id: string;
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
  format: 'online' | 'in-person' | 'both';
  rating: number;
  totalReviews: number;
  totalSessions: number;
  status: 'pending' | 'active' | 'suspended';
  profilePhoto: string | null;
  yearsExperience: number;
  availability: { day: string; slots: string[] }[];
  education: { degree: string; institution: string; year?: number }[];
  createdAt: string;
  isVerified: boolean;
  verificationStatus: 'unsubmitted' | 'pending' | 'verified' | 'rejected';
  credentials: { url: string; label: string; type: string; uploadedAt: string }[];
  userId?: { displayName: string | null; photoURL: string | null };
}

export interface TutorLesson {
  _id: string;
  title: string;
  category: string;
  subject: string;
  tags: string[];
  price: number;
  currency: string;
  duration: number;
  format: 'online' | 'in-person' | 'both';
  status: 'active' | 'draft' | 'archived';
  totalBookings: number;
  coverImage?: string | null;
  createdAt: string;
}

export interface CreateLessonPayload {
  uid: string
  title: string
  description: string
  category: string
  subject: string
  tags: string[]
  price: number
  currency: string
  duration: number
  format: 'online' | 'in-person' | 'both'
  maxStudents: number
  coverImage: string | null
  status: 'active' | 'draft'
}

export async function createLesson(payload: CreateLessonPayload): Promise<TutorLesson> {
  const res = await fetch(`${API_BASE}/lessons`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || 'Failed to create lesson')
  }
  const data = await res.json()
  return data.lesson as TutorLesson
}

export interface TutorListItem {
  _id: string;
  firebaseUid: string;
  headline: string;
  category: string;
  subjects: string[];
  hourlyRate: number;
  currency: string;
  rating: number;
  totalReviews: number;
  totalSessions: number;
  profilePhoto: string | null;
  format: string;
  userId: { displayName: string | null; photoURL: string | null } | null;
}

export async function getTutors(category?: string): Promise<TutorListItem[]> {
  const query = category ? `?category=${encodeURIComponent(category)}` : '';
  const res = await fetch(`${API_BASE}/tutor/list${query}`);
  if (!res.ok) throw new Error('Failed to fetch tutors');
  const data = await res.json();
  return data.tutors as TutorListItem[];
}

export async function updateTutorProfile(uid: string, updates: {
  headline?: string;
  bio?: string;
  category?: string;
  subjects?: string[];
  hourlyRate?: number;
  currency?: string;
  availability?: { day: string; slots: string[] }[];
}): Promise<TutorProfile> {
  const res = await fetch(`${API_BASE}/tutor/profile`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, ...updates }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to update tutor profile');
  }
  const data = await res.json();
  return data.profile as TutorProfile;
}

export async function getTutorProfile(uid: string): Promise<TutorProfile> {
  const res = await fetch(`${API_BASE}/tutor/profile?uid=${encodeURIComponent(uid)}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to fetch tutor profile');
  }
  const data = await res.json();
  return data.profile as TutorProfile;
}

export interface TutorStudent {
  studentId: string;
  displayName: string | null;
  photoURL: string | null;
  firebaseUid: string | null;
  totalSessions: number;
  lastBookingAt: string;
  isActive: boolean;
}

export async function getTutorStudents(uid: string): Promise<TutorStudent[]> {
  const res = await fetch(`${API_BASE}/tutor/students?uid=${encodeURIComponent(uid)}`);
  if (!res.ok) throw new Error('Failed to fetch students');
  const data = await res.json();
  return data.students as TutorStudent[];
}

export async function getTutorLessons(uid: string): Promise<TutorLesson[]> {
  const res = await fetch(`${API_BASE}/tutor/lessons?uid=${encodeURIComponent(uid)}`);
  if (!res.ok) throw new Error('Failed to fetch tutor lessons');
  const data = await res.json();
  return data.lessons as TutorLesson[];
}

export interface Booking {
  _id: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  totalPrice: number;
  currency: string;
  duration: number;
  scheduledAt: string;
  createdAt: string;
  lessonId: {
    _id: string;
    title: string;
    category: string;
    subject: string;
    tags: string[];
    price: number;
    currency: string;
    duration: number;
    coverImage: string | null;
  } | null;
  tutorProfileId: {
    _id: string;
    headline: string;
    rating: number;
    profilePhoto: string | null;
    userId: { displayName: string | null };
  } | null;
}

export async function createBooking(uid: string, lessonId: string): Promise<Booking> {
  const res = await fetch(`${API_BASE}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, lessonId }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to create booking');
  }
  const data = await res.json();
  return data.booking as Booking;
}

export async function getBookings(uid: string): Promise<Booking[]> {
  const res = await fetch(`${API_BASE}/bookings?uid=${encodeURIComponent(uid)}`);
  if (!res.ok) throw new Error('Failed to fetch bookings');
  const data = await res.json();
  return data.bookings as Booking[];
}

export async function getBookingsBetween(uid: string, otherUid: string): Promise<Booking[]> {
  const res = await fetch(
    `${API_BASE}/bookings/between?uid=${encodeURIComponent(uid)}&otherUid=${encodeURIComponent(otherUid)}`
  );
  if (!res.ok) throw new Error('Failed to fetch bookings');
  const data = await res.json();
  return data.bookings as Booking[];
}

export interface TutorBooking {
  _id: string;
  status: 'confirmed' | 'completed';
  totalPrice: number;
  currency: string;
  duration: number;
  scheduledAt: string;
  createdAt: string;
  lessonId: {
    _id: string;
    title: string;
    category: string;
    subject: string;
    price: number;
    currency: string;
    duration: number;
    coverImage: string | null;
  } | null;
  studentId: {
    displayName: string | null;
    photoURL: string | null;
    firebaseUid: string;
  } | null;
}

export async function getTutorBookings(uid: string): Promise<TutorBooking[]> {
  const res = await fetch(`${API_BASE}/bookings/tutor?uid=${encodeURIComponent(uid)}`);
  if (!res.ok) throw new Error('Failed to fetch tutor bookings');
  const data = await res.json();
  return data.bookings as TutorBooking[];
}

export async function completeBooking(uid: string, bookingId: string): Promise<TutorBooking> {
  const res = await fetch(`${API_BASE}/bookings/${bookingId}/complete`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to complete booking');
  }
  const data = await res.json();
  return data.booking as TutorBooking;
}

export async function cancelBooking(uid: string, bookingId: string): Promise<Booking> {
  const res = await fetch(`${API_BASE}/bookings/${bookingId}/cancel`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to cancel booking');
  }
  const data = await res.json();
  return data.booking as Booking;
}

export interface DbLessonDetail extends DbLesson {
  description: string;
  format: 'online' | 'in-person' | 'both';
  maxStudents: number;
  status: string;
  createdAt: string;
  tutorId: DbLesson['tutorId'] & {
    bio?: string;
    firebaseUid?: string;
    userId: { displayName: string | null; photoURL?: string | null };
  };
}

export async function getLesson(id: string): Promise<DbLessonDetail> {
  const res = await fetch(`${API_BASE}/lessons/${encodeURIComponent(id)}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Lesson not found');
  }
  const data = await res.json();
  return data.lesson as DbLessonDetail;
}

export async function getLessons(params?: {
  category?: string;
  subject?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<LessonsResponse> {
  const query = new URLSearchParams();
  if (params?.category) query.set('category', params.category);
  if (params?.subject) query.set('subject', params.subject);
  if (params?.search) query.set('search', params.search);
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));

  const res = await fetch(`${API_BASE}/lessons?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch lessons');
  return res.json();
}

// ── Stats ────────────────────────────────────────────────────
export interface SiteStats {
  tutorCount: number;
  lessonCount: number;
  totalSessions: number;
  verifiedCount: number;
}

export async function getStats(): Promise<SiteStats> {
  const res = await fetch(`${API_BASE}/stats`);
  if (!res.ok) throw new Error('Failed to fetch stats');
  return res.json();
}

export async function getFeaturedTutors(): Promise<TutorListItem[]> {
  const res = await fetch(`${API_BASE}/tutor/featured`);
  if (!res.ok) throw new Error('Failed to fetch featured tutors');
  const data = await res.json();
  return data.tutors as TutorListItem[];
}

// ── Reviews ──────────────────────────────────────────────────
export interface Review {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  studentId: { displayName: string | null; photoURL: string | null } | null;
}

export async function getReviews(tutorUid: string): Promise<Review[]> {
  const res = await fetch(`${API_BASE}/reviews?tutorUid=${encodeURIComponent(tutorUid)}`);
  if (!res.ok) throw new Error('Failed to fetch reviews');
  const data = await res.json();
  return data.reviews as Review[];
}

export async function createReview(uid: string, bookingId: string, rating: number, comment: string): Promise<Review> {
  const res = await fetch(`${API_BASE}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, bookingId, rating, comment }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to submit review');
  }
  const data = await res.json();
  return data.review as Review;
}

// ── Credentials ──────────────────────────────────────────────
export async function uploadDocument(file: File): Promise<string> {
  const form = new FormData();
  form.append('document', file);
  const res = await fetch(`${API_BASE}/upload/document`, { method: 'POST', body: form });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Upload failed');
  }
  const data = await res.json();
  return data.url as string;
}

export async function addCredential(uid: string, url: string, label: string, type: string): Promise<TutorProfile> {
  const res = await fetch(`${API_BASE}/tutor/credentials`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, url, label, type }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to add credential');
  }
  const data = await res.json();
  return data.profile as TutorProfile;
}

// ── Admin ────────────────────────────────────────────────────
export async function getAdminVerifications(): Promise<TutorListItem[]> {
  const res = await fetch(`${API_BASE}/tutor/admin/verifications`);
  if (!res.ok) throw new Error('Failed to fetch verifications');
  const data = await res.json();
  return data.profiles as TutorListItem[];
}

export async function adminVerify(profileId: string, approved: boolean): Promise<void> {
  const res = await fetch(`${API_BASE}/tutor/admin/verify/${profileId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ approved }),
  });
  if (!res.ok) throw new Error('Failed to update verification');
}

// ── Transactions ─────────────────────────────────────────
export type TransactionType = 'fund' | 'withdraw' | 'payment' | 'earning' | 'refund' | 'refund_debit' | 'all';

export interface WalletTransaction {
  _id: string;
  userFirebaseUid: string;
  type: Exclude<TransactionType, 'all'>;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  description: string;
  relatedBookingId?: string;
  createdAt: string;
}

export interface TransactionsResponse {
  transactions: WalletTransaction[];
  total: number;
  page: number;
  pages: number;
}

export async function getTransactions(
  uid: string,
  type: TransactionType = 'all',
  page = 1,
  limit = 20
): Promise<TransactionsResponse> {
  const query = new URLSearchParams({ uid, type, page: String(page), limit: String(limit) });
  const res = await fetch(`${API_BASE}/wallet/transactions?${query}`);
  if (!res.ok) throw new Error('Failed to fetch transactions');
  return res.json();
}

// ── Messages ─────────────────────────────────────────────
export type MessageType = 'text' | 'offer';
export type OfferStatus = 'pending' | 'accepted' | 'declined' | 'cancelled';

export interface OfferData {
  title: string;
  description: string;
  price: number;
  currency: string;
  duration: number;
  scheduledAt: string;
  lessonId: string;
  tutorProfileId: string;
  status: OfferStatus;
  bookingId?: string | null;
}

export interface Message {
  _id: string;
  senderUid: string;
  receiverUid: string;
  content: string;
  type: MessageType;
  offerData?: OfferData | null;
  read: boolean;
  createdAt: string;
}

export interface Conversation {
  _id: string; // partnerUid
  lastMessage: Message;
  unreadCount: number;
  partnerInfo: { firebaseUid: string; displayName: string | null; photoURL: string | null; role?: string } | null;
}

export async function getConversations(uid: string): Promise<Conversation[]> {
  const res = await fetch(`${API_BASE}/messages/conversations?uid=${encodeURIComponent(uid)}`);
  if (!res.ok) throw new Error('Failed to fetch conversations');
  const data = await res.json();
  return data.conversations as Conversation[];
}

export async function getMessageThread(uid: string, otherUid: string): Promise<Message[]> {
  const res = await fetch(
    `${API_BASE}/messages/thread?uid=${encodeURIComponent(uid)}&otherUid=${encodeURIComponent(otherUid)}`
  );
  if (!res.ok) throw new Error('Failed to fetch messages');
  const data = await res.json();
  return data.messages as Message[];
}

export async function sendMessage(senderUid: string, receiverUid: string, content: string): Promise<Message> {
  const res = await fetch(`${API_BASE}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ senderUid, receiverUid, content }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to send message');
  }
  const data = await res.json();
  return data.message as Message;
}

export interface SendOfferPayload {
  senderUid: string;
  receiverUid: string;
  lessonId: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  duration: number;
  scheduledAt: string;
}

export async function sendOffer(payload: SendOfferPayload): Promise<Message> {
  const res = await fetch(`${API_BASE}/messages/offer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to send offer');
  }
  const data = await res.json();
  return data.message as Message;
}

export async function acceptOffer(messageId: string, uid: string): Promise<{ message: Message; booking: Booking }> {
  const res = await fetch(`${API_BASE}/messages/offer/${messageId}/accept`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to accept offer');
  }
  return res.json();
}

export async function declineOffer(messageId: string, uid: string): Promise<Message> {
  const res = await fetch(`${API_BASE}/messages/offer/${messageId}/decline`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to decline offer');
  }
  const data = await res.json();
  return data.message as Message;
}

export async function cancelOffer(messageId: string, uid: string): Promise<Message> {
  const res = await fetch(`${API_BASE}/messages/offer/${messageId}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to cancel offer');
  }
  const data = await res.json();
  return data.message as Message;
}

export async function markThreadRead(uid: string, otherUid: string): Promise<void> {
  await fetch(`${API_BASE}/messages/read`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, otherUid }),
  });
}

export async function getMessageUserInfo(uid: string): Promise<{ firebaseUid: string; displayName: string | null; photoURL: string | null; role?: string }> {
  const res = await fetch(`${API_BASE}/messages/user-info?uid=${encodeURIComponent(uid)}`);
  if (!res.ok) throw new Error('User not found');
  const data = await res.json();
  return data.user;
}
