import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  DEFAULT_PERFIL,
  type Analisis,
  type Modulo,
  type ModuloContent,
  type OptimizacionCV,
  type Perfil,
  type PlanSemanalIA,
  type RespuestaEvaluada,
  type InformeEntrevista,
} from '../../api/_lib/schemas'
import { otorgar, type Recompensa } from '../lib/xp'

export type QuizResultado = { correctas: number; total: number; completadoEn: string }
export type RetoResultado = { aprobado: boolean; pasados: number; total: number; intentos: number; completadoEn?: string }

export type ModuloProgreso = {
  leido: boolean
  quiz?: QuizResultado
  reto?: RetoResultado
  completadoEn?: string
}

export type RespuestaDiagnostico = {
  preguntaId: string
  pregunta: string
  tema: string
  herramienta: string
  respuesta: string
  evaluacion: RespuestaEvaluada
}

export type IntercambioEntrevista = {
  pregunta: string
  respuesta: string
  evaluacion: RespuestaEvaluada
  seguimientoDe?: number
}

export type SesionEntrevista = {
  id: string
  iniciadaEn: string
  finalizadaEn?: string
  intercambios: IntercambioEntrevista[]
  informe?: InformeEntrevista
}

export type Rachas = { actual: number; maxima: number; ultimoDia: string; perdida?: number }

export type Postulacion = {
  id: string
  creadaEn: string
  actualizadaEn: string
  ofertaTexto: string
  empresa?: string
  puesto?: string
  enlace?: string
  esEjemplo: boolean
  perfil: Perfil
  analisis: Analisis | null
  syllabus: Modulo[]
  diagnostico: { respuestas: RespuestaDiagnostico[]; puntajeBase: number; porHerramienta: Record<string, number> }
  modulos: Record<string, ModuloProgreso>
  contenidos: Record<string, ModuloContent>
  entrevista: { sesiones: SesionEntrevista[] }
  cv?: OptimizacionCV
  carta?: string
  roadmap?: PlanSemanalIA
  roadmapHechas: Record<string, boolean>
  xp: number
  insignias: string[]
  rachas: Rachas
  eventosXp: Record<string, number>
}

export type Ajustes = { confeti: boolean; modeloRapido: boolean; tono: 'mentor' | 'directo' }

type ProgresoData = {
  version: 3
  postulaciones: Record<string, Postulacion>
  postulacionActiva: string | null
  ajustes: Ajustes
}

export type ProgresoState = ProgresoData & {
  crearPostulacion: (input: {
    ofertaTexto: string
    empresa?: string
    puesto?: string
    enlace?: string
    esEjemplo?: boolean
  }) => string
  seleccionarPostulacion: (id: string) => void
  actualizarPostulacion: (id: string, patch: Partial<Omit<Postulacion, 'id'>>) => void
  setAnalisis: (id: string, analisis: Analisis) => void
  setPerfil: (id: string, perfil: Perfil) => void
  setSyllabus: (id: string, modulos: Modulo[]) => void
  guardarContenido: (id: string, moduloId: string, contenido: ModuloContent) => void
  registrarDiagnostico: (
    id: string,
    respuestas: RespuestaDiagnostico[],
    puntajeBase: number,
    porHerramienta: Record<string, number>,
  ) => Recompensa
  marcarTeoriaLeida: (id: string, moduloId: string) => Recompensa
  registrarQuiz: (id: string, moduloId: string, correctas: number, total: number) => Recompensa
  registrarReto: (id: string, moduloId: string, aprobado: boolean, pasados: number, total: number) => Recompensa
  completarModulo: (id: string, moduloId: string) => Recompensa
  guardarSesionEntrevista: (id: string, sesion: SesionEntrevista) => Recompensa
  actualizarSesionEntrevista: (id: string, sesionId: string, patch: Partial<SesionEntrevista>) => void
  guardarCV: (id: string, cv: OptimizacionCV) => Recompensa
  guardarCarta: (id: string, carta: string) => void
  guardarRoadmap: (id: string, roadmap: PlanSemanalIA) => void
  alternarSesionRoadmap: (id: string, sesionId: string) => Recompensa
  recuperarRacha: (id: string) => Recompensa
  setAjustes: (patch: Partial<Ajustes>) => void
  reemplazarEstado: (data: ProgresoData) => void
  borrarPostulacion: (id: string) => void
}

const ahora = () => new Date().toISOString()

