// One-off script to grant the admin:true custom claim to a Firebase Auth user,
// so they can sign in to /admin. Run with:
//   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json node scripts/set-admin-claim.mjs user@example.com
import { initializeApp, cert, applicationDefault } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { readFileSync, existsSync } from 'node:fs'

const email = process.argv[2]
if (!email) {
  console.error('Uso: node scripts/set-admin-claim.mjs correo@ejemplo.com')
  process.exit(1)
}

const credsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS
const app = credsPath && existsSync(credsPath)
  ? initializeApp({ credential: cert(JSON.parse(readFileSync(credsPath, 'utf-8'))) })
  : initializeApp({ credential: applicationDefault() })

const auth = getAuth(app)
const user = await auth.getUserByEmail(email)
await auth.setCustomUserClaims(user.uid, { admin: true })
console.log(`Listo: ${email} ahora tiene el custom claim admin:true.`)
console.log('El usuario debe cerrar sesión y volver a iniciar sesión para que el claim tome efecto.')
