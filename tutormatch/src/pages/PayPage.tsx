import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { payFromWallet } from '../lib/api'

export default function PayPage() {
  const { user, walletBalance, refreshWallet } = useAuth()
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<{ paid: number; newBalance: number } | null>(null)
  const [error, setError] = useState('')

  async function handlePay(e: React.FormEvent) {
    e.preventDefault()
    const amt = Number(amount)
    if (!amt || amt <= 0) {
      setError('Enter a valid amount')
      return
    }
    if (!user || loading) return
    setLoading(true)
    setError('')
    setSuccess(null)
    try {
      const newBalance = await payFromWallet(user.uid, amt)
      await refreshWallet()
      setSuccess({ paid: amt, newBalance })
      setAmount('')
      setDescription('')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Payment failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="wallet-page">
      <div className="wallet-card">
        <div className="wallet-header">
          <div className="wallet-icon pay-icon">↗</div>
          <div>
            <h1 className="wallet-title">Make Payment</h1>
            <p className="wallet-subtitle">Pay for lessons or sessions from your wallet</p>
          </div>
        </div>

        <div className="wallet-balance-block">
          <p className="wallet-balance-label">Available Balance</p>
          <p className="wallet-balance-amount">₦{walletBalance.toLocaleString()}</p>
        </div>

        <form className="wallet-pay-form" onSubmit={handlePay}>
          <label className="wallet-field-label">Amount</label>
          <div className="wallet-input-wrap">
            <span className="wallet-input-prefix">₦</span>
            <input
              className="wallet-input"
              type="number"
              min="1"
              max={walletBalance}
              placeholder="0"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <label className="wallet-field-label" style={{ marginTop: 16 }}>Description (optional)</label>
          <input
            className="wallet-input wallet-desc-input"
            type="text"
            placeholder="e.g. Maths lesson with Tutor A"
            value={description}
            onChange={e => setDescription(e.target.value)}
            disabled={loading}
            maxLength={120}
          />

          {Number(amount) > walletBalance && (
            <p className="wallet-warn">
              Insufficient balance. <a href="/fund-wallet">Fund wallet →</a>
            </p>
          )}

          <button
            className="btn-primary wallet-fund-btn"
            type="submit"
            disabled={loading || Number(amount) > walletBalance || !amount}
          >
            {loading ? 'Processing…' : 'Confirm Payment'}
          </button>
        </form>

        {success && (
          <div className="wallet-toast wallet-toast-success">
            ✓ ₦{success.paid.toLocaleString()} paid! Remaining balance: ₦{success.newBalance.toLocaleString()}
          </div>
        )}
        {error && (
          <div className="wallet-toast wallet-toast-error">
            {error}
          </div>
        )}
      </div>
    </div>
  )
}
