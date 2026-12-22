# Yaré — E-commerce sin pagos online

Sitio de Yaré (mates, materas y combos de regalo), con catálogo,
carrito, checkout que cierra por WhatsApp, y un panel de administración
completo. No integra ninguna pasarela de pago: el pago y el envío se coordinan
siempre por WhatsApp.

## Stack

- React 18 + Vite + TypeScript
- Tailwind CSS v4
- React Router v6
- Zustand (carrito persistido en `localStorage`)
- Firebase: Firestore, Auth, Storage
- Framer Motion, lucide-react, react-helmet-async, zod

## Cómo correrlo localmente

```bash
npm install
npm run dev
```

El sitio funciona **sin Firebase configurado**: usa datos de ejemplo
(`src/data/seed.ts`, 11 productos) como catálogo de lectura y guarda los
pedidos en `localStorage` en vez de Firestore. Es útil para ver el diseño y
probar el flujo de compra de punta a punta sin crear un proyecto de Firebase
todavía. El panel `/admin` sí requiere Firebase configurado (ver abajo).

## Configurar Firebase (para producción)

1. Creá un proyecto en [Firebase Console](https://console.firebase.google.com).
2. Activá **Firestore**, **Authentication (Email/Password)** y **Storage**.
3. Copiá `.env.example` a `.env` y completá las variables `VITE_FIREBASE_*`
   con los datos de tu app web (Configuración del proyecto → Tus apps).
4. Desplegá las reglas de seguridad incluidas en el repo:

   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add   # elegí tu proyecto
   firebase deploy --only firestore:rules,storage:rules
   ```

5. Migrá el catálogo de ejemplo (productos, categorías, códigos de
   descuento, testimonios, preguntas frecuentes y configuración) a Firestore
   con un solo comando:

   ```bash
   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json npm run migrate-seed
   ```

   Es seguro correrlo más de una vez (sobrescribe los mismos documentos en
   vez de duplicarlos). Después de esto ya podés editar todo desde `/admin`.

### Crear el usuario admin y el custom claim

El panel `/admin` solo deja entrar a usuarios con el **custom claim**
`admin: true`. Para crear uno:

1. Creá el usuario en Firebase Console → Authentication → Add user (o desde
   el login del panel si preferís manejarlo distinto).
2. Descargá una clave de cuenta de servicio (Configuración del proyecto →
   Cuentas de servicio → Generar nueva clave privada) y guardala fuera del
   repo, por ejemplo como `service-account.json`.
3. Corré:

   ```bash
   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json npm run set-admin -- tu-email@ejemplo.com
   ```

4. El usuario debe cerrar sesión y volver a entrar para que el claim tome
   efecto, y después ya puede entrar a `/admin`.

## Estructura de carpetas

```
src/
  admin/          componentes exclusivos del panel (layout, guard, uploader)
  components/     componentes públicos reutilizables (layout, cart, product, home, ui)
  data/           datos de ejemplo (seed.ts)
  hooks/          hooks compartidos (useAsyncData, useAdminAuth)
  lib/
    firebase/      config + acceso a Firestore/Auth/Storage por colección
    validation.ts  esquemas zod de los formularios
  pages/          páginas públicas
  pages/admin/    páginas del panel
  store/          Zustand (carrito, configuración del sitio)
  types/          tipos compartidos
  utils/          formato de precios, armado del mensaje de WhatsApp
```

## Flujo de pedido por WhatsApp

Al confirmar el checkout, el pedido se guarda primero en Firestore
(colección `pedidos`, estado `pendiente`) y recién después se abre
`wa.me/<numero>?text=...` con el detalle. Si el navegador bloquea el popup,
la pantalla de confirmación ofrece un botón para abrirlo manualmente. El
número de WhatsApp sale siempre de `/admin/configuracion`, nunca está
hardcodeado en el código.

## Seguridad

- `firestore.rules` / `storage.rules`: lectura pública solo de productos,
  categorías y contenido; escritura exclusiva para usuarios con el custom
  claim `admin: true`. La colección `pedidos` acepta `create` público pero
  validado en forma (campos requeridos, tamaños máximos, `status` fijo en
  `pendiente`, timestamp dentro de una ventana de ±2 minutos), y solo admin
  puede leer o cambiar su estado.
- Formularios validados con `zod` en el cliente y por las reglas de
  Firestore en el servidor.
- Honeypot invisible (`website`) en los formularios de checkout, mayoristas
  y contacto.
- Cooldown de 30s en `localStorage` antes de permitir un nuevo pedido, para
  frenar envíos repetidos desde el mismo navegador.
- Sin `dangerouslySetInnerHTML` en ningún componente.
- Headers de seguridad en `vercel.json` (CSP, X-Frame-Options,
  Referrer-Policy, X-Content-Type-Options, HSTS, Permissions-Policy). El CSP
  permite `script-src 'unsafe-inline'` porque `react-helmet-async` inyecta
  el JSON-LD como `<script>` inline; si preferís evitarlo, se puede migrar a
  hashes o nonces por request.
- `.env` está en `.gitignore`; nunca commitees las credenciales reales.

## SEO

- Meta tags + Open Graph/Twitter por página vía `react-helmet-async`
  (`src/components/SEO.tsx`).
- JSON-LD: `Organization` (home), `Product` + `BreadcrumbList` (ficha de
  producto), `FAQPage` (preguntas frecuentes).
- `public/robots.txt` y `public/sitemap.xml` (este último se regenera en
  cada build con `scripts/generate-sitemap.mjs` a partir de los slugs de
  `src/data/seed.ts`). **Importante**: una vez que los productos reales
  vivan en Firestore, reemplazá ese script por uno que lea la colección
  `productos` para que el sitemap refleje el catálogo real.
- Imágenes con `width`/`height` explícitos y `loading="lazy"` para evitar
  CLS; subida de imágenes del panel se comprime a WebP en el cliente antes
  de subir a Storage.

## Deploy en Vercel

```bash
npm i -g vercel
vercel
```

Cargá las variables `VITE_FIREBASE_*` en Vercel (Project Settings →
Environment Variables) antes de deployar a producción. `vercel.json` ya
define el rewrite a `index.html` (SPA) y los headers de seguridad.

## Limitaciones conocidas / próximos pasos

- El sitemap se genera a partir de los datos de ejemplo, no de Firestore
  (ver nota de SEO arriba).
- El reordenamiento de categorías e imágenes usa botones arriba/abajo en
  vez de drag & drop; es funcionalmente equivalente pero más simple de
  mantener.
- No hay tests automatizados todavía.
