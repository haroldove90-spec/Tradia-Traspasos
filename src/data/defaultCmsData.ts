import {
  CategoryItem,
  FaqItem,
  FormsConfig,
  GuideItem,
  PublishPlan,
  SiteSettings,
  TestimonialItem,
  ValuationMultiplier,
} from '../types/traspaso';

export const DEFAULT_FORMS_CONFIG: FormsConfig = {
  enabled: true,
  whatsappNumber: '524421180494',
  whatsappDisplay: '442 118 0494',
  headerTitle: 'Formularios Tradia',
  headerSubtitle:
    'Publica un clasificado, solicita búsqueda personalizada de negocio o registra tu traspaso en minutos.',
  allianceNote: 'TRADIA · Traspasos de Negocios — en alianza con Mujer Inmobiliaria & Asociadas',
  enableClasificados: true,
  enableBuscador: true,
  enableTraspaso: true,
  buscadorServicePriceMxn: 350,
  extraListingPriceMxn: 50,
  packages: [
    {
      id: 'pkg-basico',
      name: 'Paquete Básico',
      priceMxn: 99,
      description: 'Anuncio con contacto directo.',
      active: true,
    },
    {
      id: 'pkg-intermedio',
      name: 'Paquete Intermedio',
      priceMxn: 199,
      description: 'Anuncio destacado en la plataforma.',
      active: true,
    },
    {
      id: 'pkg-completo',
      name: 'Paquete Completo',
      priceMxn: 399,
      description: 'Visita y asesoría, fotos y video, anuncio verificado con documentos.',
      active: true,
    },
  ],
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  brandName: 'Traspasa México',
  logoUrl: 'https://daloocomercializadora.com.mx/tradialogo.png',
  primaryColor: '#0F1014',
  accentColor: '#F6710C',
  contactPhone: '+52 (55) 4182-9033',
  whatsappNumber: '525541829033',
  contactEmail: 'contacto@traspasa.com.mx',
  officeAddress: 'Paseo de la Reforma 483, Cuauhtémoc, CDMX',
  officeHours: 'Lunes a Viernes 9:00 - 19:00 hrs · Sábados 10:00 - 14:00 hrs',
  footerBio:
    'La plataforma de referencia en México para la compra, venta y cesión transparente de negocios en marcha, franquicias y locales equipados. Conectamos propietarios con inversionistas serios.',
  footerDisclaimer:
    'Traspasa.com es una plataforma publicitaria y tecnológica. Las auditorías contables finales y negociaciones de contratos de arrendamiento son responsabilidad de las partes contratantes.',
  heroBadge: 'Traspaso Comercial Seguro en México',
  heroSubBadge: 'Auditado legal y financieramente',
  heroTitleLine1: 'Encuentra y Traspasa',
  heroTitleHighlight: 'Negocios en Marcha',
  heroTitleLine2: 'con Flujo Comprobado',
  heroSubtitle:
    'La plataforma líder en México para comprar o ceder restaurantes, cafeterías, farmacias, talleres y franquicias operando con contratos, licencias e inventario incluido.',
  heroImageUrl: '/src/assets/images/hero_traspasos_mexico_1794418591574.jpg',
  heroUseSlider: true,
  heroSlides: [
    {
      id: 'slide-1',
      imageUrl: '/src/assets/images/hero_traspasos_mexico_1794418591574.jpg',
      badge: 'Traspaso Comercial Seguro en México',
      title: 'Encuentra y Traspasa Negocios en Marcha',
      subtitle:
        'Restaurantes, cafeterías, farmacias, talleres y franquicias operando con contratos, licencias e inventario incluido.',
      buttonText: 'Explorar Catálogo',
      buttonAction: 'catalog',
      active: true,
    },
    {
      id: 'slide-2',
      imageUrl: '/src/assets/images/biz_restaurante_terraza_1794418594635.jpg',
      badge: 'Confidencialidad Garantizada',
      title: 'Publica tu Negocio con Máxima Discreción',
      subtitle:
        'Conectamos propietarios con inversionistas calificados mediante firma de NDA y asesoría legal.',
      buttonText: 'Publicar mi Traspaso',
      buttonAction: 'publish',
      active: true,
    },
  ],
  heroTrustPoints: [
    'Verificación de Licencias y Permisos',
    'Contratos de Cesión Notariados',
    'Ventas y Utilidades Demostrables',
    'Confidencialidad para Propietarios',
  ],
  sectionVisibility: {
    showHero: true,
    showQuickCategories: true,
    showFeaturedListings: true,
    showRecentListings: true,
    showDualCta: true,
    showBuyerCard: true,
    showSellerCard: true,
    showHowItWorks: true,
    showHowItWorksBanner: true,
    showMetrics: true,
    showTestimonials: true,
    showContactSection: true,
  },
  contactPhones: [
    { id: 'ph-1', label: 'Atención CDMX y Nacional', number: '+52 (55) 4182-9033', active: true },
  ],
  contactEmails: [
    { id: 'em-1', label: 'Atención General', email: 'contacto@traspasa.com.mx', active: true },
  ],
  contactLinks: [
    { id: 'lk-1', label: 'Portal Comercial', url: 'https://traspasa.com.mx', active: true },
  ],
  socialLinks: [
    { id: 'soc-fb', platform: 'facebook', label: 'Facebook', url: 'https://facebook.com', active: true },
    { id: 'soc-ig', platform: 'instagram', label: 'Instagram', url: 'https://instagram.com', active: true },
    { id: 'soc-li', platform: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com', active: true },
  ],
  whatsappWidget: {
    enabled: true,
    phone: '525541829033',
    message: 'Hola, me gustaría recibir asesoría sobre un traspaso de negocio.',
    label: '¿Necesitas ayuda? Escríbenos',
  },
  formsConfig: DEFAULT_FORMS_CONFIG,
  howItWorksBadge: 'Garantía de Transparencia Jurídica',
  howItWorksTitle: 'Cómo Funciona el Traspaso Seguro',
  howItWorksSubtitle:
    'Eliminamos el riesgo de fraude, vicios ocultos o cancelaciones sorpresivas de arrendamiento. Guiamos cada paso con rigor jurídico y comercial.',
  howItWorksSteps: [
    {
      num: '01',
      title: 'Auditoría & Valuación',
      desc: 'Analizamos las ventas reales demostrables, estados de cuenta, vigencia de permisos ante alcaldía/municipio y condiciones del contrato de arrendamiento.',
      active: true,
    },
    {
      num: '02',
      title: 'Acuerdo Confidencial & Due Diligence',
      desc: 'Firma de NDA previo a inspección para proteger la identidad del negocio. El comprador revisa a detalle el inventario físico, facturas de maquinaria y cartera.',
      active: true,
    },
    {
      num: '03',
      title: 'Visto Bueno de Arrendamiento',
      desc: 'Gestión formal ante el propietario del inmueble para la sustitución de arrendatario o firma de nuevo contrato a largo plazo con condiciones claras.',
      active: true,
    },
    {
      num: '04',
      title: 'Contrato de Cesión & Entrega Notariada',
      desc: 'Firma de contrato mercantil de cesión de derechos con inventario notariado. Entrega de llaves y acompañamiento técnico para una transición sin pausa de ventas.',
      active: true,
    },
  ],
  howItWorksBannerTitle: '¿Necesitas Contrato Tipo de Traspaso o Asesoría Notarial?',
  howItWorksBannerDesc:
    'Ponemos a tu disposición machotes certificados de cesión de derechos mercantiles y revisión de pólizas de arrendamiento.',
  dualCta: {
    buyerBadge: 'Para Inversionistas & Emprendedores',
    buyerTitle: 'Busco un Negocio en Marcha con Flujo de Clientes',
    buyerDesc:
      'Empieza a facturar desde el día 1. Adquiere puntos comerciales consolidados con licencias vigentes, personal capacitado y proveedores ya negociados.',
    buyerBullets: [
      'Filtros por margen de utilidad y ventas mensuales auditables',
      'Negocios en CDMX, Guadalajara, Monterrey, Querétaro y más',
      'Contacto directo con propietarios y brokers certificados',
    ],
    buyerButton: 'Explorar Catálogo Completo',
    sellerBadge: 'Para Propietarios & Dueños de Negocio',
    sellerTitle: 'Quiero Traspasar mi Negocio al Mejor Valor de Mercado',
    sellerDesc:
      'Recupera tu inversión en instalaciones, mobiliario y clientela. Publica de forma 100% confidencial protegiendo a tus empleados y proveedores.',
    sellerBullets: [
      'Modo de máxima confidencialidad con firma de NDA',
      'Más de 35,000 compradores e inversionistas activos cada mes',
      'Publicación básica sin costo inicial y paquetes de visibilidad',
    ],
    sellerButton: 'Publicar mi Traspaso Ahora',
  },
  platformMetrics: [
    { value: '+1,480', label: 'Negocios y Puntos Listados', desc: 'En las 32 entidades federativas', active: true },
    { value: '890+', label: 'Traspasos Concluidos con Éxito', desc: 'Con contratos mercantiles seguros', active: true },
    { value: '38 días', label: 'Tiempo Promedio de Cierre', desc: 'Desde publicación hasta traspaso', active: true },
    { value: '$1.4M', label: 'Ticket Promedio de Inversión', desc: 'En pesos mexicanos (MXN)', active: true },
  ],
  privacyPolicy: `En cumplimiento con la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP) y su Reglamento, Traspasa México S.A.P.I. de C.V., con domicilio en Ciudad de México, es el responsable del tratamiento y salvaguarda de sus datos personales.

1. Finalidades del Tratamiento de Datos
Los datos recabados (nombre, teléfono de WhatsApp, correo electrónico, comprobantes de titularidad o identificación) son tratados con las finalidades de: (a) Enlazar a compradores y vendedores de traspasos comerciales; (b) Validar la autenticidad documental de los anuncios con insignia de Verificado; (c) Generar los enlaces y mensajes cifrados de contacto; (d) Emisión de Comprobantes Fiscales Digitales por Internet (CFDI).

2. Protección de Confidencialidad Comercial
Protegemos la confidencialidad de los negocios inscritos en Modo Confidencial, reteniendo la divulgación de ubicaciones exactas hasta la confirmación de interés legítimo.

3. Derechos ARCO
Usted tiene derecho de Acceder, Rectificar, Cancelar u Oponerse al tratamiento de sus datos personales enviando una solicitud a privacidad@traspasa.com.mx.`,
  termsOfService: `El acceso y uso de la plataforma constituye la aceptación de estos términos y condiciones.

1. Naturaleza de la Plataforma
Actuamos como un portal digital publicitario y de enlace entre partes interesadas en la cesión mercantil de puntos de venta y negocios en marcha. La información financiera mostrada es proporcionada bajo protesta de decir verdad por cada vendedor o broker acreditado.

2. Deber de Auditoría (Due Diligence)
Exhortamos a todo comprador a realizar una auditoría contable y jurídica independiente antes de realizar cualquier entrega de anticipos económicos, así como validar la vigencia formal del contrato de arrendamiento.

3. Deslinde Financiero
No asumimos responsabilidad directa por el éxito operacional futuro del establecimiento adquirido ni por divergencias contables no reflejadas durante el proceso de Due Diligence privado.`,
};

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: 'restaurantes', label: 'Restaurantes y Bares', icon: 'UtensilsCrossed', sortOrder: 1, active: true },
  { id: 'cafeterias', label: 'Cafeterías y Panaderías', icon: 'Coffee', sortOrder: 2, active: true },
  { id: 'talleres', label: 'Servicios Automotrices', icon: 'Wrench', sortOrder: 3, active: true },
  { id: 'farmacias', label: 'Farmacias y Salud', icon: 'Pill', sortOrder: 4, active: true },
  { id: 'abarrotes', label: 'Tiendas de Abarrotes', icon: 'ShoppingBag', sortOrder: 5, active: true },
  { id: 'franquicias', label: 'Franquicias Comerciales', icon: 'Building2', sortOrder: 6, active: true },
  { id: 'belleza_spa', label: 'Salud, Spas y Barberías', icon: 'Sparkles', sortOrder: 7, active: true },
  { id: 'retail', label: 'Retail y Moda', icon: 'Store', sortOrder: 8, active: true },
  { id: 'servicios', label: 'Servicios Profesionales', icon: 'Briefcase', sortOrder: 9, active: true },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    name: 'Lic. Eduardo Santillán',
    role: 'Expropietario de Restaurante Italiano en Roma Norte',
    city: 'Ciudad de México',
    quote:
      'Necesitaba traspasar mi restaurante en menos de 2 meses por viaje al extranjero. El modo confidencial evitó alarmar a mi chef y meseros. Conseguí un comprador formal en 28 días y la sustitución de arrendatario fue transparente.',
    outcome: 'Traspasado en $2,400,000 MXN en 28 días',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'test-2',
    name: 'Ing. Mariana Valenzuela',
    role: 'Inversionista & Nueva Propietaria de Farmacia',
    city: 'Guadalajara, Jalisco',
    quote:
      'Adquirí una farmacia en Colonia Americana a través de la plataforma. La auditoría previa de licencias COFEPRIS y el inventario cotejado me dieron la certeza que ningún portal inmobiliario genérico ofrece.',
    outcome: 'Operando desde el primer día con 28% de margen',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'test-3',
    name: 'Mtro. Roberto Cantú',
    role: 'Business Broker & Consultor de Franquicias',
    city: 'San Pedro Garza García, N.L.',
    quote:
      'Como broker comercial, el panel me permite centralizar la cartera de 12 clientes simultáneamente. Los prospectos que llegan son inversionistas con capital líquido real.',
    outcome: '6 cierres exitosos en el último semestre',
    active: true,
    sortOrder: 3,
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: '¿Qué es exactamente el traspaso de un negocio?',
    answer:
      'El traspaso comercial consiste en la cesión de la posesión del local comercial, las instalaciones, mobiliario, maquinaria, licencias y permisos de funcionamiento, cartera de clientes y contratos con proveedores a cambio de un precio convenido.',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'faq-2',
    question: '¿Cómo se garantiza que el dueño del inmueble acepte el traspaso del contrato de arrendamiento?',
    answer:
      'Es fundamental gestionar el Visto Bueno del Arrendador antes de cualquier pago definitivo. Se elabora un Convenio de Sustitución de Arrendatario o un nuevo Contrato de Arrendamiento por escrito.',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'faq-3',
    question: '¿Cómo funciona el traspaso de permisos de alcoholes en México?',
    answer:
      'Las licencias de bebidas alcohólicas pueden traspasarse dependiendo de cada municipio o alcaldía mediante cambio de titular ante Padrón y Licencias, o cediendo las acciones de la sociedad mercantil.',
    sortOrder: 3,
    active: true,
  },
  {
    id: 'faq-4',
    question: '¿Por qué se utiliza el modo de confidencialidad?',
    answer:
      'La confidencialidad protege al vendedor para evitar que empleados, proveedores o caseros se alarmen. Solo compradores calificados que firman NDA reciben la ubicación exacta.',
    sortOrder: 4,
    active: true,
  },
];

