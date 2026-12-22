// Generates public/sitemap.xml from the static routes plus the product slugs
// hardcoded in src/data/seed.ts. In production, replace the product list with
// a Firestore read (see README) once real products live in the database.
import { writeFileSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SITE_URL = 'https://tomayare.com'

const STATIC_PATHS = [
  '/',
  '/productos',
  '/nosotros',
  '/envios-y-entregas',
  '/preguntas-frecuentes',
  '/mayoristas',
  '/contacto',
]

function extractSlugs(seedSource) {
  const matches = seedSource.matchAll(/slug:\s*'([a-z0-9-]+)'/g)
  return [...matches].map((m) => m[1])
}

const seedSource = readFileSync(path.join(__dirname, '../src/data/seed.ts'), 'utf-8')
const productSlugs = extractSlugs(seedSource).filter((slug) => !slug.startsWith('cat-'))

const urls = [
  ...STATIC_PATHS.map((p) => ({ loc: p, priority: p === '/' ? '1.0' : '0.8' })),
  ...productSlugs.map((slug) => ({ loc: `/productos/${slug}`, priority: '0.7' })),
]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${SITE_URL}${u.loc}</loc>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n')}
</urlset>
`

writeFileSync(path.join(__dirname, '../public/sitemap.xml'), xml)
console.log(`sitemap.xml generado con ${urls.length} URLs.`)
