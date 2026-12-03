import type { SceneLocale } from "@/app/catalog/scene-types"
import {
  agendaLabels,
  agendaLabelsEn,
  type AgendaCategory,
  type AgendaEvent,
  type AgendaLabels,
  type AgendaResource,
  type AgendaView,
} from "@/registry/lib/agenda"

import { demoAnchor, demoCategories, demoEvents, demoNow, demoTimeZone } from "./data"

/**
 * PLP fixtures for `agenda`. Estudio Cálamo is an invented workshop.
 * People, rooms, and events are fictional. Times are fixed so captures repeat.
 */

export type AgendaMeta = { origen: string }

export type AgendaFixture = {
  events: AgendaEvent<AgendaMeta>[]
  resources?: AgendaResource[]
  view: AgendaView
  anchor?: string
  selectedResourceIds?: string[]
  loading?: boolean
  error?: { es: string; en: string }
  listDays?: number
  readOnly?: boolean
}

const EN_TITLES: Record<string, string> = {
  sincronia: "Team sync",
  lote: "Batch planning",
  direccion: "Review with leadership",
  preparar: "Prepare the test",
  visitantes: "Test with visitors",
  comida: "Team lunch",
  horneada: "Night firing",
  mantenimiento: "Workshop maintenance",
  pieza: "Piece fitting",
  corte: "Paper cutting",
  editorial: "Editorial piece",
  pauta: "Ad plan review",
  critica: "Design critique",
  redes: "Social review",
  cierre: "Editorial close",
  feria: "Neighborhood fair",
}

const CATEGORY_EN: Record<string, string> = {
  equipo: "Team",
  taller: "Workshop",
  diseno: "Design",
  visitas: "Visits",
  contenido: "Content",
  direccion: "Leadership",
}

/** Who or what each demo event belongs to, beyond its participants. */
const OWNERS: Record<string, string[]> = {
  sincronia: ["mesa-larga"],
  lote: ["lucia", "horno-2"],
  direccion: ["sala-norte"],
  preparar: ["lucia"],
  visitantes: ["sala-norte"],
  comida: ["mesa-larga"],
  horneada: ["horno-2", "ivo"],
  mantenimiento: ["horno-2"],
  pieza: ["sala-norte"],
  corte: ["lucia"],
  editorial: ["paz"],
  pauta: ["paz"],
  redes: ["teo"],
  cierre: ["paz"],
  feria: ["teo"],
}

export const studioResources: AgendaResource[] = [
  { id: "nuria", name: "Nuria Sol", kind: "Diseño" },
  { id: "teo", name: "Teo Bruma", kind: "Contenido" },
  { id: "paz", name: "Paz Lemus", kind: "Dirección" },
  { id: "ivo", name: "Ivo Calderón", kind: "Taller" },
  { id: "lucia", name: "Lucía Ortega Villaseñor", kind: "Taller" },
  { id: "andrea", name: "Andrea Quiroz", kind: "Diseño" },
  { id: "sala-norte", name: "Sala Norte", kind: "Sala" },
  { id: "mesa-larga", name: "Mesa larga", kind: "Sala" },
  { id: "horno-2", name: "Horno 2", kind: "Equipo" },
]

const KIND_EN: Record<string, string> = {
  Diseño: "Design",
  Contenido: "Content",
  Dirección: "Leadership",
  Taller: "Workshop",
  Sala: "Room",
  Equipo: "Equipment",
}

const studioEvents: AgendaEvent<AgendaMeta>[] = demoEvents.map((event) => ({
  ...event,
  resourceIds: OWNERS[event.id] ?? [],
}))

/** Local wall clock in Mexico City, UTC-6 all year in 2026. */
function mx(month: number, day: number, hour: number, minute = 0) {
  return new Date(Date.UTC(2026, month - 1, day, hour + 6, minute)).toISOString()
}

/** Deterministic pseudo-random sequence so the dense year repeats between captures. */
function sequence(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 2 ** 32
  }
}

const YEAR_TITLES: { es: string; en: string; categoryId: string }[] = [
  { es: "Visita de obra", en: "Site visit", categoryId: "visitas" },
  { es: "Horneada", en: "Firing", categoryId: "taller" },
  { es: "Revisión de bocetos", en: "Sketch review", categoryId: "diseno" },
  { es: "Junta semanal", en: "Weekly meeting", categoryId: "equipo" },
  { es: "Entrega a cliente", en: "Client delivery", categoryId: "direccion" },
  { es: "Sesión de fotos", en: "Photo session", categoryId: "contenido" },
]

/** About four hundred events: quiet January, busy spring and November, a gap in August. */
export function denseYearEvents(): AgendaEvent<AgendaMeta>[] {
  const random = sequence(2026)
  const weight = [0.6, 0.9, 1.3, 1.6, 1.4, 1.1, 0.9, 0.15, 1, 1.2, 1.7, 0.8]
  const events: AgendaEvent<AgendaMeta>[] = []
  for (let month = 1; month <= 12; month++) {
    const days = new Date(Date.UTC(2026, month, 0)).getUTCDate()
    for (let day = 1; day <= days; day++) {
      const weekday = new Date(Date.UTC(2026, month - 1, day)).getUTCDay()
      if (weekday === 0) continue
      const expected = weight[month - 1]! * (weekday === 6 ? 0.3 : 1.25)
      const count = Math.floor(expected * random() * 2.2)
      for (let index = 0; index < count; index++) {
        const pickIndex = Math.floor(random() * YEAR_TITLES.length)
        const pick = YEAR_TITLES[pickIndex]!
        const hour = 8 + Math.floor(random() * 9)
        const owner = studioResources[Math.floor(random() * studioResources.length)]!
        events.push({
          id: `y-${month}-${day}-${index}-${pickIndex}`,
          title: pick.es,
          startsAt: mx(month, day, hour, index % 2 ? 30 : 0),
          endsAt: mx(month, day, hour + 1, index % 2 ? 30 : 0),
          categoryId: pick.categoryId,
          resourceIds: [owner.id],
          meta: { origen: "demo" },
        })
      }
    }
  }
  return events
}

