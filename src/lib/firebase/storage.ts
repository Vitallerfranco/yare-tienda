import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'
import { storage, firebaseEnabled } from './config'

const MAX_DIMENSION = 1600
const JPEG_QUALITY = 0.82

/** Resizes and re-encodes an image client-side before upload, to keep Storage usage low. */
async function compressImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return file
  ctx.drawImage(bitmap, 0, 0, width, height)

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob ?? file), 'image/webp', JPEG_QUALITY)
  })
}

export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!firebaseEnabled || !storage) {
    throw new Error('Firebase Storage no está configurado.')
  }
  const compressed = await compressImage(file)
  const path = `${folder}/${Date.now()}.webp`
  const storageRef = ref(storage, path)
  await uploadBytes(storageRef, compressed, { contentType: 'image/webp' })
  return getDownloadURL(storageRef)
}

export async function uploadProductImage(file: File, productId: string): Promise<string> {
  return uploadImage(file, `productos/${productId}`)
}

export async function uploadCategoryImage(file: File, categoryId: string): Promise<string> {
  return uploadImage(file, `categorias/${categoryId}`)
}

export async function uploadSiteImage(file: File, key: string): Promise<string> {
  return uploadImage(file, `contenido/${key}`)
}

export async function deleteProductImage(url: string): Promise<void> {
  if (!firebaseEnabled || !storage) return
  try {
    const storageRef = ref(storage, url)
    await deleteObject(storageRef)
  } catch {
    // La imagen puede ya no existir; no es un error fatal.
  }
}
