import { collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore'
import { db, firebaseEnabled } from './config'
import { defaultSiteConfig, seedTestimonials, seedFaqs } from '@/data/seed'
import type { SiteConfig, Testimonial, FaqItem } from '@/types'

const CONFIG_DOC = 'contenido/config'
const TESTIMONIALS_COLLECTION = 'testimonios'
const FAQS_COLLECTION = 'faqs'

export async function getSiteConfig(): Promise<SiteConfig> {
  if (!firebaseEnabled || !db) return defaultSiteConfig
  const snap = await getDoc(doc(db, CONFIG_DOC))
  if (!snap.exists()) return defaultSiteConfig
  return { ...defaultSiteConfig, ...snap.data() } as SiteConfig
}

export async function updateSiteConfig(data: Partial<SiteConfig>): Promise<void> {
  if (!firebaseEnabled || !db) throw new Error('Firebase no está configurado.')
  await setDoc(doc(db, CONFIG_DOC), data, { merge: true })
}

export async function getTestimonials(): Promise<Testimonial[]> {
  if (!firebaseEnabled || !db) return seedTestimonials
  const snap = await getDocs(query(collection(db, TESTIMONIALS_COLLECTION), orderBy('order', 'asc')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Testimonial)
}

export async function createTestimonial(data: Omit<Testimonial, 'id'>): Promise<string> {
  if (!firebaseEnabled || !db) throw new Error('Firebase no está configurado.')
  const ref = await addDoc(collection(db, TESTIMONIALS_COLLECTION), data)
  return ref.id
}

export async function updateTestimonial(id: string, data: Partial<Testimonial>): Promise<void> {
  if (!firebaseEnabled || !db) throw new Error('Firebase no está configurado.')
  await updateDoc(doc(db, TESTIMONIALS_COLLECTION, id), data)
}

export async function deleteTestimonial(id: string): Promise<void> {
  if (!firebaseEnabled || !db) throw new Error('Firebase no está configurado.')
  await deleteDoc(doc(db, TESTIMONIALS_COLLECTION, id))
}

export async function getFaqs(): Promise<FaqItem[]> {
  if (!firebaseEnabled || !db) return seedFaqs
  const snap = await getDocs(query(collection(db, FAQS_COLLECTION), orderBy('order', 'asc')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as FaqItem)
}

export async function createFaq(data: Omit<FaqItem, 'id'>): Promise<string> {
  if (!firebaseEnabled || !db) throw new Error('Firebase no está configurado.')
  const ref = await addDoc(collection(db, FAQS_COLLECTION), data)
  return ref.id
}

export async function updateFaq(id: string, data: Partial<FaqItem>): Promise<void> {
  if (!firebaseEnabled || !db) throw new Error('Firebase no está configurado.')
  await updateDoc(doc(db, FAQS_COLLECTION, id), data)
}

export async function deleteFaq(id: string): Promise<void> {
  if (!firebaseEnabled || !db) throw new Error('Firebase no está configurado.')
  await deleteDoc(doc(db, FAQS_COLLECTION, id))
}