const WORST_NAMES = [
  "María Guadalupe Fernández de la Garza Montemayor",
  "Jo",
  "José Ángel Pérez Jr.",
  "Bartholomew Fitzgerald-Northwind III",
  "Ngô Thị Thu Hương",
  "Aleksandra Wiśniewska-Kowalczyk",
  "李小龙",
  "Ximena",
]

/** Forty people, the first eight with the names that break layouts in production. */
export function manyResources(): AgendaResource[] {
  const first = ["Ana", "Luis", "Sofía", "Diego", "Valeria", "Emilio", "Regina", "Mateo", "Camila", "Andrés", "Renata", "Iker"]
  const last = ["Hernández", "García", "Martínez", "López", "Ramírez", "Flores", "Torres", "Cruz", "Morales", "Reyes"]
  const generated = Array.from({ length: 32 }, (_, index) => ({
    id: `p-${index}`,
    name: `${first[index % first.length]} ${last[(index * 7) % last.length]}`,
    kind: index % 9 === 0 ? "Sala" : "Taller",
  }))
  return [...WORST_NAMES.map((name, index) => ({ id: `w-${index}`, name, kind: index === 3 ? "Diseño" : "Taller" })), ...generated]
}

function manyPeopleEvents(): AgendaEvent<AgendaMeta>[] {
  const people = manyResources()
  return studioEvents.map((event, index) => ({
    ...event,
    title: index === 0 ? "Revisión trimestral del contrato marco con Distribuidora Northwind Industries Holdings" : event.title,
    resourceIds: [people[index % people.length]!.id, people[(index + 3) % people.length]!.id],
  }))
}

export const filled: AgendaFixture = { events: studioEvents, resources: studioResources, view: "week" }

export const list: AgendaFixture = { events: studioEvents, resources: studioResources, view: "agenda", listDays: 14, anchor: "2026-04-06" }

export const year: AgendaFixture = { events: denseYearEvents(), resources: studioResources, view: "year" }

export const empty: AgendaFixture = { events: [], resources: studioResources, view: "agenda" }

export const loading: AgendaFixture = { events: studioEvents, resources: studioResources, view: "week", loading: true }

export const error: AgendaFixture = {
  events: studioEvents,
  resources: studioResources,
  view: "week",
  error: {
    es: "El calendario del estudio no respondió. Tus eventos siguen guardados.",
    en: "The studio calendar did not answer. Your events are still saved.",
  },
}

export const agendaEmpty: AgendaFixture = {
  events: [
    ...studioEvents,
    {
      id: "inventario",
      title: "Inventario de papel",
      startsAt: mx(5, 18, 9),
      endsAt: mx(5, 18, 11),
      categoryId: "taller",
      resourceIds: ["lucia"],
      meta: { origen: "demo" },
    },
  ],
  resources: studioResources,
  view: "agenda",
  anchor: "2026-04-20",
  listDays: 14,
}

export const filterEmpty: AgendaFixture = {
  events: studioEvents,
  resources: studioResources,
  view: "agenda",
  anchor: "2026-04-06",
  listDays: 14,
  selectedResourceIds: ["andrea"],
}

export const readOnly: AgendaFixture = { events: studioEvents, resources: studioResources, view: "month", readOnly: true }

export const manyPeople: AgendaFixture = {
  events: manyPeopleEvents(),
  resources: manyResources(),
  view: "agenda",
  anchor: "2026-04-06",
  listDays: 7,
  selectedResourceIds: ["w-0", "w-1", "w-2", "w-3", "w-4"],
}

export const fixtureNow = demoNow
export const fixtureAnchor = demoAnchor
export const fixtureTimeZone = demoTimeZone

export function localeTag(locale: SceneLocale) {
  return locale === "en" ? "en-US" : "es-MX"
}

export function labelsFor(locale: SceneLocale): AgendaLabels {
  return locale === "en" ? agendaLabelsEn : agendaLabels
}

export function categoriesFor(locale: SceneLocale): AgendaCategory[] {
  if (locale === "es") return demoCategories
  return demoCategories.map((category) => ({ ...category, label: CATEGORY_EN[category.id] ?? category.label }))
}

export function eventsFor(fixture: AgendaFixture, locale: SceneLocale): AgendaEvent<AgendaMeta>[] {
  if (locale === "es") return fixture.events
  return fixture.events.map((event) => ({
    ...event,
    title: EN_TITLES[event.id] ?? yearTitleEn(event.id) ?? event.title,
    description: event.description && EN_TITLES[event.id] ? "Invented example data." : event.description,
  }))
}

function yearTitleEn(id: string) {
  if (!id.startsWith("y-")) return null
  const pick = YEAR_TITLES[Number(id.split("-").pop())]
  return pick?.en ?? null
}

export function resourcesFor(fixture: AgendaFixture, locale: SceneLocale): AgendaResource[] {
  const resources = fixture.resources ?? []
  if (locale === "es") return resources
  return resources.map((resource) => ({ ...resource, kind: resource.kind ? (KIND_EN[resource.kind] ?? resource.kind) : undefined }))
}