export const DEFAULT_GUIDES: GuideItem[] = [
  {
    id: 'guide-1',
    title: 'Guía Definitiva: Cómo Valuar un Negocio en Marcha en México',
    category: 'Finanzas & M&A',
    readTime: '6 min lectura',
    summary:
      'Aprende a calcular el múltiplo de EBITDA adecuado para restaurantes, farmacias, talleres y retail. Cómo auditar los tickets de punto de venta y cuentas de banco.',
    content:
      'Para valuar correctamente un negocio en marcha en México, analiza los últimos 12 meses de flujo de efectivo neto (EBITDA), multiplícalo por el factor del giro (entre 12 y 24 meses) y suma el valor real de maquinaria e inventario a costo.',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'guide-2',
    title: 'Checklist Legal para Traspasos Comerciales ante Notario y SAT',
    category: 'Aspectos Jurídicos',
    readTime: '8 min lectura',
    summary:
      'Los 7 documentos indispensables: Opinión de cumplimiento 32-D, certificado de no adeudo de agua y predial, fianza de arrendamiento y acta de inventario.',
    content:
      'Antes de firmar, revisa: 1) Contrato de arrendamiento vigente y anuencia escrita del propietario, 2) Licencias municipales y sanitarias al corriente, 3) Inventario físico con números de serie, 4) Opinión de cumplimiento 32-D positiva.',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'guide-3',
    title: 'Modelo de Contrato Tipo de Promesa y Cesión de Derechos Comerciales',
    category: 'Contratos & Formatos',
    readTime: '5 min lectura',
    summary:
      'Estructura recomendada de cláusulas de no competencia territorial, vicios ocultos, período de acompañamiento y cesión de marcas ante el IMPI.',
    content:
      'Todo contrato de traspaso debe especificar: precio y calendario de pagos, inventario anexo, cláusula de no competencia territorial (2 km / 24 meses), saneamiento por vicios ocultos y días de capacitación operativa incluidos.',
    active: true,
    sortOrder: 3,
  },
];

