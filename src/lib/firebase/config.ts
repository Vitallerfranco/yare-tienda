import { initializeApp, getApps } from 'firebase/app'
import { initializeFirestore, getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const firebaseEnabled = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId)

export const app = firebaseEnabled
  ? getApps()[0] ?? initializeApp(firebaseConfig)
  : undefined

// ignoreUndefinedProperties: los formularios del admin dejan campos opcionales
// (precio de oferta, compra mínima, vencimiento, etc.) en `undefined` cuando
// están vacíos, y Firestore rechaza por defecto cualquier valor `undefined`.
// El try/catch cubre los recargados en caliente de Vite, donde este módulo
// puede volver a ejecutarse sobre una instancia de Firestore ya inicializada.
function initDb() {
  if (!app) return undefined
  try {
    return initializeFirestore(app, { ignoreUndefinedProperties: true })
  } catch {
    return getFirestore(app)
  }
}

export const db = initDb()
export const auth = app ? getAuth(app) : undefined
export const storage = app ? getStorage(app) : undefined
