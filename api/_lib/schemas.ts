import { z } from 'zod'

/** Límite duro del texto de la oferta que se envía al modelo. */
export const MAX_OFERTA = 20_000

export const PerfilSchema = z.object({
  nivel: z.enum(['junior', 'medio', 'senior']),
  aniosExperiencia: z.number().min(0).max(50),
  stackConocido: z.array(z.string().min(1).max(40)).max(40),
  horasSemana: z.number().min(1).max(40),
  objetivo: z.enum(['conseguir-puesto', 'cambiar-area', 'preparar-entrevista']),
  terminosEnIngles: z.boolean(),
})
export type Perfil = z.infer<typeof PerfilSchema>

export const DEFAULT_PERFIL: Perfil = {
  nivel: 'junior',
  aniosExperiencia: 1,
  stackConocido: [],
  horasSemana: 8,
  objetivo: 'conseguir-puesto',
  terminosEnIngles: true,
}

export const HerramientaSchema = z.object({
  id: z.string().min(1).max(80),
  nombre: z.string().min(1).max(120),
  categoria: z.enum(['lenguaje', 'framework', 'base-de-datos', 'devops', 'testing', 'otro']),
  prioridad: z.enum(['imprescindible', 'deseable']),
  porQue: z.string().min(1).max(700),
  dificultad: z.number().int().min(1).max(5),
  duracionEstimadaMin: z.number().int().min(30).max(9000),
  modulosSugeridos: z.number().int().min(4).max(8),
})
export type Herramienta = z.infer<typeof HerramientaSchema>

export const AnalisisSchema = z.object({
  puesto: z.string().min(1).max(200),
  empresa: z.string().max(200).optional(),
  seniority: z.string().min(1).max(120),
  resumenOferta: z.string().min(1).max(900),
  herramientas: z.array(HerramientaSchema).min(1).max(12),
  temasTransversales: z.array(z.string().min(1).max(120)).max(12),
  requisitosBlandos: z.array(z.string().min(1).max(160)).max(12),
  preguntasEntrevistaProbables: z.array(z.string().min(1).max(300)).max(15),
  gapsTipicos: z.array(z.string().min(1).max(220)).max(12),
})
export type Analisis = z.infer<typeof AnalisisSchema>

export const ModuloSchema = z.object({
  id: z.string().min(1).max(120),
  toolId: z.string().min(1).max(80),
  toolNombre: z.string().min(1).max(120),
  titulo: z.string().min(1).max(160),
  objetivo: z.string().min(1).max(600),
  duracionMin: z.number().int().min(10).max(240),
  tieneReto: z.boolean(),
  prerequisitos: z.array(z.string().max(160)).max(6),
  orden: z.number().int().min(1).max(12),
})
export type Modulo = z.infer<typeof ModuloSchema>

export const ModuloContentSchema = z.object({
  teoria: z.string().min(120),
  conceptosClave: z
    .array(z.object({ titulo: z.string().min(1).max(120), explicacion: z.string().min(1).max(700) }))
    .min(2)
    .max(6),
  erroresTipicos: z.array(z.string().min(1).max(400)).min(2).max(6),
  porQueImporta: z.string().min(1).max(900),
  quiz: z
    .array(
      z.object({
        pregunta: z.string().min(1).max(320),
        opciones: z.array(z.string().min(1).max(240)).min(3).max(4),
        correcta: z.number().int().min(0).max(3),
        explicacion: z.string().min(1).max(600),
      }),
    )
    .min(3)
    .max(5),
  reto: z
    .object({
      enunciado: z.string().min(1),
      codigoInicial: z.string(),
      tests: z.array(z.object({ descripcion: z.string().min(1).max(300), assert: z.string().min(1) })).min(2),
      pistas: z.array(z.string().min(1).max(500)).min(1).max(4),
      solucion: z.string().min(1),
    })
    .nullable(),
  preguntasSocraticas: z.array(z.string().min(1).max(400)).min(2).max(5),
})
export type ModuloContent = z.infer<typeof ModuloContentSchema>

