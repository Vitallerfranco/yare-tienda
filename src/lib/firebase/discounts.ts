import {
  collection, doc, getDocs, addDoc, updateDoc, deleteDoc, query, orderBy, increment,
} from 'firebase/firestore'
import { db, firebaseEnabled } from './config'
import { seedDiscountCodes } from '@/data/seed'
import type { DiscountCode } from '@/types'

const COLLECTION = 'codigosDescuento'
const LOCAL_KEY = 'yare_demo_discount_codes'

function readLocal(): DiscountCode[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    return raw ? (JSON.parse(raw) as DiscountCode[]) : seedDiscountCodes
  } catch {
    return seedDiscountCodes
  }
}

function writeLocal(codes: DiscountCode[]) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(codes))
}

export async function getDiscountCodes(): Promise<DiscountCode[]> {
  if (!firebaseEnabled || !db) return readLocal()
  const snap = await getDocs(query(collection(db, COLLECTION), orderBy('createdAt', 'desc')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as DiscountCode)
}

export async function createDiscountCode(data: Omit<DiscountCode, 'id'>): Promise<string> {
  const payload = { ...data, code: data.code.trim().toUpperCase() }
  if (!firebaseEnabled || !db) {
    const id = `local-${Date.now()}`
    const codes = readLocal()
    codes.unshift({ id, ...payload })
    writeLocal(codes)
    return id
  }
  const ref = await addDoc(collection(db, COLLECTION), payload)
  return ref.id
}

export async function updateDiscountCode(id: string, data: Partial<DiscountCode>): Promise<void> {
  if (!firebaseEnabled || !db) {
    const codes = readLocal()
    const idx = codes.findIndex((c) => c.id === id)
    if (idx >= 0) codes[idx] = { ...codes[idx], ...data }
    writeLocal(codes)
    return
  }
  await updateDoc(doc(db, COLLECTION, id), data)
}

export async function deleteDiscountCode(id: string): Promise<void> {
  if (!firebaseEnabled || !db) {
    writeLocal(readLocal().filter((c) => c.id !== id))
    return
  }
  await deleteDoc(doc(db, COLLECTION, id))
}

export interface DiscountValidationResult {
  valid: boolean
  message: string
  discount?: DiscountCode
  discountAmount?: number
}

export async function validateDiscountCode(rawCode: string, subtotal: number): Promise<DiscountValidationResult> {
  const code = rawCode.trim().toUpperCase()
  if (!code) return { valid: false, message: 'Ingresá un código.' }

  const codes = await getDiscountCodes()
  const found = codes.find((c) => c.code === code)

  if (!found) return { valid: false, message: 'Ese código no existe.' }
  if (!found.active) return { valid: false, message: 'Ese código ya no está activo.' }
  if (found.expiresAt && found.expiresAt < Date.now()) return { valid: false, message: 'Ese código venció.' }
  if (found.usageLimit && found.usageCount >= found.usageLimit) {
    return { valid: false, message: 'Ese código llegó a su límite de usos.' }
  }
  if (found.minSubtotal && subtotal < found.minSubtotal) {
    return { valid: false, message: `Este código requiere una compra mínima de ${found.minSubtotal}.` }
  }

  const discountAmount = found.type === 'percent'
    ? Math.round(subtotal * (found.value / 100))
    : Math.min(found.value, subtotal)

  return { valid: true, message: '¡Código aplicado!', discount: found, discountAmount }
}

// Usa un incremento atómico en Firestore (en vez de leer y volver a escribir
// el contador) para que dos compras casi simultáneas con el mismo código no
// se pisen entre sí y "pierdan" un uso.
export async function registerDiscountCodeUsage(id: string, currentUsageCount: number): Promise<void> {
  if (!firebaseEnabled || !db) {
    await updateDiscountCode(id, { usageCount: currentUsageCount + 1 })
    return
  }
  await updateDoc(doc(db, COLLECTION, id), { usageCount: increment(1) })
}
