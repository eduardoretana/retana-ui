import type { TestimonialSpotlightItem } from "@/registry/blocks/testimonial-spotlight"

export type SpotlightFixture = {
  items: readonly TestimonialSpotlightItem[]
  layout?: "a" | "b"
  loading?: boolean
  error?: string
  locale?: string
  lang?: "es" | "en"
  dir?: "rtl"
  width?: number
  reduced?: boolean
}

const marina: TestimonialSpotlightItem = {
  id: "marina",
  quote: "El horno norte volvió a encender y las tazas salieron sin grieta.",
  author: "Marina Solís",
  role: "Jefa de taller",
  org: "Taller Bruma",
  metric: { value: 12840, label: "Piezas al año" },
}

const leo: TestimonialSpotlightItem = {
  id: "leo",
  quote: "El horno 2 volvió a encender.",
  author: "Leo Ibarra",
  role: "Horno",
  org: "Costa Atelier",
  metric: { value: 96, suffix: "%", label: "Lotes a tiempo" },
}

const nadia: TestimonialSpotlightItem = {
  id: "nadia",
  quote: "La espera bajó cuando separamos el horno de las consultas.",
  author: "Nadia Cruz",
  role: "Coordinación",
  org: "Clínica del Barro",
  metric: { value: 18, suffix: " min", label: "Espera media" },
}

const teo: TestimonialSpotlightItem = {
  id: "teo",
  quote: "El sábado la sala se llena y cada quien se lleva una pieza a casa.",
  author: "Teo Álvarez",
  role: "Sala de lectura",
  org: "Biblioteca del Muelle",
  metric: { value: 4.5, decimals: 1, suffix: " h", label: "Horas de taller" },
}

const voices: TestimonialSpotlightItem[] = [marina, leo, nadia, teo]

const extraFirst = ["Ada", "Beto", "Cira", "Darío", "Ema", "Fede", "Gala", "Hugo", "Inés", "Joaquín", "Kira", "Luz", "Mael", "Nico", "Olga", "Paz", "Quique", "Rita", "Saúl", "Uma", "Vero", "Yael"]
const extraOrg = ["Horno Norte", "Barro Quieto", "Panadería Sur", "Estudio Loma", "Taller Bruma", "Costa Atelier"]
const extraRole = ["Torneado", "Esmalte", "Mostrador", "Horno", "Archivo", "Cocina"]

function extra(index: number): TestimonialSpotlightItem {
  const name = `${extraFirst[index % extraFirst.length]} ${extraOrg[index % extraOrg.length].split(" ")[0]}`
  return {
    id: `voz-${index + 1}`,
    quote: "El lote de la semana salió parejo y avisamos antes de las seis.",
    author: name,
    role: extraRole[index % extraRole.length],
    org: extraOrg[index % extraOrg.length],
    metric: { value: 40 + index, suffix: "%", label: "Lotes a tiempo" },
  }
}

export function many(count: number): TestimonialSpotlightItem[] {
  return Array.from({ length: count }, (_, index) => (index < voices.length ? { ...voices[index]!, id: `voz-${index + 1}` } : extra(index)))
}

const longQuote =
  "Cuando el horno norte volvió a encender, el barrio se asomó al primer lote. Marina dejó la puerta entreabierta para que el barro secara parejo, y el jueves las tazas salieron sin grieta. Nadie prometió un milagro: solo una mesa larga, un cuaderno de temperaturas y la costumbre de avisar antes de las seis. La cooperativa abre los sábados, con café de olla y las piezas que cada quien se lleva a casa."

export const filled: SpotlightFixture = { items: voices, layout: "a", lang: undefined }

export const empty: SpotlightFixture = { items: [] }

export const loading: SpotlightFixture = { items: voices, loading: true }

export const error: SpotlightFixture = {
  items: [],
  error: "No se pudieron leer las voces. Intenta de nuevo en un momento.",
}

export const single: SpotlightFixture = { items: [marina] }

export const dozen: SpotlightFixture = { items: many(12) }

export const stress: SpotlightFixture = { items: many(24) }

export const long: SpotlightFixture = {
  items: [{ ...marina, id: "largo", quote: longQuote }],
}

export const noAvatar: SpotlightFixture = {
  items: voices.map((item) => ({ ...item, avatar: null })),
}

export const noMetric: SpotlightFixture = {
  items: voices.map((item) => ({ ...item, metric: undefined })),
}

export const incomplete: SpotlightFixture = {
  items: [{ id: "roto", quote: "", author: "", avatar: null }],
}

export const rtl: SpotlightFixture = {
  dir: "rtl",
  locale: "es-MX",
  items: [
    {
      id: "layla",
      quote: "عاد الفرن للعمل وصار التسليم أوضح للجميع. نترك الباب موارباً حتى يجف الطين بالتساوي.",
      author: "ليلى قاسم",
      role: "مسؤولة الورشة",
      org: "مشغل النور",
      metric: { value: 86, suffix: "%", label: "دفعات في وقتها" },
    },
    {
      id: "samir",
      quote: "صارت الطلبات تخرج في يومها منذ أن ثبتنا درجة حرارة الفرن.",
      author: "سمير نبيل",
      role: "الفرن",
      org: "مشغل النور",
      metric: { value: 240, label: "قطعة في الأسبوع" },
    },
  ],
}

export const esMX: SpotlightFixture = { items: voices, lang: "es", locale: "es-MX" }

export const en: SpotlightFixture = {
  lang: "en",
  locale: "en-US",
  items: [
    {
      id: "marina",
      quote: "The north kiln lit again and the cups came out without a crack.",
      author: "Marina Solís",
      role: "Workshop lead",
      org: "Taller Bruma",
      metric: { value: 12840, label: "Pieces a year" },
    },
    {
      id: "leo",
      quote: "Kiln 2 lit again.",
      author: "Leo Ibarra",
      role: "Kiln",
      org: "Costa Atelier",
      metric: { value: 96, suffix: "%", label: "Batches on time" },
    },
    {
      id: "nadia",
      quote: "The wait dropped once the kiln was kept apart from the visits.",
      author: "Nadia Cruz",
      role: "Coordination",
      org: "Clínica del Barro",
      metric: { value: 18, suffix: " min", label: "Average wait" },
    },
  ],
}

export const narrow: SpotlightFixture = { ...filled, width: 390 }

export const reduced: SpotlightFixture = { ...filled, reduced: true }

export const layoutB: SpotlightFixture = { ...filled, layout: "b" }