export const DiagnosticoSchema = z.object({
  preguntas: z
    .array(
      z.object({
        id: z.string().min(1).max(80),
        tema: z.string().min(1).max(160),
        herramienta: z.string().max(120),
        pregunta: z.string().min(1).max(500),
        pista: z.string().min(1).max(400),
      }),
    )
    .min(5)
    .max(8),
})
export type Diagnostico = z.infer<typeof DiagnosticoSchema>

export const RespuestaEvaluadaSchema = z.object({
  puntaje: z.number().min(0).max(100),
  veredicto: z.enum(['correcto', 'parcial', 'incorrecto']),
  refuerzo: z.string().min(1).max(500),
  falta: z.string().min(1).max(800),
  pista: z.string().min(1).max(500),
  seguimiento: z.string().min(1).max(400),
})
export type RespuestaEvaluada = z.infer<typeof RespuestaEvaluadaSchema>

export const EvaluacionCodigoSchema = z.object({
  puntaje: z.number().min(0).max(100),
  bien: z.array(z.string().min(1).max(400)).min(1).max(5),
  falta: z.array(z.string().min(1).max(400)).max(5),
  preguntaGuia: z.string().min(1).max(400),
  pista: z.string().min(1).max(500),
})
export type EvaluacionCodigo = z.infer<typeof EvaluacionCodigoSchema>

export const MentorChatSchema = z.object({
  respuesta: z.string().min(1).max(2000),
})

export const PlanSemanalSchema = z.object({
  resumen: z.string().min(1).max(900),
  semanas: z
    .array(
      z.object({
        numero: z.number().int().min(1).max(4),
        foco: z.string().min(1).max(240),
        sesiones: z
          .array(
            z.object({
              id: z.string().min(1).max(80),
              dia: z.string().min(1).max(60),
              titulo: z.string().min(1).max(180),
              objetivo: z.string().min(1).max(500),
              minutos: z.number().int().min(10).max(180),
              tipo: z.enum(['teoria', 'practica', 'entrevista', 'repaso', 'cv']),
            }),
          )
          .min(1)
          .max(7),
      }),
    )
    .min(1)
    .max(4),
})
export type PlanSemanalIA = z.infer<typeof PlanSemanalSchema>

export const OptimizacionCVSchema = z.object({
  resumen: z.string().min(1).max(1200),
  gaps: z
    .array(
      z.object({
        requisito: z.string().min(1).max(300),
        evidencia: z.string().min(1).max(500),
        estado: z.enum(['cubierto', 'parcial', 'pendiente']),
      }),
    )
    .min(1)
    .max(20),
  palabrasClaveAusentes: z.array(z.string().min(1).max(80)).max(20),
  palabrasClavePresentes: z.array(z.string().min(1).max(80)).max(20),
  bullets: z
    .array(
      z.object({
        original: z.string().min(1).max(600),
        reescrito: z.string().min(1).max(700),
        requisito: z.string().min(1).max(260),
      }),
    )
    .max(10),
  preguntasParaTi: z.array(z.string().min(1).max(300)).max(8),
})
export type OptimizacionCV = z.infer<typeof OptimizacionCVSchema>

export const CartaSchema = z.object({ carta: z.string().min(1) })

export const InformeEntrevistaSchema = z.object({
  puntaje: z.number().min(0).max(100),
  fortalezas: z.array(z.string().min(1).max(400)).min(1).max(6),
  riesgos: z.array(z.string().min(1).max(400)).max(6),
  planMejora: z.array(z.string().min(1).max(400)).min(1).max(6),
})
export type InformeEntrevista = z.infer<typeof InformeEntrevistaSchema>

export const EntrevistadorInversoSchema = z.object({
  preguntas: z.array(z.object({ pregunta: z.string().min(1).max(400), porQue: z.string().min(1).max(400) })).min(3).max(8),
})

const ofertaText = z.string().min(40).max(MAX_OFERTA)

