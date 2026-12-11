import type { Postulacion } from '../store/progreso'

export const XP = {
  teoria: 10,
  quizPerfecto: 40,
  reto: 80,
  entrevista: 60,
  modulo: 50,
  racha: 15,
} as const

export type Recompensa = { xpGanado: number; insignias: string[]; nivelSubido: boolean }
export const SIN_RECOMPENSA: Recompensa = { xpGanado: 0, insignias: [], nivelSubido: false }

export const NIVELES = [
  { nombre: 'Explorador', desde: 0 },
  { nombre: 'Aprendiz', desde: 200 },
  { nombre: 'Constructor', desde: 500 },
  { nombre: 'Resolutivo', desde: 900 },
  { nombre: 'Candidato Solvente', desde: 1400 },
  { nombre: 'Listo para el puesto', desde: 2000 },
] as const

export function nivelDe(xp: number) {
  let indice = 0
  for (let i = 0; i < NIVELES.length; i += 1) if (xp >= NIVELES[i].desde) indice = i
  const actual = NIVELES[indice]
  const siguiente = NIVELES[indice + 1]
  const base = actual.desde
  const techo = siguiente?.desde ?? actual.desde + 600
  const progreso = siguiente ? Math.min(1, (xp - base) / (techo - base)) : 1
  return {
    indice,
    nombre: actual.nombre,
    siguiente: siguiente?.nombre ?? null,
    faltan: siguiente ? Math.max(0, siguiente.desde - xp) : 0,
    progreso,
  }
}

