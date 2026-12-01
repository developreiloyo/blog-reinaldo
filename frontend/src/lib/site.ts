export type LineSlug = 'tecnologia' | 'crecimiento-personal' | 'idiomas'

export type Line = {
  slug: LineSlug
  name: string
  description: string
}

export type Article = {
  slug: string
  title: string
  excerpt: string
  body: string[]
  line: LineSlug
  date: string
}

export type Work = {
  slug: string
  title: string
  summary: string
  year: string
}

export const lines: Line[] = [
  {
    slug: 'tecnologia',
    name: 'Tecnología',
    description: 'Redes, automatización, datos y oficio.',
  },
  {
    slug: 'crecimiento-personal',
    name: 'Crecimiento personal',
    description: 'Hábitos, criterio y forma de trabajar.',
  },
  {
    slug: 'idiomas',
    name: 'Idiomas',
    description: 'Aprender y sostener otro idioma.',
  },
]

export const articles: Article[] = [
  {
    slug: 'habitos-para-una-vida-mejor',
    title: 'Hábitos para una vida mejor',
    excerpt: 'Un hábito pequeño, repetido, cambia más que un plan que no se sostiene.',
    body: [
      'Un hábito que cabe en un día real dura más que un plan pensado para una semana perfecta.',
      'Conviene elegir uno, visible, y repetirlo hasta que deje de pedir decisión.',
    ],
    line: 'crecimiento-personal',
    date: '10 de octubre, 2026',
  },
  {
    slug: 'automatizacion-de-redes',
    title: 'Automatización de redes: ideas y herramientas',
    excerpt: 'La herramienta viene después de nombrar la tarea que se repite.',
    body: [
      'La automatización sirve cuando una tarea se repite, tiene un resultado claro y el error de hacerla a mano sale caro.',
      'El primer paso es nombrarla. Después viene el flujo: qué entra, qué sale y qué pasa si algo falla.',
    ],
    line: 'tecnologia',
    date: '28 de noviembre, 2026',
  },
  {
    slug: 'aprender-idiomas-online',
    title: 'Aprender idiomas online',
    excerpt: 'Una sesión breve, con una frase usada de verdad, rinde más que una lista larga.',
    body: [
      'Constancia corta y material que sí se abre al día siguiente.',
      'Audio, una frase y usarla. El vocabulario suelto se olvida.',
    ],
    line: 'idiomas',
    date: '15 de octubre, 2026',
  },
]

export const works: Work[] = [
  {
    slug: 'descubrasul',
    title: 'DescubraSul',
    summary: 'Plataforma web y SEO.',
    year: '2026',
  },
  {
    slug: 'automatizacion',
    title: 'Automatización',
    summary: 'Flujos de mensajes y tareas repetidas.',
    year: '2026',
  },
  {
    slug: 'tablero',
    title: 'Tablero de datos',
    summary: 'Lectura simple de métricas.',
    year: '2026',
  },
]

export function lineBySlug(slug: string) {
  return lines.find((line) => line.slug === slug)
}

export function articleBySlug(slug: string) {
  return articles.find((article) => article.slug === slug)
}

export function articlesByLine(slug: string) {
  return articles.filter((article) => article.line === slug)
}

const months = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

function articleTimestamp(date: string) {
  const [day, , month, year] = date.replace(',', '').split(' ')
  return new Date(Number(year), months.indexOf(month.toLowerCase()), Number(day)).getTime()
}

export function articlesByDate() {
  return [...articles].sort((a, b) => articleTimestamp(b.date) - articleTimestamp(a.date))
}
