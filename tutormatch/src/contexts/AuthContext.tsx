import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import type { User } from 'firebase/auth'
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth'
import { auth } from '../lib/firebase'
import { syncUser, getWalletBalance, switchRole as apiSwitchRole } from '../lib/api'
import type { DbUser } from '../lib/api'

interface AuthContextValue {
  user: User | null
  dbUser: DbUser | null
  walletBalance: number
  refreshWallet: () => Promise<void>
  switchRole: (role: 'student' | 'tutor') => Promise<void>
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  dbUser: null,
  walletBalance: 0,
  refreshWallet: async () => {},
  switchRole: async () => {},
  loading: true,
  signOut: async () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [dbUser, setDbUser] = useState<DbUser | null>(null)
  const [walletBalance, setWalletBalance] = useState(0)
  const [loading, setLoading] = useState(true)
  const hydrated = useRef(false)

  const refreshWallet = useCallback(async () => {
    if (!user) return
    try {
      const balance = await getWalletBalance(user.uid)
      setWalletBalance(balance)
    } catch (err) {
      console.error('Failed to refresh wallet:', err)
    }
  }, [user])

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)

      if (firebaseUser) {
        try {
          const mongoUser = await syncUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
          })
          setDbUser(mongoUser)
          setWalletBalance(mongoUser.walletBalance ?? 0)
        } catch (err) {
          console.error('Failed to sync user with database:', err)
          setDbUser(null)
        }
      } else {
        setDbUser(null)
        setWalletBalance(0)
      }

      if (!hydrated.current) {
        hydrated.current = true
        setLoading(false)
      }
    })
    return unsub
  }, [])

  const switchRole = useCallback(async (role: 'student' | 'tutor') => {
    if (!user) return
    const updated = await apiSwitchRole(user.uid, role)
    setDbUser(updated)
  }, [user])

  const signOut = () => firebaseSignOut(auth)

  return (
    <AuthContext.Provider value={{ user, dbUser, walletBalance, refreshWallet, switchRole, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
