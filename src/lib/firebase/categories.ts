import { collection, doc, getDocs, addDoc, updateDoc, deleteDoc, query, orderBy, writeBatch } from 'firebase/firestore'
import { db, firebaseEnabled } from './config'
import { seedCategories } from '@/data/seed'
import type { Category } from '@/types'

const COLLECTION = 'categorias'

export async function getCategories(): Promise<Category[]> {
  if (!firebaseEnabled || !db) return seedCategories
  const snap = await getDocs(query(collection(db, COLLECTION), orderBy('order', 'asc')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Category)
}

export async function createCategory(data: Omit<Category, 'id'>): Promise<string> {
  if (!firebaseEnabled || !db) throw new Error('Firebase no está configurado.')
  const ref = await addDoc(collection(db, COLLECTION), data)
  return ref.id
}

export async function updateCategory(id: string, data: Partial<Category>): Promise<void> {
  if (!firebaseEnabled || !db) throw new Error('Firebase no está configurado.')
  await updateDoc(doc(db, COLLECTION, id), data)
}

export async function deleteCategory(id: string): Promise<void> {
  if (!firebaseEnabled || !db) throw new Error('Firebase no está configurado.')
  await deleteDoc(doc(db, COLLECTION, id))
}

export async function reorderCategories(categories: Category[]): Promise<void> {
  if (!firebaseEnabled || !db) throw new Error('Firebase no está configurado.')
  const batch = writeBatch(db)
  categories.forEach((c, i) => batch.update(doc(db!, COLLECTION, c.id), { order: i }))
  await batch.commit()
}
