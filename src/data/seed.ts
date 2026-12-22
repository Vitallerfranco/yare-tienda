import type { Category, Product, Testimonial, FaqItem, SiteConfig, DiscountCode } from '@/types'

export const seedCategories: Category[] = [
  { id: 'cat-mates', slug: 'mates', name: 'Mates', image: '/images/products/mate-torpedo-algarrobo-1.jpg', order: 1 },
  { id: 'cat-materas', slug: 'materas', name: 'Materas', image: '/images/products/matera-cuero-crudo-1.jpg', order: 2 },
  { id: 'cat-combos', slug: 'combos', name: 'Combos', image: '/images/products/mate-cincelado-oscuro-1.jpg', order: 3 },
]

const now = Date.now()

function product(p: Partial<Product> & Pick<Product, 'id' | 'slug' | 'name' | 'categoryId' | 'priceRetail'>): Product {
  return {
    description: '',
    materials: '',
    measurements: '',
    careInstructions:
      'Antes de usarlo por primera vez, cura tu mate: llenalo con yerba usada y agua tibia, dejalo reposar 24 horas y repetí si es de calabaza. Evitá el lavavajillas y el agua hirviendo directa.',
    images: ['/images/products/placeholder.jpg'],
    priceWholesale: Math.round(p.priceRetail * 0.78),
    wholesaleMinQty: 6,
    stock: 20,
    variants: [],
    featured: false,
    active: true,
    tags: [],
    createdAt: now,
    updatedAt: now,
    ...p,
  }
}

export const seedProducts: Product[] = [
  product({
    id: 'p1', slug: 'mate-imperial-alpaca', name: 'Mate Imperial Alpaca', categoryId: 'cat-mates',
    priceRetail: 38000, featured: true, stock: 14,
    description: 'Mate de calabaza forrado en cuero crudo cosido a mano, con virola de alpaca repujada. Una pieza clásica, pensada para durar toda la vida.',
    materials: 'Calabaza natural, cuero crudo, alpaca (alpaca nickel silver)',
    measurements: 'Alto 10 cm · Diámetro boca 5 cm',
    images: ['/images/products/mate-imperial-alpaca-1.jpg', '/images/products/mate-imperial-alpaca-2.jpg'],
    tags: ['mas-vendido', 'premium'],
  }),
  product({
    id: 'p3', slug: 'mate-torpedo-algarrobo', name: 'Mate Torpedo de Algarrobo', categoryId: 'cat-mates',
    priceRetail: 24000, stock: 18,
    description: 'Tallado en madera de algarrobo maciza, con virola de alpaca lisa. Forma torpedo, ideal para mates de pico ancho y cebado parado.',
    materials: 'Algarrobo macizo, virola de alpaca',
    measurements: 'Alto 10 cm',
    images: ['/images/products/mate-torpedo-algarrobo-1.jpg', '/images/products/mate-torpedo-algarrobo-2.jpg'],
  }),
  product({
    id: 'p4', slug: 'mate-calabaza-decapado', name: 'Mate Calabaza Decapado', categoryId: 'cat-mates',
    priceRetail: 15800, stock: 25,
    description: 'Calabaza natural decapada, sin forrar, virola de alpaca lisa. Liviano y fresco, ideal para el verano.',
    materials: 'Calabaza natural, virola de alpaca',
    images: ['/images/products/mate-calabaza-decapado-1.jpg'],
  }),
  product({
    id: 'p5', slug: 'mate-ceramica-pintada', name: 'Mate de Cerámica Pintada a Mano', categoryId: 'cat-mates',
    priceRetail: 16500, stock: 22,
    description: 'Mate de cerámica artesanal, pintado a mano con pinceladas en negro sobre base blanca y naranja. Una pieza única de diseño para la mesa.',
    materials: 'Cerámica',
    images: ['/images/products/mate-ceramica-pintada-1.jpg', '/images/products/mate-ceramica-pintada-2.jpg'],
    tags: ['diseno'],
  }),
  product({
    id: 'p9', slug: 'matera-cuero-crudo', name: 'Matera de Cuero con Manija', categoryId: 'cat-materas',
    priceRetail: 42000, featured: true, stock: 10,
    description: 'Matera de cuero genuino con manija y costura a mano, ideal para llevar el mate, la bombilla y el termo a cualquier lado.',
    materials: 'Cuero genuino', measurements: '18 x 14 x 12 cm',
    images: ['/images/products/matera-cuero-crudo-1.jpg', '/images/products/matera-cuero-crudo-2.jpg'],
    tags: ['mas-vendido'],
  }),
  product({
    id: 'p14', slug: 'set-premium-alpaca', name: 'Set Premium Alpaca: Mate + Bombilla + Matera', categoryId: 'cat-combos',
    priceRetail: 65000, featured: true, stock: 8,
    description: 'Nuestro set más completo: mate cincelado con virola de alpaca, bombilla cincelada y matera de cuero. El regalo ideal.',
    wholesaleMinQty: 3,
    images: ['/images/products/mate-cincelado-oscuro-1.jpg', '/images/products/matera-cuero-crudo-1.jpg'],
    tags: ['premium', 'regalo'],
  }),
  product({
    id: 'p17', slug: 'mate-calabaza-lacado-negro', name: 'Mate Calabaza Lacado Negro con Pie', categoryId: 'cat-mates',
    priceRetail: 26000, stock: 16,
    description: 'Calabaza lacada en negro, con virola de alpaca y base de tres patas torneadas. Un clásico con mucho carácter.',
    materials: 'Calabaza lacada, virola de alpaca, base de madera',
    measurements: 'Alto 10 cm',
    images: ['/images/products/mate-calabaza-lacado-negro-1.jpg'],
  }),
  product({
    id: 'p18', slug: 'mate-imperial-rojo', name: 'Mate Imperial Rojo con Virola Repujada', categoryId: 'cat-mates',
    priceRetail: 45000, salePrice: 36000, featured: true, stock: 9,
    description: 'Calabaza lacada en rojo, con virola de alpaca repujada a mano y base de madera de tres patas. Una pieza premium para los que más saben de mate.',
    materials: 'Calabaza lacada, alpaca repujada, base de madera',
    measurements: 'Alto 11 cm',
    images: ['/images/products/mate-imperial-rojo-1.jpg'],
    tags: ['premium'],
  }),
  product({
    id: 'p19', slug: 'mate-calabaza-cobre', name: 'Mate Calabaza Cobre con Virola Grabada', categoryId: 'cat-mates',
    priceRetail: 27500, stock: 15,
    description: 'Calabaza lacada en tono cobre, con virola de alpaca grabada en damero y base de tres patas.',
    materials: 'Calabaza lacada, virola de alpaca, base de madera',
    measurements: 'Alto 10 cm',
    images: ['/images/products/mate-calabaza-cobre-1.jpg'],
  }),
  product({
    id: 'p20', slug: 'estuche-cuero-sol', name: 'Estuche de Cuero con Sol Grabado', categoryId: 'cat-materas',
    priceRetail: 18000, stock: 20,
    description: 'Estuche de cuero genuino con cierre y sol grabado a fuego. Perfecto para llevar yerba, azúcar o tus accesorios de mate.',
    materials: 'Cuero genuino', measurements: '18 x 15 cm',
    images: ['/images/products/estuche-cuero-sol-1.jpg', '/images/products/estuche-cuero-sol-2.jpg'],
  }),
  product({
    id: 'p21', slug: 'mate-cincelado-oscuro', name: 'Mate Cincelado Oscuro con Pie', categoryId: 'cat-mates',
    priceRetail: 29000, stock: 11,
    description: 'Calabaza con textura cincelada y virola de alpaca grabada, sobre base de tres patas. Una terminación rústica y elegante.',
    materials: 'Calabaza, virola de alpaca, base de madera',
    measurements: 'Alto 10 cm',
    images: ['/images/products/mate-cincelado-oscuro-1.jpg'],
  }),
]

