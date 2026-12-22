import { z } from 'zod'

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(3, 'Ingresá tu nombre y apellido').max(80),
  customerPhone: z
    .string()
    .trim()
    .min(8, 'Ingresá un teléfono válido')
    .max(20)
    .regex(/^[0-9+\-\s()]+$/, 'El teléfono solo puede tener números'),
  locality: z.string().trim().min(2, 'Ingresá tu localidad').max(80),
  province: z.string().trim().min(2, 'Ingresá tu provincia').max(80),
  deliveryMethod: z.enum(['envio', 'retiro', 'correo']),
  note: z.string().trim().max(300).optional(),
  honeypot: z.string().max(0, 'Detectamos actividad sospechosa'),
})

export type CheckoutFormValues = z.infer<typeof checkoutSchema>

export const wholesaleContactSchema = z.object({
  businessName: z.string().trim().min(2, 'Ingresá el nombre del negocio').max(100),
  contactName: z.string().trim().min(2, 'Ingresá tu nombre').max(80),
  phone: z.string().trim().min(8, 'Ingresá un teléfono válido').max(20),
  email: z.string().trim().email('Ingresá un email válido'),
  message: z.string().trim().min(10, 'Contanos un poco más').max(500),
  honeypot: z.string().max(0),
})

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Ingresá tu nombre').max(80),
  email: z.string().trim().email('Ingresá un email válido'),
  message: z.string().trim().min(10, 'Contanos un poco más').max(500),
  honeypot: z.string().max(0),
})
