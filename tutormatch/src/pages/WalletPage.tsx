import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { fundWallet, withdrawFromWallet, getTransactions } from '../lib/api'
import type { WalletTransaction, TransactionType } from '../lib/api'

const QUICK_AMOUNTS = [1000, 2000, 5000, 10000, 20000, 50000]

const TYPE_LABELS: Record<string, string> = {
  all: 'All',
  fund: 'Top-up',
  withdraw: 'Withdrawal',
  payment: 'Payment',
  earning: 'Earning',
  refund: 'Refund',
  refund_debit: 'Deduction',
}

const FILTER_TYPES: TransactionType[] = ['all', 'fund', 'withdraw', 'payment', 'earning', 'refund', 'refund_debit']

function txIcon(type: WalletTransaction['type']) {
  switch (type) {
    case 'fund':        return '↓'
    case 'withdraw':    return '↑'
    case 'payment':     return '↑'
    case 'earning':     return '↓'
    case 'refund':      return '↓'
    case 'refund_debit':return '↑'
  }
}

function txColorClass(type: WalletTransaction['type']): string {
  switch (type) {
    case 'fund':
    case 'earning':
    case 'refund':       return 'tx-positive'
    case 'withdraw':
    case 'payment':
    case 'refund_debit': return 'tx-negative'
  }
}

function isCredit(type: WalletTransaction['type']): boolean {
  return type === 'fund' || type === 'earning' || type === 'refund'
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) +
    ' · ' + d.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })
}

