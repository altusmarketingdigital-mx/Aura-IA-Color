export interface OfficialServiceItem {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  pricePrefix?: string;
  lengths?: string[];
  isFeatured?: boolean;
  isFallback?: boolean;
}

export interface OfficialServiceCategory {
  id: string;
  name: string;
  description?: string;
  services: OfficialServiceItem[];
}

export const OFFICIAL_SERVICE_CATEGORIES: OfficialServiceCategory[] = [
  {
    id: 'cat-color',
    name: 'Color',
    description: 'Técnicas de coloración, iluminación y aclaración con formulación científica personalizada.',
    services: [
      {
        id: 'balayage',
        name: 'Balayage',
        description:
          'Técnica de aclaración degradada y natural que aporta luz, dimensión y movimiento al cabello.',
        durationMinutes: 240,
        price: 2000,
        pricePrefix: 'Desde',
        lengths: [
          'Mediano (a la altura del hombro)',
          'Largo (debajo del hombro y media espalda)',
          'Extra Largo (debajo de media espalda)',
        ],
        isFeatured: true,
        isFallback: true,
      },
      {
        id: 'babylights',
        name: 'Babylights',
        description:
          'Mechas ultra finas y delicadas que imitan los reflejos naturales del sol, aportando luz y suavidad.',
        durationMinutes: 210,
        price: 2300,
        pricePrefix: 'Desde',
        lengths: [
          'Mediano (a la altura del hombro)',
          'Largo (debajo del hombro y media espalda)',
          'Extra Largo (debajo de media espalda)',
        ],
        isFeatured: true,
        isFallback: true,
      },
      {
        id: 'highlights',
        name: 'Highlights',
        description:
          'Mechas luminosas definidas para aportar contraste, brillo y dimensión en todo el cabello.',
        durationMinutes: 210,
        price: 2100,
        pricePrefix: 'Desde',
        lengths: [
          'Mediano (a la altura del hombro)',
          'Largo (debajo del hombro y media espalda)',
          'Extra Largo (debajo de media espalda)',
        ],
        isFeatured: true,
        isFallback: true,
      },
      {
        id: 'money-piece',
        name: 'Money Piece',
        description:
          'Aclaración estratégica en el contorno del rostro que enmarca, ilumina y realza tus facciones.',
        durationMinutes: 120,
        price: 1200,
        pricePrefix: 'Desde',
        lengths: [
          'Mediano (a la altura del hombro)',
          'Largo (debajo del hombro y media espalda)',
          'Extra Largo (debajo de media espalda)',
        ],
        isFeatured: true,
        isFallback: true,
      },
      {
        id: 'matiz',
        name: 'Matiz',
        description:
          'Baño de color para neutralizar reflejos no deseados, reavivar el tono y aportar brillo espejo.',
        durationMinutes: 60,
        price: 500,
        pricePrefix: 'Desde',
        isFeatured: false,
        isFallback: true,
      },
      {
        id: 'retoque-de-cana',
        name: 'Retoque de Cana',
        description:
          'Cobertura de crecimiento desde 2 dedos ($800); cada dedo adicional tiene un costo de $200.',
        durationMinutes: 90,
        price: 800,
        pricePrefix: 'Desde',
        isFeatured: false,
        isFallback: true,
      },
      {
        id: 'decoloracion',
        name: 'Decoloración',
        description:
          'Aclaración controlada con protección de fibra capilar. El costo final depende de la zona, densidad y técnica.',
        durationMinutes: 240,
        price: 700,
        pricePrefix: 'Desde',
        lengths: [
          'Corto (hasta la nuca)',
          'Mediano (a la altura del hombro)',
          'Largo (debajo del hombro y media espalda)',
          'Extra Largo (debajo de media espalda)',
        ],
        isFeatured: true,
        isFallback: true,
      },
    ],
  },
  {
    id: 'cat-tratamiento',
    name: 'Tratamiento',
    description: 'Tratamientos capilares avanzados para reparación, control de frizz e hidratación profunda.',
    services: [
      {
        id: 'alaciado',
        name: 'Alaciado',
        description:
          'Tratamiento disciplinante para cabello liso, suave, manejable y con brillo duradero.',
        durationMinutes: 150,
        price: 1400,
        isFeatured: true,
        isFallback: true,
      },
      {
        id: 'antifrizz',
        name: 'Antifrizz',
        description:
          'Control profundo de encrespamiento que sella la cutícula y protege contra la humedad.',
        durationMinutes: 120,
        price: 1400,
        isFeatured: false,
        isFallback: true,
      },
      {
        id: 'sos-reparacion',
        name: 'SOS (Reparación e hidratación)',
        description:
          'Terapia intensiva de rescate para restaurar fuerza, elasticidad e hidratación en cabello procesado.',
        durationMinutes: 90,
        price: 1500,
        isFeatured: true,
        isFallback: true,
      },
      {
        id: 'booster-hidratacion',
        name: 'Booster (Hidratación profunda)',
        description:
          'Choque nutritivo concentrado para devolver suavidad, vitalidad y brillo inmediato.',
        durationMinutes: 60,
        price: 800,
        isFeatured: false,
        isFallback: true,
      },
      {
        id: 'ampolleta-gloss',
        name: 'Ampolleta Gloss',
        description:
          'Ampolleta selladora de cutícula que potencia el reflejo y la luminosidad del color.',
        durationMinutes: 30,
        price: 450,
        isFeatured: false,
        isFallback: true,
      },
      {
        id: 'ampolleta-hydra',
        name: 'Ampolleta Hydra',
        description:
          'Ampolleta de hidratación ligera ideal para revitalizar puntas y suavizar la fibra capilar.',
        durationMinutes: 30,
        price: 450,
        isFeatured: false,
        isFallback: true,
      },
    ],
  },
  {
    id: 'cat-peinados',
    name: 'Peinados',
    description: 'Estilizado profesional para tu día a día o eventos especiales.',
    services: [
      {
        id: 'peinado-brush',
        name: 'Brush',
        description:
          'Secado y moldeado con cepillo para un acabado con volumen, movimiento y brillo natural.',
        durationMinutes: 45,
        price: 300,
        isFeatured: false,
        isFallback: true,
      },
      {
        id: 'peinado-social',
        name: 'Social',
        description:
          'Peinado de alta duración diseñado para eventos, graduaciones o sesiones especiales.',
        durationMinutes: 75,
        price: 700,
        isFeatured: false,
        isFallback: true,
      },
    ],
  },
  {
    id: 'cat-corte',
    name: 'Corte de Cabello',
    description: 'Diseño de corte personalizado para mujer y hombre adaptado a tus facciones y estilo.',
    services: [
      {
        id: 'corte-mujer',
        name: 'Corte Mujer',
        description: 'Corte personalizado diseñado según tu tipo de rostro, textura capilar y estilo.',
        durationMinutes: 60,
        price: 450,
        isFeatured: false,
        isFallback: true,
      },
      {
        id: 'corte-hombre',
        name: 'Corte Hombre',
        description: 'Corte masculino de precisión adaptado a la forma de tu rostro y estilo personal.',
        durationMinutes: 45,
        price: 300,
        isFeatured: false,
        isFallback: true,
      },
    ],
  },
];
