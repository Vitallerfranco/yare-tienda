import {
  signInWithEmailAndPassword, signOut as fbSignOut, onAuthStateChanged, type User,
} from 'firebase/auth'
import { auth, firebaseEnabled } from './config'

export { firebaseEnabled }

export async function signIn(email: string, password: string): Promise<void> {
  if (!firebaseEnabled || !auth) {
    throw new Error('Firebase no está configurado. Revisá las variables de entorno.')
  }
  await signInWithEmailAndPassword(auth, email, password)
}

export async function signOut(): Promise<void> {
  if (!auth) return
  await fbSignOut(auth)
}

export async function isAdminUser(user: User): Promise<boolean> {
  const token = await user.getIdTokenResult()
  return token.claims.admin === true
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  if (!firebaseEnabled || !auth) {
    callback(null)
    return () => {}
  }
  return onAuthStateChanged(auth, callback)
}