export function diaLocal(fecha = new Date()): string {
  const y = fecha.getFullYear()
  const m = String(fecha.getMonth() + 1).padStart(2, '0')
  const d = String(fecha.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function ayerDe(dia: string): string {
  const [y, m, d] = dia.split('-').map(Number)
  const fecha = new Date(y, (m ?? 1) - 1, d ?? 1)
  fecha.setDate(fecha.getDate() - 1)
  return diaLocal(fecha)
}

export type Badge = {
  id: string
  nombre: string
  descripcion: string
  icono: 'flag' | 'flame' | 'code' | 'target' | 'brain' | 'mic' | 'file' | 'trophy' | 'book' | 'zap' | 'compass' | 'sparkles'
  condicion: (p: Postulacion) => boolean
}

export const BADGES: Badge[] = [
  { id: 'primer-paso', nombre: 'Primer paso', descripcion: 'Has analizado tu primera oferta.', icono: 'flag', condicion: (p) => Boolean(p.analisis) },
  { id: 'primer-modulo', nombre: 'Primer módulo', descripcion: 'Has completado un módulo entero.', icono: 'book', condicion: (p) => Object.values(p.modulos).some((m) => m.completadoEn) },
  { id: 'racha-3', nombre: 'Tres días seguidos', descripcion: 'Racha de 3 días con una acción significativa.', icono: 'flame', condicion: (p) => p.rachas.maxima >= 3 },
  { id: 'reto-perfecto', nombre: 'Reto perfecto', descripcion: 'Has superado todos los tests de un reto.', icono: 'code', condicion: (p) => Object.values(p.modulos).some((m) => m.reto?.aprobado && m.reto.pasados === m.reto.total) },
  { id: 'cazador-gaps', nombre: 'Cazador de gaps', descripcion: 'Has cerrado 5 carencias del CV como cubiertas.', icono: 'target', condicion: (p) => (p.cv?.gaps.filter((g) => g.estado === 'cubierto').length ?? 0) >= 5 },
  { id: 'socratico', nombre: 'Socrático', descripcion: 'Cinco respuestas razonadas sin pedir pista.', icono: 'brain', condicion: (p) => (p.diagnostico.respuestas.filter((r) => r.evaluacion.puntaje >= 70).length ?? 0) >= 5 },
  { id: 'entrevista-completa', nombre: 'Entrevista completa', descripcion: 'Has terminado una simulación con informe.', icono: 'mic', condicion: (p) => p.entrevista.sesiones.some((s) => s.informe) },
  { id: 'cv-optimizado', nombre: 'CV optimizado', descripcion: 'Has comparado tu CV contra la oferta.', icono: 'file', condicion: (p) => Boolean(p.cv) },
  { id: 'plan-listo', nombre: 'Plan en marcha', descripcion: 'Tienes un plan semanal y al menos una sesión hecha.', icono: 'compass', condicion: (p) => Boolean(p.roadmap) && Object.values(p.roadmapHechas).some(Boolean) },
  { id: 'mitad-curso', nombre: 'A mitad de camino', descripcion: 'Has completado la mitad de los módulos.', icono: 'zap', condicion: (p) => p.syllabus.length > 0 && Object.values(p.modulos).filter((m) => m.completadoEn).length >= Math.ceil(p.syllabus.length / 2) },
  { id: 'curso-terminado', nombre: 'Curso terminado', descripcion: 'Todos los módulos completados.', icono: 'trophy', condicion: (p) => p.syllabus.length > 0 && p.syllabus.every((m) => p.modulos[m.id]?.completadoEn) },
  { id: 'quiz-perfecto', nombre: 'Quiz impecable', descripcion: 'Un quiz con todas las respuestas correctas.', icono: 'sparkles', condicion: (p) => Object.values(p.modulos).some((m) => m.quiz && m.quiz.total > 0 && m.quiz.correctas === m.quiz.total) },
  { id: 'nivel-constructor', nombre: 'Constructor', descripcion: 'Has alcanzado 500 XP.', icono: 'target', condicion: (p) => p.xp >= 500 },
]

export const BADGES_POR_ID = Object.fromEntries(BADGES.map((b) => [b.id, b])) as Record<string, Badge>

function aplicarStreak(p: Postulacion, hoy: string): Postulacion {
  if (p.rachas.ultimoDia === hoy) return p
  const ayer = ayerDe(hoy)
  let actual = 1
  let perdida = p.rachas.perdida
  if (p.rachas.ultimoDia === ayer) actual = p.rachas.actual + 1
  else if (p.rachas.actual > 0) perdida = p.rachas.actual
  return {
    ...p,
    xp: p.xp + XP.racha,
    eventosXp: { ...p.eventosXp, [`racha:${hoy}`]: XP.racha },
    rachas: {
      actual,
      maxima: Math.max(p.rachas.maxima, actual),
      ultimoDia: hoy,
      perdida,
    },
  }
}

/**
 * Suma XP una sola vez por evento, actualiza la racha y desbloquea insignias.
 * Todo inmutable para que Zustand detecte el cambio.
 */
export function otorgar(
  original: Postulacion,
  evento: string,
  puntos: number,
  hoy = diaLocal(),
  tocarRacha = true,
): { post: Postulacion; recompensa: Recompensa } {
  const nivelAntes = nivelDe(original.xp).indice
  let post = { ...original }

  if (original.eventosXp[evento] !== undefined) {
    return { post: original, recompensa: SIN_RECOMPENSA }
  }

  let xpGanado = 0
  if (puntos > 0) {
    post = {
      ...post,
      xp: (post.xp ?? 0) + puntos,
      eventosXp: { ...post.eventosXp, [evento]: puntos },
    }
    xpGanado += puntos
  }

  if (tocarRacha && post.rachas.ultimoDia !== hoy) {
    const xpAntes = post.xp
    post = aplicarStreak(post, hoy)
    xpGanado += post.xp - xpAntes
  }

  const nuevas = BADGES.filter((b) => !post.insignias.includes(b.id) && b.condicion(post)).map((b) => b.id)
  if (nuevas.length) post = { ...post, insignias: [...post.insignias, ...nuevas] }

  return {
    post,
    recompensa: {
      xpGanado,
      insignias: nuevas,
      nivelSubido: nivelDe(post.xp).indice > nivelAntes,
    },
  }
}

export function progresoCurso(p: Postulacion) {
  const total = p.syllabus.length
  const completados = Object.values(p.modulos).filter((m) => m.completadoEn).length
  return { total, completados, porcentaje: total ? Math.round((completados / total) * 100) : 0 }
}

export function insigniaIcono(badge: Badge): string {
  return badge.icono
}
