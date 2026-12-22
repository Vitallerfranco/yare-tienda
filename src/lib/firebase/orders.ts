import { collection, doc, getDocs, addDoc, updateDoc, query, orderBy } from 'firebase/firestore'
import { db, firebaseEnabled } from './config'
import type { Order } from '@/types'

const COLLECTION = 'pedidos'
const LOCAL_KEY = 'yare_demo_orders'

function readLocalOrders(): Order[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    return raw ? (JSON.parse(raw) as Order[]) : []
  } catch {
    return []
  }
}

function writeLocalOrders(orders: Order[]) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(orders))
}

export async function createOrder(data: Omit<Order, 'id'>): Promise<string> {
  if (!firebaseEnabled || !db) {
    const id = `local-${Date.now()}`
    const orders = readLocalOrders()
    orders.unshift({ id, ...data })
    writeLocalOrders(orders)
    return id
  }
  const ref = await addDoc(collection(db, COLLECTION), data)
  return ref.id
}

export async function getOrders(): Promise<Order[]> {
  if (!firebaseEnabled || !db) return readLocalOrders()
  const snap = await getDocs(query(collection(db, COLLECTION), orderBy('createdAt', 'desc')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Order)
}

export async function updateOrderStatus(id: string, status: Order['status']): Promise<void> {
  if (!firebaseEnabled || !db) {
    const orders = readLocalOrders()
    const idx = orders.findIndex((o) => o.id === id)
    if (idx >= 0) {
      orders[idx].status = status
      writeLocalOrders(orders)
    }
    return
  }
  await updateDoc(doc(db, COLLECTION, id), { status })
}

const COOLDOWN_MS = 30_000
const COOLDOWN_KEY = 'yare_last_order_ts'

export function isOnCooldown(): boolean {
  const last = Number(localStorage.getItem(COOLDOWN_KEY) ?? 0)
  return Date.now() - last < COOLDOWN_MS
}

export function startCooldown(): void {
  localStorage.setItem(COOLDOWN_KEY, String(Date.now()))
}

export function generateOrderNumber(): string {
  const n = Math.floor(100000 + Math.random() * 900000)
  return `YR-${n}`
}
