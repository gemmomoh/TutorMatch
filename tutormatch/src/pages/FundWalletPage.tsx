import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { fundWallet, withdrawFromWallet } from '../lib/api'

const QUICK_AMOUNTS = [1000, 2000, 5000, 10000, 20000, 50000]

export default function FundWalletPage() {
  const { user, walletBalance, refreshWallet, loading: authLoading } = useAuth()
  const [loading, setLoading] = useState(false)
  const [action, setAction] = useState<'fund' | 'withdraw' | null>(null)
  const [success, setSuccess] = useState<{ type: 'fund' | 'withdraw'; amount: number } | null>(null)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<number | null>(null)
  const [customAmount, setCustomAmount] = useState('')

  const amount = customAmount ? Number(customAmount) : selected

  function clearState() {
    setSelected(null)
    setCustomAmount('')
    setError('')
    setSuccess(null)
  }

  async function handleFund(e: React.FormEvent) {
    e.preventDefault()
    if (!user || loading || !amount || amount <= 0) {
      if (!amount || amount <= 0) setError('Select or enter an amount')
      return
    }
    setLoading(true)
    setAction('fund')
    setError('')
    setSuccess(null)
    try {
      await fundWallet(user.uid, amount)
      await refreshWallet()
      setSuccess({ type: 'fund', amount })
      clearState()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
      setAction(null)
    }
  }

  async function handleWithdraw() {
    if (!user || loading || !amount || amount <= 0) {
      if (!amount || amount <= 0) setError('Select or enter an amount')
      return
    }
    setLoading(true)
    setAction('withdraw')
    setError('')
    setSuccess(null)
    try {
      await withdrawFromWallet(user.uid, amount)
      await refreshWallet()
      setSuccess({ type: 'withdraw', amount })
      clearState()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
      setAction(null)
    }
  }

  return (
    <div className="wallet-page">
      <div className="wallet-card">
        <div className="wallet-header">
          <div className="wallet-icon">₦</div>
          <div>
            <h1 className="wallet-title">Wallet</h1>
            <p className="wallet-subtitle">Manage your TutorMatch wallet</p>
          </div>
        </div>

        <div className="wallet-balance-block">
          <p className="wallet-balance-label">Current Balance</p>
          {authLoading ? (
            <div className="skel" style={{ height: 40, width: 160, marginTop: 4 }} />
          ) : (
            <p className="wallet-balance-amount">₦{walletBalance.toLocaleString()}</p>
          )}
        </div>

        <form onSubmit={handleFund}>
          <div className="wallet-quick-grid">
            {QUICK_AMOUNTS.map(amt => (
              <button
                type="button"
                key={amt}
                className={`wallet-quick-btn${selected === amt && !customAmount ? ' selected' : ''}`}
                onClick={() => { setSelected(amt); setCustomAmount(''); setError(''); setSuccess(null) }}
                disabled={loading}
              >
                ₦{amt.toLocaleString()}
              </button>
            ))}
          </div>

          <div className="wallet-divider-row">
            <hr className="wallet-divider" />
            <span>or enter amount</span>
            <hr className="wallet-divider" />
          </div>

          <div className="wallet-input-wrap">
            <span className="wallet-input-prefix">₦</span>
            <input
              className="wallet-input"
              type="number"
              min="1"
              placeholder="0"
              value={customAmount}
              onChange={e => { setCustomAmount(e.target.value); setSelected(null); setError(''); setSuccess(null) }}
              disabled={loading}
            />
          </div>

          <div className="wallet-btn-row">
            <button
              className="wallet-withdraw-btn"
              type="button"
              onClick={handleWithdraw}
              disabled={loading || !amount}
            >
              {loading && action === 'withdraw' ? 'Processing…' : `Withdraw${amount && amount > 0 ? ` ₦${amount.toLocaleString()}` : ''}`}
            </button>
            <button className="btn-primary wallet-fund-btn" type="submit" disabled={loading || !amount}>
              {loading && action === 'fund' ? 'Processing…' : `Fund${amount && amount > 0 ? ` ₦${amount.toLocaleString()}` : ''}`}
            </button>
          </div>
        </form>

        {success !== null && (
          <div className="wallet-toast wallet-toast-success">
            {success.type === 'fund'
              ? `✓ ₦${success.amount.toLocaleString()} added! New balance: ₦${walletBalance.toLocaleString()}`
              : `✓ ₦${success.amount.toLocaleString()} withdrawn. New balance: ₦${walletBalance.toLocaleString()}`}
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
