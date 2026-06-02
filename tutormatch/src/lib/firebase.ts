import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: 'AIzaSyBO9Eb6p7Lg5XcbSBc0Ex2VDM3XcJwFnjA',
  authDomain: 'tutormatch-1d198.firebaseapp.com',
  projectId: 'tutormatch-1d198',
  storageBucket: 'tutormatch-1d198.appspot.com',
  messagingSenderId: '837678681121',
  appId: '1:837678681121:web:0acac8e2bb03c44a3ee760',
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
export const storage = getStorage(app)