export const TASK_PAYLOADS = {
  analizar: z.object({ oferta: ofertaText, perfil: PerfilSchema.optional() }),
  syllabus: z.object({
    oferta: ofertaText,
    herramienta: HerramientaSchema,
    perfil: PerfilSchema,
    totalModulos: z.number().int().min(4).max(8),
  }),
  modulo: z.object({
    oferta: ofertaText,
    herramienta: HerramientaSchema,
    modulo: ModuloSchema,
    perfil: PerfilSchema,
  }),
  diagnostico: z.object({
    oferta: ofertaText,
    herramientas: z.array(z.string().max(120)).min(1).max(12),
    perfil: PerfilSchema,
  }),
  evaluarRespuesta: z.object({
    pregunta: z.string().min(3).max(900),
    respuesta: z.string().min(1).max(6000),
    contexto: z.string().max(3000).optional(),
    modo: z.enum(['diagnostico', 'entrevista']).optional(),
  }),
  evaluarCodigo: z.object({
    enunciado: z.string().min(3).max(4000),
    codigo: z.string().min(1).max(12_000),
    tests: z.array(z.object({ descripcion: z.string().max(300), aprobado: z.boolean() })).max(20),
    fallos: z.array(z.string().max(600)).max(10),
  }),
  mentorChat: z.object({
    mensaje: z.string().min(1).max(2000),
    contextoModulo: z.string().max(4000),
    historial: z
      .array(z.object({ rol: z.enum(['user', 'mentor']), contenido: z.string().max(2500) }))
      .max(16),
  }),
  planSemanal: z.object({
    oferta: ofertaText,
    perfil: PerfilSchema,
    syllabus: z.array(z.object({ titulo: z.string().max(200), herramienta: z.string().max(120) })).max(40),
  }),
  optimizarCV: z.object({
    oferta: ofertaText,
    cv: z.string().min(30).max(15_000),
    herramientas: z.array(z.string().max(120)).max(12),
  }),
  carta: z.object({
    oferta: ofertaText,
    perfil: PerfilSchema,
    resumen: z.string().max(1200),
    herramientas: z.array(z.string().max(120)).max(12),
  }),
  informeEntrevista: z.object({
    oferta: ofertaText,
    puesto: z.string().max(200),
    intercambios: z
      .array(
        z.object({
          pregunta: z.string().max(900),
          respuesta: z.string().max(4000),
          puntaje: z.number().min(0).max(100),
        }),
      )
      .min(1)
      .max(30),
  }),
  entrevistadorInverso: z.object({ oferta: ofertaText, puesto: z.string().max(200) }),
} as const

export type TaskName = keyof typeof TASK_PAYLOADS

export const TASK_OUTPUTS = {
  analizar: AnalisisSchema,
  syllabus: z.object({ modulos: z.array(ModuloSchema.omit({ toolId: true, toolNombre: true, orden: true })).min(4).max(8) }),
  modulo: ModuloContentSchema,
  diagnostico: DiagnosticoSchema,
  evaluarRespuesta: RespuestaEvaluadaSchema,
  evaluarCodigo: EvaluacionCodigoSchema,
  mentorChat: MentorChatSchema,
  planSemanal: PlanSemanalSchema,
  optimizarCV: OptimizacionCVSchema,
  carta: CartaSchema,
  informeEntrevista: InformeEntrevistaSchema,
  entrevistadorInverso: EntrevistadorInversoSchema,
} as const

export type TaskOutput<T extends TaskName> = z.infer<(typeof TASK_OUTPUTS)[T]>

export const TASK_NAMES = Object.keys(TASK_PAYLOADS) as TaskName[]

export const GenerateBodySchema = z.object({
  task: z.enum(TASK_NAMES as [TaskName, ...TaskName[]]),
  payload: z.unknown(),
})

export const GenerateResponseSchema = z.object({
  data: z.unknown(),
  meta: z.object({
    model: z.string(),
    task: z.string(),
    cached: z.boolean().optional(),
    ms: z.number().optional(),
    usage: z
      .object({ promptTokens: z.number().optional(), outputTokens: z.number().optional() })
      .optional(),
  }),
})

export const ExtractRequestSchema = z.object({
  kind: z.enum(['pdf', 'image']),
  mimeType: z.string().min(3).max(120),
  dataBase64: z.string().min(10).max(8_000_000),
})

export const ExtractResponseSchema = z.object({ texto: z.string(), source: z.enum(['pdf', 'vision']) })

/** Esquema del progreso exportado/importado. */
export const ExportSchema = z.object({
  kind: z.literal('mentor-postulaciones-export'),
  exportedAt: z.string(),
  version: z.number().int(),
  data: z.unknown(),
})

export type ApiError = { error: { code: string; message: string } }
