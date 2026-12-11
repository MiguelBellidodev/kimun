export const WHATSAPP_NUMBER = '5492804681254'

export const waLink = (mensaje: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`

export const CONTACTO = {
  telefono: '2804 681254',
  email: 'InfoKimun@kimun.com.ar',
  direccion: 'Paseo Sala 320',
  horarios: ['Lunes a viernes', '9:00 a 12:00 · 15:00 a 18:00'],
}

export const NAV = [
  { label: 'Somos KIMÜN', href: '#somos' },
  { label: 'Actividades', href: '#actividades' },
  { label: 'Voces', href: '#voces' },
  { label: 'Qué ofrecemos', href: '#ofrecemos' },
  { label: 'Contacto', href: '#contacto' },
] as const

export const GALERIA = [
  {
    src: '/img/arte.jpg',
    alt: 'Niños y niñas pintando y recortando en una mesa de trabajo',
    titulo: 'Talleres de arte',
    meta: 'Crear con las manos',
    clase: 'g1',
  },
  {
    src: '/img/estudio.jpg',
    alt: 'Estudiante adolescente resolviendo una actividad con una docente',
    titulo: 'Apoyo escolar',
    meta: 'Primaria y secundaria',
    clase: 'g2',
  },
  {
    src: '/img/juego.jpg',
    alt: 'Niños jugando al aire libre en el patio',
    titulo: 'Juego y recreación',
    meta: 'Tiempo libre',
    clase: 'g3',
  },
  {
    src: '/img/lectura.jpg',
    alt: 'Una docente lee un cuento a dos niños',
    titulo: 'Rincón de lectura',
    meta: 'Inicial y primaria',
    clase: 'g4',
  },
]

export const VOCES = [
  {
    nombre: 'Ludmila',
    edad: '14 años',
    texto:
      'En Kimün me siento libre. Jugamos, aprendemos y lo mejor es que te acompañan siempre con una sonrisa de oreja a oreja.',
    inicial: 'L',
    tono: 'terra',
  },
  {
    nombre: 'Gonzalo',
    edad: '8 años',
    texto:
      'Lo que más me gusta de Kimün es jugar con mis amigos. Me divierto un montón con los juegos y los desafíos.',
    inicial: 'G',
    tono: 'sage',
  },
] as const

export const OFRECEMOS = [
  {
    numero: '01',
    titulo: 'Apoyo escolar',
    texto:
      'Acompañamos las tareas y los contenidos de la escuela. Reforzamos lo que cuesta y ordenamos la forma de estudiar.',
    icono: 'libro',
  },
  {
    numero: '02',
    titulo: 'Actividades recreativas',
    texto:
      'Juego, arte y movimiento en el tiempo libre. Un espacio para crear, compartir y desarrollar la personalidad.',
    icono: 'juego',
  },
  {
    numero: '03',
    titulo: 'Apoyo pedagógico',
    texto:
      'Orientamos el proceso de aprendizaje y ayudamos a construir conocimiento con estrategias propias.',
    icono: 'brujula',
  },
] as const
