import type { SpotlightItem } from "@/registry/lib/testimonial-spotlight"

export type SpotlightFixture = {
  items: readonly SpotlightItem[]
  selector?: "below" | "side"
  value?: string
  defaultValue?: string
  loading?: boolean
  error?: string
  locale?: string
  lang?: "es" | "en"
  dir?: "rtl"
  width?: number
  reduced?: boolean
  dark?: boolean
  controlled?: boolean
}

const valeria: SpotlightItem = {
  id: "valeria",
  quote: "Las llamadas sin contestar bajaron a la mitad el primer mes.",
  author: "Valeria Cantú",
  role: "Coordinadora de citas",
  organization: "Clínica Mirador",
  metric: { value: 62, suffix: "%", label: "menos llamadas perdidas" },
}

const ramiro: SpotlightItem = {
  id: "ramiro",
  quote: "Ya nadie pregunta qué carro sigue; lo ve en la pantalla.",
  author: "Ramiro Ibarra",
  role: "Jefe de taller",
  organization: "Taller Alameda",
  metric: { value: 18, suffix: " min", label: "menos de espera por unidad" },
}

const itzel: SpotlightItem = {
  id: "itzel",
  quote: "Las boletas salen el mismo día, no al cierre de la semana.",
  author: "Dra. Itzel Quiroz",
  role: "Directora académica",
  organization: "Escuela Lomas Verdes",
  metric: { value: 1240, label: "boletas al mes, sin captura doble" },
}

const hugo: SpotlightItem = {
  id: "hugo",
  quote: "Conciliar dejó de ser una tarde entera.",
  author: "Hugo Beltrán",
  role: "Contador",
  organization: "Cooperativa Tres Valles",
  metric: { value: 2.5, decimals: 1, suffix: "×", label: "más cierres por semana" },
}

export const filled: SpotlightFixture = {
  items: [valeria, ramiro, itzel, hugo],
  lang: "es",
  locale: "es-MX",
}

export const selectedLast: SpotlightFixture = { ...filled, defaultValue: "hugo" }

export const empty: SpotlightFixture = { items: [] }

export const loading: SpotlightFixture = { items: filled.items, loading: true }

export const error: SpotlightFixture = {
  items: [],
  error: "No se pudieron leer las voces. Intenta de nuevo en un momento.",
}

export const single: SpotlightFixture = { items: [valeria] }

const pool = ["Nuria", "Omar", "Paz", "Quique", "Rita", "Saúl", "Uma", "Vero", "Wendy", "Ximena", "Yaz", "Zoe"]
const orgs = ["Clínica Mirador", "Taller Alameda", "Escuela Lomas Verdes", "Cooperativa Tres Valles", "Logística Naranjo", "Contadores del Parque"]

export const many: SpotlightFixture = {
  items: Array.from({ length: 12 }, (_, index) => {
    const base = [valeria, ramiro, itzel, hugo][index]
    if (base && index < 4) return { ...base, id: `voz-${index + 1}` }
    const name = pool[index % pool.length] ?? "Nuria"
    return {
      id: `voz-${index + 1}`,
      quote: "El lote de la semana salió parejo y avisamos antes de las seis.",
      author: `${name} ${orgs[index % orgs.length]?.split(" ")[0] ?? "Naranjo"}`,
      role: index % 2 === 0 ? "Archivo" : "Mostrador",
      organization: orgs[index % orgs.length],
      metric: { value: 12 + index, suffix: "%", label: "trámites en el día" },
    }
  }),
}

const url = `https://ejemplo.invalid/${"boletas".repeat(8)}`
const longQuote = `¿La boleta salió el mismo día? ¡Sí! ${"El archivo quedó en la mesa y nadie volvió a capturarlo dos veces. ".repeat(8)}${url}`

export const longQuoteFixture: SpotlightFixture = {
  items: [{ ...valeria, id: "largo", quote: longQuote }],
}

export const noAvatar: SpotlightFixture = {
  items: [
    { ...itzel, avatarSrc: undefined },
    { id: "emoji", quote: "El taller abrió el sábado.", author: "🔥 Jo Núñez III", role: "Horno", organization: "Taller Alameda" },
    { id: "sufijo", quote: "Las cuentas cierran el viernes.", author: "Ana Beltrán III", role: "Contadora", organization: "Cooperativa Tres Valles" },
  ],
}

export const noMetric: SpotlightFixture = {
  items: [{ id: "sin", quote: "Seguimos abriendo los sábados.", author: "Luz Peña", role: "Sala", organization: "Escuela Lomas Verdes" }, valeria],
}

export const partial: SpotlightFixture = {
  items: [
    { id: "sin-rol", quote: "Llegamos temprano.", author: "Luz Peña", organization: "Clínica Mirador" },
    { id: "sin-org", quote: "El horno avisó.", author: "Omar Salas", role: "Horno" },
    { id: "sin-ambos", quote: "Una frase corta.", author: "Paz León" },
  ],
}

export const i18nLong: SpotlightFixture = {
  items: [
    {
      id: "largo-nombre",
      quote: "El nombre cabe en el panel aunque la tarjeta lo parta.",
      author: "N".repeat(60),
      role: "R".repeat(80),
      organization: "Clínica Mirador",
      metric: { value: 4, label: "turnos" },
    },
  ],
}

export const rtl: SpotlightFixture = {
  dir: "rtl",
  locale: "en-US",
  items: [
    {
      id: "layla",
      lang: "ar",
      quote: "عاد الفرن للعمل وصار التسليم أوضح للجميع.",
      author: "ليلى قاسم",
      role: "مسؤولة الورشة",
      organization: "مشغل النور",
      metric: { value: 900, label: "قطعة" },
    },
    {
      id: "noa",
      lang: "he",
      quote: "התור נעשה קצר יותר כשהמספר מופיע על המסך.",
      author: "נועה לוי",
      role: "קבלת קהל",
      organization: "מרפאת הגבעה",
      metric: { value: 18, suffix: " min", label: "המתנה" },
    },
  ],
}

export const en: SpotlightFixture = {
  lang: "en",
  locale: "en-US",
  items: [
    {
      id: "priya",
      quote: "The dock stopped calling three people for the same truck.",
      author: "Priya Raman",
      role: "Dispatch lead",
      organization: "Harbourline Freight",
      metric: { value: 18, suffix: " min", label: "less wait per truck" },
    },
    {
      id: "jonah",
      quote: "The clinic answers the same morning now.",
      author: "Jonah Hale",
      role: "Front desk",
      organization: "Northwind Clinic",
      metric: { value: 62, suffix: "%", label: "fewer missed calls" },
    },
  ],
}

export const narrow: SpotlightFixture = { ...filled, width: 390 }

export const reduced: SpotlightFixture = { ...filled, reduced: true }

export const controlled: SpotlightFixture = { ...filled, controlled: true, value: "valeria" }

export const side: SpotlightFixture = { ...filled, selector: "side" }

export const dark: SpotlightFixture = { ...filled, dark: true }
