const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface DbUser {
  _id: string;
  firebaseUid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  role: 'student' | 'tutor';
  createdAt: string;
  updatedAt: string;
}

export async function syncUser(idToken: string): Promise<DbUser> {
  const res = await fetch(`${API_BASE}/auth/sync`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Sync failed: ${res.status}`);
  }

  const data = await res.json();
  return data.user as DbUser;
}