export const DEFAULT_PLANS: PublishPlan[] = [
  {
    id: 'basico',
    name: 'Plan Básico',
    priceMxn: 0,
    priceLabel: 'Gratis',
    badge: '',
    features: ['Duración: 30 días', 'Hasta 3 fotografías', 'Contacto por formulario'],
    isHighlighted: false,
    sortOrder: 1,
    active: true,
  },
  {
    id: 'destacado',
    name: 'Destacado Pro',
    priceMxn: 899,
    priceLabel: '$899 MXN',
    badge: 'Más Popular',
    features: [
      'Primeros lugares en su categoría',
      'Enlace directo a WhatsApp',
      'Insignia Verificada incluida',
      'Hasta 15 fotos en alta calidad',
    ],
    isHighlighted: true,
    sortOrder: 2,
    active: true,
  },
  {
    id: 'premium',
    name: 'Oportunidad Urgente',
    priceMxn: 1899,
    priceLabel: '$1,899 MXN',
    badge: 'Máxima Exposición',
    features: [
      'Portada en Página de Inicio',
      'Etiqueta de Oportunidad Urgente',
      'Renovación semanal automática',
      'Asesoría para contrato tipo de cesión',
    ],
    isHighlighted: false,
    sortOrder: 3,
    active: true,
  },
];

