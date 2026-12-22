import {
  collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc, query, where, orderBy,
} from 'firebase/firestore'
import { db, firebaseEnabled } from './config'
import { seedProducts } from '@/data/seed'
import type { Product } from '@/types'

const COLLECTION = 'productos'

export async function getProducts(): Promise<Product[]> {
  if (!firebaseEnabled || !db) return seedProducts
  const snap = await getDocs(query(collection(db, COLLECTION), where('active', '==', true)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Product)
}

export async function getAllProductsAdmin(): Promise<Product[]> {
  if (!firebaseEnabled || !db) return seedProducts
  const snap = await getDocs(query(collection(db, COLLECTION), orderBy('createdAt', 'desc')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Product)
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!firebaseEnabled || !db) {
    return seedProducts.find((p) => p.slug === slug) ?? null
  }
  const snap = await getDocs(query(collection(db, COLLECTION), where('slug', '==', slug)))
  if (snap.empty) return null
  const d = snap.docs[0]
  return { id: d.id, ...d.data() } as Product
}

export async function getProductsByCategory(categoryId: string): Promise<Product[]> {
  const all = await getProducts()
  return all.filter((p) => p.categoryId === categoryId)
}

export async function createProduct(data: Omit<Product, 'id'>): Promise<string> {
  if (!firebaseEnabled || !db) throw new Error('Firebase no está configurado.')
  const ref = await addDoc(collection(db, COLLECTION), data)
  return ref.id
}

export async function updateProduct(id: string, data: Partial<Product>): Promise<void> {
  if (!firebaseEnabled || !db) throw new Error('Firebase no está configurado.')
  await updateDoc(doc(db, COLLECTION, id), { ...data, updatedAt: Date.now() })
}

export async function deleteProduct(id: string): Promise<void> {
  if (!firebaseEnabled || !db) throw new Error('Firebase no está configurado.')
  await deleteDoc(doc(db, COLLECTION, id))
}

export async function getProductById(id: string): Promise<Product | null> {
  if (!firebaseEnabled || !db) return seedProducts.find((p) => p.id === id) ?? null
  const snap = await getDoc(doc(db, COLLECTION, id))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as Product
}
