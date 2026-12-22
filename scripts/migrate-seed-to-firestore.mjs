// One-off script to copy the local demo catalog (src/data/seed.ts) into a real
// Firestore project: categories, products, discount codes and site config.
// Run it once, right after creating the Firebase project and enabling Firestore:
//
//   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json node scripts/migrate-seed-to-firestore.mjs
//
// Safe to re-run: it upserts by fixed document ids, so running it twice just
// overwrites the same documents instead of duplicating them.
import { initializeApp, cert, applicationDefault } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import ts from 'typescript'

const credsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS
const app = credsPath && existsSync(credsPath)
  ? initializeApp({ credential: cert(JSON.parse(readFileSync(credsPath, 'utf-8'))) })
  : initializeApp({ credential: applicationDefault() })

const db = getFirestore(app)

// Load src/data/seed.ts without a bundler: transpile it on the fly and import it.
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const seedPath = path.join(__dirname, '..', 'src', 'data', 'seed.ts')
const source = readFileSync(seedPath, 'utf-8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
})
const tmpPath = path.join(__dirname, '.seed-compiled.mjs')
const { writeFileSync, unlinkSync } = await import('node:fs')
writeFileSync(tmpPath, outputText)
const seed = await import(`file://${tmpPath}`)
unlinkSync(tmpPath)

const {
  seedCategories, seedProducts, seedDiscountCodes, seedTestimonials, seedFaqs, defaultSiteConfig,
} = seed

async function upsertAll(collectionName, docs, idField = 'id') {
  const batch = db.batch()
  for (const d of docs) {
    const { [idField]: id, ...data } = d
    batch.set(db.collection(collectionName).doc(id), data, { merge: true })
  }
  await batch.commit()
  console.log(`✓ ${docs.length} documento(s) en "${collectionName}"`)
}

await upsertAll('categorias', seedCategories)
await upsertAll('productos', seedProducts)
await upsertAll('codigosDescuento', seedDiscountCodes)
await upsertAll('testimonios', seedTestimonials)
await upsertAll('faqs', seedFaqs)
await db.doc('contenido/config').set(defaultSiteConfig, { merge: true })
console.log('✓ configuración del sitio ("contenido/config")')

console.log('\nListo. Revisá /admin en el sitio para confirmar que los productos aparecen.')