export const seedTestimonials: Testimonial[] = [
  { id: 't1', name: 'Agustina R.', text: 'Pedí el set premium para un regalo y quedó impecable. La calidad del cuero es otra cosa.', rating: 5, order: 1 },
  { id: 't2', name: 'Nico F.', text: 'Compré por mayor para mi kiosco y la atención por WhatsApp fue rapidísima. Todo prolijo.', rating: 5, order: 2 },
  { id: 't3', name: 'Male S.', text: 'El mate imperial alpaca es una obra de arte. Llegó perfecto y antes de lo esperado.', rating: 5, order: 3 },
]

export const seedFaqs: FaqItem[] = [
  { id: 'f1', question: '¿Cómo hago un pedido?', answer: 'Agregás los productos al carrito, completás tus datos de entrega y el pedido se envía por WhatsApp para coordinar el pago y la entrega.', order: 1 },
  { id: 'f2', question: '¿Qué medios de pago aceptan?', answer: 'Transferencia bancaria y efectivo. Coordinamos el medio de pago por WhatsApp una vez confirmado el pedido.', order: 2 },
  { id: 'f3', question: '¿Hacen envíos a todo el país?', answer: 'Sí, enviamos a todo el país por correo o cadetería según la zona. El costo se coordina por WhatsApp.', order: 3 },
  { id: 'f4', question: '¿Venden por mayor?', answer: 'Sí, tenemos precios especiales por mayor a partir de ciertas cantidades. Escribinos a nuestra sección de Mayoristas.', order: 4 },
  { id: 'f5', question: '¿Cómo curo mi mate nuevo?', answer: 'Cada ficha de producto incluye las instrucciones de curado según el material. Ante cualquier duda, consultanos por WhatsApp.', order: 5 },
]

export const defaultSiteConfig: SiteConfig = {
  whatsappNumber: '5491125869983',
  instagramUrl: 'https://instagram.com/tomayare',
  tiktokUrl: 'https://tiktok.com/@tomayare',
  wholesaleThreshold: 6,
  announcementBanner: { enabled: true, text: '🎄 Envíos para Navidad · Descuentos de temporada en toda la web' },
  storePaused: { enabled: false, message: 'Estamos de pausa, ¡volvemos pronto!' },
  contactEmail: 'industria.yare@gmail.com',
  heroTitle: 'Yaré',
  heroClaim: 'Calidad, diseño y buenos momentos',
  heroCtaText: 'Ver catálogo',
  aboutTitle: 'Sobre Yaré',
  aboutText:
    'Yaré nació de las ganas de compartir el mate como se merece: con diseño, calidad y buena onda. Elegimos cada material y cada artesano con los que trabajamos para que cada mate, bombilla o matera que llega a tus manos tenga una historia atrás.',
  aboutImage: '/images/products/mate-imperial-alpaca-2.jpg',
  shippingText:
    'Hacemos envíos a todo el país por correo y cadetería en AMBA. Los tiempos y costos se coordinan por WhatsApp una vez confirmado el pedido.',
}

export const seedDiscountCodes: DiscountCode[] = [
  {
    id: 'd1', code: 'NAVIDAD10', type: 'percent', value: 10, active: true,
    usageCount: 0, createdAt: now,
  },
]