export default function WalletPage() {
  const { user, walletBalance, refreshWallet, loading: authLoading } = useAuth()

  // Fund / Withdraw
  const [tab, setTab] = useState<'fund' | 'withdraw'>('fund')
  const [selected, setSelected] = useState<number | null>(null)
  const [customAmount, setCustomAmount] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)

  // History
  const [transactions, setTransactions] = useState<WalletTransaction[]>([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [page, setPage] = useState(1)
  const [filter, setFilter] = useState<TransactionType>('all')
  const [histLoading, setHistLoading] = useState(true)
  const [histError, setHistError] = useState('')

  const amount = customAmount ? Number(customAmount) : selected

  function showToast(type: 'success' | 'error', msg: string) {
    setToast({ type, msg })
    setTimeout(() => setToast(null), 4000)
  }

  function resetForm() {
    setSelected(null)
    setCustomAmount('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!user || submitting) return
    if (!amount || amount <= 0) { showToast('error', 'Select or enter an amount'); return }
    setSubmitting(true)
    try {
      if (tab === 'fund') {
        await fundWallet(user.uid, amount)
        await refreshWallet()
        showToast('success', `₦${amount.toLocaleString()} added to your wallet`)
      } else {
        await withdrawFromWallet(user.uid, amount)
        await refreshWallet()
        showToast('success', `₦${amount.toLocaleString()} withdrawn successfully`)
      }
      resetForm()
      loadHistory(user.uid, filter, 1)
      setPage(1)
    } catch (err: unknown) {
      showToast('error', err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const loadHistory = useCallback(async (uid: string, type: TransactionType, p: number) => {
    setHistLoading(true)
    setHistError('')
    try {
      const data = await getTransactions(uid, type, p)
      setTransactions(data.transactions)
      setTotal(data.total)
      setPages(data.pages)
    } catch {
      setHistError('Failed to load transactions')
    } finally {
      setHistLoading(false)
    }
  }, [])

  useEffect(() => {
    if (user) loadHistory(user.uid, filter, page)
  }, [user, filter, page, loadHistory])

  function handleFilter(type: TransactionType) {
    setFilter(type)
    setPage(1)
  }

  return (
    <div className="wlt-page">
      <div className="wlt-layout">

        {/* ── LEFT: Transaction history ── */}
        <div className="wlt-col-left">
          <div className="wlt-section-header">
            <h2 className="wlt-section-title">Transaction History</h2>
            {total > 0 && (
              <span className="wlt-section-badge">{total}</span>
            )}
          </div>

          <div className="wlt-filters">
            {FILTER_TYPES.map(t => (
              <button
                key={t}
                type="button"
                onClick={() => handleFilter(t)}
                className={`wlt-filter-btn${filter === t ? ' active' : ''}`}
              >
                {TYPE_LABELS[t]}
              </button>
            ))}
          </div>

          {histLoading ? (
            <div className="wlt-tx-list">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="skel" style={{ height: 68, borderRadius: 10 }} />
              ))}
            </div>
          ) : histError ? (
            <p className="wlt-error">{histError}</p>
          ) : transactions.length === 0 ? (
            <div className="wlt-empty">
              <span className="wlt-empty-icon">💳</span>
              <p>No transactions yet</p>
              {filter !== 'all' && (
                <button type="button" className="wlt-filter-btn active" onClick={() => handleFilter('all')}>
                  Show all
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="wlt-tx-list">
                {transactions.map(tx => (
                  <div key={tx._id} className="tx-row">
                    <div className={`tx-icon-wrap ${txColorClass(tx.type)}`}>
                      {txIcon(tx.type)}
                    </div>
                    <div className="tx-info">
                      <p className="tx-desc">{tx.description}</p>
                      <p className="tx-date">{formatDate(tx.createdAt)}</p>
                    </div>
                    <div className="tx-amount-col">
                      <span className={`tx-amount ${txColorClass(tx.type)}`}>
                        {isCredit(tx.type) ? '+' : '-'}₦{tx.amount.toLocaleString()}
                      </span>
                      <span className="tx-balance-after">
                        Bal: ₦{tx.balanceAfter.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {pages > 1 && (
                <div className="wlt-pagination">
                  <button
                    type="button"
                    className="wlt-filter-btn"
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                  >
                    ← Prev
                  </button>
                  <span className="wlt-page-label">{page} / {pages}</span>
                  <button
                    type="button"
                    className="wlt-filter-btn"
                    disabled={page === pages}
                    onClick={() => setPage(p => p + 1)}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* ── RIGHT: Balance + Fund/Withdraw ── */}
        <div className="wlt-col-right">

          {/* Balance block */}
          <div className="wlt-balance-card">
            <p className="wlt-balance-label">Available Balance</p>
            {authLoading ? (
              <div className="skel" style={{ height: 44, width: 160, marginTop: 8, borderRadius: 6 }} />
            ) : (
              <p className="wlt-balance-amount">₦{walletBalance.toLocaleString()}</p>
            )}
          </div>

          {/* Fund / Withdraw form */}
          <div className="wlt-form-card">
            <div className="wlt-tabs">
              <button
                type="button"
                className={`wlt-tab${tab === 'fund' ? ' active' : ''}`}
                onClick={() => { setTab('fund'); resetForm() }}
              >
                Add Money
              </button>
              <button
                type="button"
                className={`wlt-tab${tab === 'withdraw' ? ' active' : ''}`}
                onClick={() => { setTab('withdraw'); resetForm() }}
              >
                Withdraw
              </button>
            </div>

            <form onSubmit={handleSubmit} className="wlt-form">
              <div className="wlt-form-group">
                <p className="wlt-field-label">Quick amounts</p>
                <div className="wlt-quick-grid">
                  {QUICK_AMOUNTS.map(amt => (
                    <button
                      type="button"
                      key={amt}
                      className={`wlt-quick-btn${selected === amt && !customAmount ? ' active' : ''}`}
                      onClick={() => { setSelected(amt); setCustomAmount('') }}
                      disabled={submitting}
                    >
                      ₦{amt.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="wlt-divider-row">
                <hr className="wlt-divider" />
                <span>or enter amount</span>
                <hr className="wlt-divider" />
              </div>

              <div className="wlt-form-group">
                <p className="wlt-field-label">Custom amount</p>
                <div className="wlt-input-wrap">
                  <span className="wlt-input-prefix">₦</span>
                  <input
                    className="wlt-input"
                    type="number"
                    min="1"
                    placeholder="0"
                    value={customAmount}
                    onChange={e => { setCustomAmount(e.target.value); setSelected(null) }}
                    disabled={submitting}
                  />
                </div>
              </div>

              <button
                className="wlt-submit-btn"
                type="submit"
                disabled={submitting || !amount || amount <= 0}
              >
                {submitting
                  ? 'Processing…'
                  : tab === 'fund'
                    ? `Add${amount && amount > 0 ? ` ₦${amount.toLocaleString()}` : ' Money'}`
                    : `Withdraw${amount && amount > 0 ? ` ₦${amount.toLocaleString()}` : ''}`}
              </button>
            </form>

            {toast && (
              <div className={`wlt-toast wlt-toast-${toast.type}`}>
                {toast.type === 'success' ? '✓ ' : '✕ '}{toast.msg}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