function postulacionNueva(id: string, input: {
  ofertaTexto: string
  empresa?: string
  puesto?: string
  enlace?: string
  esEjemplo?: boolean
}): Postulacion {
  return {
    id,
    creadaEn: ahora(),
    actualizadaEn: ahora(),
    ofertaTexto: input.ofertaTexto,
    empresa: input.empresa,
    puesto: input.puesto,
    enlace: input.enlace,
    esEjemplo: Boolean(input.esEjemplo),
    perfil: { ...DEFAULT_PERFIL },
    analisis: null,
    syllabus: [],
    diagnostico: { respuestas: [], puntajeBase: 0, porHerramienta: {} },
    modulos: {},
    contenidos: {},
    entrevista: { sesiones: [] },
    roadmapHechas: {},
    xp: 0,
    insignias: [],
    rachas: { actual: 0, maxima: 0, ultimoDia: '' },
    eventosXp: {},
  }
}

const VACIO: ProgresoData = {
  version: 3,
  postulaciones: {},
  postulacionActiva: null,
  ajustes: { confeti: true, modeloRapido: true, tono: 'mentor' },
}

export const useProgreso = create<ProgresoState>()(
  persist(
    (set, get) => {
      const mutar = (id: string, fn: (p: Postulacion) => Postulacion) =>
        set((state) => {
          const actual = state.postulaciones[id]
          if (!actual) return state
          return {
            postulaciones: { ...state.postulaciones, [id]: { ...fn(actual), actualizadaEn: ahora() } },
          }
        })

      const recompensar = (id: string, evento: string, puntos: number, tocarRacha = true): Recompensa => {
        let resultado: Recompensa = { xpGanado: 0, insignias: [], nivelSubido: false }
        set((state) => {
          const actual = state.postulaciones[id]
          if (!actual) return state
          const { post, recompensa } = otorgar(actual, evento, puntos, undefined, tocarRacha)
          resultado = recompensa
          return {
            postulaciones: { ...state.postulaciones, [id]: { ...post, actualizadaEn: ahora() } },
          }
        })
        return resultado
      }

      return {
        ...VACIO,

        crearPostulacion: (input) => {
          const id = crypto.randomUUID()
          set((state) => ({
            postulaciones: { ...state.postulaciones, [id]: postulacionNueva(id, input) },
            postulacionActiva: id,
          }))
          return id
        },

        seleccionarPostulacion: (id) => set({ postulacionActiva: id }),

        actualizarPostulacion: (id, patch) => mutar(id, (p) => ({ ...p, ...patch })),

        setAnalisis: (id, analisis) =>
          mutar(id, (p) => ({
            ...p,
            analisis,
            empresa: p.empresa || analisis.empresa,
            puesto: p.puesto || analisis.puesto,
          })),

        setPerfil: (id, perfil) => mutar(id, (p) => ({ ...p, perfil })),

        setSyllabus: (id, modulos) => mutar(id, (p) => ({ ...p, syllabus: modulos })),

        guardarContenido: (id, moduloId, contenido) =>
          mutar(id, (p) => ({ ...p, contenidos: { ...p.contenidos, [moduloId]: contenido } })),

        registrarDiagnostico: (id, respuestas, puntajeBase, porHerramienta) => {
          mutar(id, (p) => ({
            ...p,
            diagnostico: { respuestas, puntajeBase, porHerramienta },
          }))
          return recompensar(id, `diagnostico:${id}`, 40)
        },

        marcarTeoriaLeida: (id, moduloId) => recompensar(id, `teoria:${moduloId}`, 10),

        registrarQuiz: (id, moduloId, correctas, total) => {
          mutar(id, (p) => ({
            ...p,
            modulos: {
              ...p.modulos,
              [moduloId]: {
                ...(p.modulos[moduloId] ?? { leido: false }),
                quiz: { correctas, total, completadoEn: ahora() },
              },
            },
          }))
          const porcentaje = total > 0 ? correctas / total : 0
          const puntos = Math.round(40 * porcentaje)
          return recompensar(id, `quiz:${moduloId}`, puntos)
        },

        registrarReto: (id, moduloId, aprobado, pasados, total) => {
          mutar(id, (p) => {
            const previo = p.modulos[moduloId] ?? { leido: false }
            return {
              ...p,
              modulos: {
                ...p.modulos,
                [moduloId]: {
                  ...previo,
                  reto: {
                    aprobado,
                    pasados,
                    total,
                    intentos: (previo.reto?.intentos ?? 0) + 1,
                    completadoEn: aprobado ? ahora() : previo.reto?.completadoEn,
                  },
                },
              },
            }
          })
          return aprobado ? recompensar(id, `reto:${moduloId}`, 80) : { xpGanado: 0, insignias: [], nivelSubido: false }
        },

        completarModulo: (id, moduloId) => {
          const actual = get().postulaciones[id]
          if (!actual) return { xpGanado: 0, insignias: [], nivelSubido: false }
          const previo = actual.modulos[moduloId]
          if (previo?.completadoEn) return { xpGanado: 0, insignias: [], nivelSubido: false }
          mutar(id, (p) => ({
            ...p,
            modulos: {
              ...p.modulos,
              [moduloId]: { ...(p.modulos[moduloId] ?? { leido: false }), completadoEn: ahora() },
            },
          }))
          return recompensar(id, `modulo:${moduloId}`, 50)
        },

        guardarSesionEntrevista: (id, sesion) => {
          mutar(id, (p) => ({
            ...p,
            entrevista: { sesiones: [...p.entrevista.sesiones.filter((s) => s.id !== sesion.id), sesion] },
          }))
          return recompensar(id, `entrevista:${sesion.id}`, sesion.finalizadaEn ? 60 : 0)
        },

        actualizarSesionEntrevista: (id, sesionId, patch) =>
          mutar(id, (p) => ({
            ...p,
            entrevista: {
              sesiones: p.entrevista.sesiones.map((s) => (s.id === sesionId ? { ...s, ...patch } : s)),
            },
          })),

        guardarCV: (id, cv) => {
          mutar(id, (p) => ({ ...p, cv }))
          return recompensar(id, `cv:${id}`, 60)
        },

        guardarCarta: (id, carta) => mutar(id, (p) => ({ ...p, carta })),

        guardarRoadmap: (id, roadmap) => mutar(id, (p) => ({ ...p, roadmap })),

        alternarSesionRoadmap: (id, sesionId) => {
          const actual = get().postulaciones[id]
          const yaHecha = actual?.roadmapHechas[sesionId]
          mutar(id, (p) => ({
            ...p,
            roadmapHechas: { ...p.roadmapHechas, [sesionId]: !yaHecha },
          }))
          return yaHecha ? { xpGanado: 0, insignias: [], nivelSubido: false } : recompensar(id, `sesion:${sesionId}`, 10, true)
        },

        recuperarRacha: (id) => {
          const actual = get().postulaciones[id]
          if (!actual) return { xpGanado: 0, insignias: [], nivelSubido: false }
          const perdida = actual.rachas.perdida ?? 0
          if (!perdida) return { xpGanado: 0, insignias: [], nivelSubido: false }
          mutar(id, (p) => ({
            ...p,
            rachas: {
              ...p.rachas,
              actual: Math.max(1, perdida),
              ultimoDia: new Date().toISOString().slice(0, 10),
              perdida: undefined,
            },
          }))
          return recompensar(id, `racha-recuperada:${Date.now()}`, 15, false)
        },

        setAjustes: (patch) => set((state) => ({ ajustes: { ...state.ajustes, ...patch } })),

        reemplazarEstado: (data) => set({ ...data }),

        borrarPostulacion: (id) =>
          set((state) => {
            const postulaciones = { ...state.postulaciones }
            delete postulaciones[id]
            return {
              postulaciones,
              postulacionActiva: state.postulacionActiva === id ? null : state.postulacionActiva,
            }
          }),
      }
    },
    {
      name: 'mentor-postulaciones',
      version: 3,
      migrate: (persisted, version) => {
        const raw = (persisted ?? {}) as Partial<ProgresoData>
        if (version < 3) {
          const postulaciones = raw.postulaciones ?? {}
          for (const [id, p] of Object.entries(postulaciones)) {
            postulaciones[id] = {
              ...postulacionNueva(id, {
                ofertaTexto: p.ofertaTexto ?? '',
                empresa: p.empresa,
                puesto: p.puesto,
                enlace: p.enlace,
                esEjemplo: p.esEjemplo,
              }),
              ...p,
              contenidos: p.contenidos ?? {},
              roadmapHechas: p.roadmapHechas ?? {},
              eventosXp: p.eventosXp ?? {},
            }
          }
          return {
            ...VACIO,
            ...raw,
            version: 3,
            postulaciones,
          } as ProgresoData
        }
        return {
          ...VACIO,
          ...raw,
          version: 3,
          ajustes: { ...VACIO.ajustes, ...raw.ajustes },
        } as ProgresoData
      },
      partialize: (state) => ({
        version: 3 as const,
        postulaciones: state.postulaciones,
        postulacionActiva: state.postulacionActiva,
        ajustes: state.ajustes,
      }),
    },
  ),
)

export function usePostulacionActual(): Postulacion | null {
  return useProgreso((s) => (s.postulacionActiva ? s.postulaciones[s.postulacionActiva] ?? null : null))
}

export function getPostulacionActiva(): Postulacion | null {
  const s = useProgreso.getState()
  return s.postulacionActiva ? s.postulaciones[s.postulacionActiva] ?? null : null
}

export function datosExportables(): ProgresoData {
  const s = useProgreso.getState()
  return {
    version: 3,
    postulaciones: s.postulaciones,
    postulacionActiva: s.postulacionActiva,
    ajustes: s.ajustes,
  }
}