export const DEFAULT_VALUATION_MULTIPLIERS: ValuationMultiplier[] = [
  { categoryId: 'restaurantes', label: 'Restaurantes y Bares (18 - 24 meses de utilidad)', baseMultiplierMonths: 18, liquorLicenseBonus: 180000 },
  { categoryId: 'cafeterias', label: 'Cafeterías y Panaderías (15 - 20 meses de utilidad)', baseMultiplierMonths: 16, liquorLicenseBonus: 120000 },
  { categoryId: 'talleres', label: 'Servicios Automotrices (14 - 18 meses)', baseMultiplierMonths: 15, liquorLicenseBonus: 0 },
  { categoryId: 'farmacias', label: 'Farmacias y Salud (18 - 24 meses)', baseMultiplierMonths: 20, liquorLicenseBonus: 0 },
  { categoryId: 'abarrotes', label: 'Abarrotes y Minisupers (10 - 15 meses)', baseMultiplierMonths: 12, liquorLicenseBonus: 95000 },
  { categoryId: 'franquicias', label: 'Franquicias Acreditadas (20 - 28 meses)', baseMultiplierMonths: 22, liquorLicenseBonus: 180000 },
  { categoryId: 'belleza_spa', label: 'Spas y Belleza (14 - 19 meses)', baseMultiplierMonths: 16, liquorLicenseBonus: 0 },
  { categoryId: 'retail', label: 'Retail y Moda (12 - 16 meses)', baseMultiplierMonths: 14, liquorLicenseBonus: 0 },
];
