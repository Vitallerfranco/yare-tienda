import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'

import Home from '@/pages/Home'
import Catalogo from '@/pages/Catalogo'
import ProductoDetalle from '@/pages/ProductoDetalle'
import Checkout from '@/pages/Checkout'
import PedidoConfirmado from '@/pages/PedidoConfirmado'
import Nosotros from '@/pages/Nosotros'
import EnviosYEntregas from '@/pages/EnviosYEntregas'
import PreguntasFrecuentes from '@/pages/PreguntasFrecuentes'
import Mayoristas from '@/pages/Mayoristas'
import Contacto from '@/pages/Contacto'
import NotFound from '@/pages/NotFound'

const AdminGuard = lazy(() => import('@/admin/components/AdminGuard').then((m) => ({ default: m.AdminGuard })))
const AdminLayout = lazy(() => import('@/admin/components/AdminLayout').then((m) => ({ default: m.AdminLayout })))
const AdminLogin = lazy(() => import('@/pages/admin/AdminLogin'))
const AdminResumen = lazy(() => import('@/pages/admin/AdminResumen'))
const AdminProductos = lazy(() => import('@/pages/admin/AdminProductos'))
const AdminProductoForm = lazy(() => import('@/pages/admin/AdminProductoForm'))
const AdminCategorias = lazy(() => import('@/pages/admin/AdminCategorias'))
const AdminPedidos = lazy(() => import('@/pages/admin/AdminPedidos'))
const AdminDescuentos = lazy(() => import('@/pages/admin/AdminDescuentos'))
const AdminContenido = lazy(() => import('@/pages/admin/AdminContenido'))
const AdminConfiguracion = lazy(() => import('@/pages/admin/AdminConfiguracion'))

function AdminFallback() {
  return <div className="flex min-h-screen items-center justify-center text-olive-900/50">Cargando panel...</div>
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="productos" element={<Catalogo />} />
          <Route path="productos/:slug" element={<ProductoDetalle />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="pedido-confirmado/:orderId" element={<PedidoConfirmado />} />
          <Route path="nosotros" element={<Nosotros />} />
          <Route path="envios-y-entregas" element={<EnviosYEntregas />} />
          <Route path="preguntas-frecuentes" element={<PreguntasFrecuentes />} />
          <Route path="mayoristas" element={<Mayoristas />} />
          <Route path="contacto" element={<Contacto />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route
          path="admin/login"
          element={
            <Suspense fallback={<AdminFallback />}>
              <AdminLogin />
            </Suspense>
          }
        />
        <Route
          path="admin"
          element={
            <Suspense fallback={<AdminFallback />}>
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            </Suspense>
          }
        >
          <Route index element={<AdminResumen />} />
          <Route path="productos" element={<AdminProductos />} />
          <Route path="productos/nuevo" element={<AdminProductoForm />} />
          <Route path="productos/:id" element={<AdminProductoForm />} />
          <Route path="categorias" element={<AdminCategorias />} />
          <Route path="pedidos" element={<AdminPedidos />} />
          <Route path="descuentos" element={<AdminDescuentos />} />
          <Route path="contenido" element={<AdminContenido />} />
          <Route path="configuracion" element={<AdminConfiguracion />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
