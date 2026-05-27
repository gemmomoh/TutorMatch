import { useState, useEffect } from 'react'
import { getAdminVerifications, adminVerify, type TutorListItem } from '../lib/api'

export default function AdminPage() {
  const [profiles, setProfiles] = useState<TutorListItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAdminVerifications().then(setProfiles).catch(console.error).finally(() => setLoading(false))
  }, [])

  async function handleVerify(id: string, approved: boolean) {
    await adminVerify(id, approved)
    setProfiles(prev => prev.filter(p => p._id !== id))
  }

  return (
    <div style={{ maxWidth: 800, margin: '48px auto', padding: '0 24px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>Verification Queue</h1>
      {loading && <p>Loading…</p>}
      {!loading && profiles.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No pending verifications.</p>}
      {profiles.map(p => (
        <div key={p._id} style={{ background: '#fff', border: '1.5px solid var(--border)', borderRadius: 12, padding: 20, marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700 }}>{p.userId?.displayName ?? 'Tutor'}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{p.headline}</div>
            <div style={{ fontSize: 12, color: '#A93BFF', marginTop: 4 }}>{p.category}</div>
            {/* Show credentials - TutorListItem doesn't have credentials, just show count note */}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => handleVerify(p._id, false)} style={{ padding: '8px 16px', border: '1.5px solid #fca5a5', background: '#fff', color: '#dc2626', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>Reject</button>
            <button onClick={() => handleVerify(p._id, true)} style={{ padding: '8px 16px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>Approve</button>
          </div>
        </div>
      ))}
    </div>
  )
}
