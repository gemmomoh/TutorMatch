import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { getTransactions } from '../lib/api'
import type { WalletTransaction, TransactionType } from '../lib/api'
import { Link } from 'react-router-dom'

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
    case 'fund': return '↓'
    case 'withdraw': return '↑'
    case 'payment': return '↑'
    case 'earning': return '↓'
    case 'refund': return '↓'
    case 'refund_debit': return '↑'
  }
}

function txColor(type: WalletTransaction['type']): string {
  switch (type) {
    case 'fund': return 'tx-positive'
    case 'earning': return 'tx-positive'
    case 'refund': return 'tx-positive'
    case 'withdraw': return 'tx-negative'
    case 'payment': return 'tx-negative'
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

export default function TransactionHistoryPage() {
  const { user, walletBalance, loading: authLoading } = useAuth()
  const [transactions, setTransactions] = useState<WalletTransaction[]>([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [page, setPage] = useState(1)
  const [filter, setFilter] = useState<TransactionType>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async (uid: string, type: TransactionType, p: number) => {
    setLoading(true)
    setError('')
    try {
      const data = await getTransactions(uid, type, p)
      setTransactions(data.transactions)
      setTotal(data.total)
      setPages(data.pages)
    } catch {
      setError('Failed to load transactions')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (user) load(user.uid, filter, page)
  }, [user, filter, page, load])

  function handleFilter(type: TransactionType) {
    setFilter(type)
    setPage(1)
  }

  return (
    <div className="wallet-page">
      <div className="wallet-card" style={{ maxWidth: 680 }}>
        <div className="wallet-header">
          <div className="wallet-icon">₦</div>
          <div>
            <h1 className="wallet-title">Transaction History</h1>
            <p className="wallet-subtitle">All wallet activity</p>
          </div>
        </div>

        <div className="wallet-balance-block" style={{ marginBottom: 24 }}>
          <p className="wallet-balance-label">Current Balance</p>
          {authLoading ? (
            <div className="skel" style={{ height: 40, width: 160, marginTop: 4 }} />
          ) : (
            <p className="wallet-balance-amount">₦{walletBalance.toLocaleString()}</p>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
          {FILTER_TYPES.map(t => (
            <button
              key={t}
              type="button"
              onClick={() => handleFilter(t)}
              className={`wallet-quick-btn${filter === t ? ' selected' : ''}`}
              style={{ padding: '6px 14px', fontSize: 13 }}
            >
              {TYPE_LABELS[t]}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skel" style={{ height: 64, borderRadius: 12 }} />
            ))}
          </div>
        ) : error ? (
          <p style={{ color: 'var(--color-error, #ef4444)', textAlign: 'center', padding: '32px 0' }}>{error}</p>
        ) : transactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--color-muted, #9ca3af)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>💳</div>
            <p style={{ fontSize: 15 }}>No transactions yet.</p>
            {filter !== 'all' && (
              <button type="button" className="wallet-quick-btn" style={{ marginTop: 12 }} onClick={() => handleFilter('all')}>
                Show all
              </button>
            )}
            <div style={{ marginTop: 20 }}>
              <Link to="/fund-wallet" className="btn-primary" style={{ textDecoration: 'none', padding: '10px 24px' }}>
                Fund Wallet
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p style={{ fontSize: 13, color: 'var(--color-muted, #9ca3af)', marginBottom: 12 }}>
              {total} transaction{total !== 1 ? 's' : ''}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {transactions.map(tx => (
                <div key={tx._id} className="tx-row">
                  <div className={`tx-icon-wrap ${txColor(tx.type)}`}>
                    {txIcon(tx.type)}
                  </div>
                  <div className="tx-info">
                    <p className="tx-desc">{tx.description}</p>
                    <p className="tx-date">{formatDate(tx.createdAt)}</p>
                  </div>
                  <div className="tx-amount-col">
                    <span className={`tx-amount ${txColor(tx.type)}`}>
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
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 24 }}>
                <button
                  type="button"
                  className="wallet-quick-btn"
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                  style={{ padding: '6px 16px' }}
                >
                  ← Prev
                </button>
                <span style={{ lineHeight: '34px', fontSize: 13, color: 'var(--color-muted, #9ca3af)' }}>
                  {page} / {pages}
                </span>
                <button
                  type="button"
                  className="wallet-quick-btn"
                  disabled={page === pages}
                  onClick={() => setPage(p => p + 1)}
                  style={{ padding: '6px 16px' }}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
