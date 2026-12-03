/**
 * Clean-room agenda model.
 * The behavior was observed. No mockup source, copy, colors, or assets were copied.
 * Chrome defaults to Spanish. Pass `labels` for another language.
 * Time zones reuse `date-range` (`timeZoneOffsetMs`, `startOfZonedDay`, `addZonedDays`).
 * `view-calendar` stays the date-field month inside multi-view.
 */

import { addZonedDays, startOfZonedDay, timeZoneOffsetMs } from "@/registry/retana/lib/date-range"

/** `agenda` is the chronological list. `year` is twelve mini months with density. */
export const AGENDA_VIEWS = ["day", "week", "month", "agenda", "year"] as const

export type AgendaView = (typeof AGENDA_VIEWS)[number]

export const AGENDA_PARTICIPANT_STATUSES = ["confirmed", "pending", "declined"] as const

export type AgendaParticipantStatus = (typeof AGENDA_PARTICIPANT_STATUSES)[number]

export const AGENDA_TONES = ["neutral", "accent", "warning", "critical", "info", "positive"] as const

export type AgendaTone = (typeof AGENDA_TONES)[number]

export const AGENDA_CHANGE_SOURCES = ["move", "resize", "all-day", "create"] as const

export type AgendaChangeSource = (typeof AGENDA_CHANGE_SOURCES)[number]

export const DEFAULT_AGENDA_TIME_ZONE = "America/Mexico_City"

export const DEFAULT_AGENDA_LOCALE = "es-MX"

export const DEFAULT_WEEK_STARTS_ON = 1

export const DEFAULT_SNAP_MINUTES = 15

/** Days the agenda list covers from the anchor. */
export const DEFAULT_AGENDA_LIST_DAYS = 30

/** Upper bounds for density levels one and two. Anything above the last is level three. */
export const DEFAULT_DENSITY_BOUNDS: readonly [number, number] = [1, 3]

export type AgendaDensityLevel = 0 | 1 | 2 | 3

const DAY_MS = 86_400_000

export type AgendaParticipant = {
  id: string
  name: string
  status: AgendaParticipantStatus
}

export type AgendaCategory = {
  id: string
  label: string
  /** Key for the icon map in the event card. Unknown keys use a calendar icon. */
  icon?: string
  tone?: AgendaTone
}

/**
 * `TMeta` is the host's extra payload. The agenda never reads it.
 * `taskId` and `recordId` are opaque host ids. The agenda does not open them.
 */
export type AgendaEvent<TMeta = Record<string, unknown>> = {
  id: string
  title: string
  description?: string
  startsAt: string
  endsAt: string
  allDay?: boolean
  categoryId?: string | null
  location?: string
  attention?: boolean
  taskId?: string | null
  recordId?: string | null
  participants?: readonly AgendaParticipant[]
  /** Opaque ids of people, rooms, or resources. The person filter matches these and participant ids. */
  resourceIds?: readonly string[]
  meta?: TMeta
}

/**
 * Someone or something an event can belong to: a person, a room, a vehicle.
 * The host owns the list. `kind` is display copy, for example "Sala".
 */
export type AgendaResource = {
  id: string
  name: string
  kind?: string
  avatarUrl?: string
}

export type AgendaMove = {
  startsAt: string
  endsAt: string
  allDay?: boolean
}

export type AgendaEventDraft = {
  title?: string
  startsAt: string
  endsAt: string
  allDay?: boolean
  categoryId?: string | null
}

export type AgendaEventPatch<TMeta = Record<string, unknown>> = Partial<
  Omit<AgendaEvent<TMeta>, "id">
>

export type CalendarParts = {
  year: number
  month: number
  day: number
}

export type ZonedParts = CalendarParts & {
  hour: number
  minute: number
  second: number
}

export type AgendaSegment = {
  eventId: string
  date: string
  startMinute: number
  endMinute: number
  allDay: boolean
  continuesBefore: boolean
  continuesAfter: boolean
}

export type OverlapPlacement = {
  column: number
  columns: number
}

export type EventBox = {
  eventId: string
  date: string
  top: number
  height: number
  inlineStart: number
  inlineSize: number
  continuesBefore: boolean
  continuesAfter: boolean
  column: number
  columns: number
}

export type MonthCell = {
  iso: string
  inMonth: boolean
}

export type AgendaLabels = {
  heading: string
  subtitle: string
  viewLabel: string
  dayView: string
  weekView: string
  monthView: string
  previousRange: string
  nextRange: string
  previousMonth: string
  nextMonth: string
  today: string
  allDay: string
  now: string
  ongoing: string
  emptyTitle: string
  emptyHint: string
  noMatchesTitle: string
  noMatchesHint: string
  loadingLabel: string
  errorTitle: string
  retry: string
  readOnlyNote: string
  newEvent: string
  sync: string
  syncing: string
  upcoming: string
  attention: string
  categories: string
  showCategory: (label: string) => string
  noUpcoming: string
  noAttention: string
  openEvent: (title: string, when: string) => string
  actionsFor: (title: string) => string
  moveEarlier: string
  moveLater: string
  previousDay: string
  nextDay: string
  grow: string
  shrink: string
  makeAllDay: string
  makeTimed: string
  open: string
  detailTab: string
  participantsTab: string
  join: string
  openSummary: string
  createRoom: string
  openTask: string
  openRecord: string
  confirmed: string
  pending: string
  declined: string
  noParticipants: string
  noDescription: string
  location: string
  announcements: string
  moved: (title: string, when: string) => string
  resized: (title: string, when: string) => string
  created: (when: string) => string
  cancelled: string
  snapped: (when: string) => string
  continuesBefore: string
  continuesAfter: string
  beforeHours: string
  afterHours: string
  sidebarLabel: string
  showSidebar: string
  hideSidebar: string
  gridLabel: (range: string) => string
  slotLabel: (day: string, time: string) => string
  more: (count: number) => string
  resize: (title: string) => string
  closeDetail: string
  participantLine: (name: string, status: string) => string
  shortcuts: string
  miniMonthLabel: string
  gapHour: string
  listLabel: string
  manage: string
  edit: string
  duplicate: string
  remove: string
  eventMenu: (title: string) => string
  duplicated: (title: string) => string
  deleted: (title: string) => string
  holiday: (title: string) => string
  agendaView: string
  yearView: string
  /** One letter per view. Case does not matter. */
  viewShortcuts: Record<AgendaView, string>
  viewShortcutsHint: (pairs: readonly (readonly [key: string, view: string])[]) => string
  viewChanged: (view: string) => string
  agendaListLabel: (range: string) => string
  agendaDayHeading: (parts: { day: string; month: string; weekday: string }) => string
  agendaEmptyTitle: string
  agendaEmptyHint: string
  jumpToNext: (day: string) => string
  yearLabel: (year: string) => string
  yearTotal: (count: number) => string
  yearDayLabel: (day: string, count: number) => string
  openMonth: (month: string) => string
  densityLegend: string
  densityRange: (from: number, to: number | null) => string
  resourceFilter: string
  resourceMenu: string
  resourceAll: string
  resourceSummary: (count: number, firstName: string) => string
}

export type AgendaHoliday = {
  date: string
  title: string
}

export const agendaLabels: AgendaLabels = {
  heading: "Agenda",
  subtitle: "Revisa el día y lo que sigue.",
  viewLabel: "Vista",
  dayView: "Día",
  weekView: "Semana",
  monthView: "Mes",
  previousRange: "Rango anterior",
  nextRange: "Rango siguiente",
  previousMonth: "Mes anterior",
  nextMonth: "Mes siguiente",
  today: "Hoy",
  allDay: "Todo el día",
  now: "Ahora",
  ongoing: "En curso",
  emptyTitle: "No hay eventos",
  emptyHint: "Cuando existan, aparecen en el horario.",
  noMatchesTitle: "Ningún evento visible",
  noMatchesHint: "Prueba con otra categoría o persona.",
  loadingLabel: "Cargando la agenda",
  errorTitle: "No se pudo cargar la agenda",
  retry: "Reintentar",
  readOnlyNote: "Solo lectura",
  newEvent: "Nuevo evento",
  sync: "Sincronizar calendario",
  syncing: "Sincronizando",
  upcoming: "Próximos",
  attention: "Atención",
  categories: "Categorías",
  showCategory: (label) => `Mostrar ${label}`,
  noUpcoming: "Nada próximo",
  noAttention: "Nada marcado",
  openEvent: (title, when) => `Abrir ${title}, ${when}`,
  actionsFor: (title) => `Acciones de ${title}`,
  moveEarlier: "Mover 15 min antes",
  moveLater: "Mover 15 min después",
  previousDay: "Día anterior",
  nextDay: "Día siguiente",
  grow: "Alargar 15 min",
  shrink: "Acortar 15 min",
  makeAllDay: "Hacer de día completo",
  makeTimed: "Volver a un horario",
  open: "Abrir",
  detailTab: "Detalle",
  participantsTab: "Participantes",
  join: "Unirse a la reunión",
  openSummary: "Abrir resumen",
  createRoom: "Crear sala",
  openTask: "Abrir encargo",
  openRecord: "Abrir registro",
  confirmed: "Confirmado",
  pending: "Pendiente",
  declined: "Rechazó",
  noParticipants: "Sin participantes",
  noDescription: "Sin descripción",
  location: "Lugar",
  announcements: "Avisos de la agenda",
  moved: (title, when) => `${title} se movió a ${when}.`,
  resized: (title, when) => `${title} ahora termina a ${when}.`,
  created: (when) => `Nuevo evento a ${when}.`,
  cancelled: "Cancelado.",
  snapped: (when) => `Esa hora no existe aquí. Quedó a ${when}.`,
  continuesBefore: "Viene del día anterior",
  continuesAfter: "Sigue al día siguiente",
  beforeHours: "Antes del horario",
  afterHours: "Después del horario",
  sidebarLabel: "Barra de la agenda",
  showSidebar: "Mostrar barra",
  hideSidebar: "Ocultar barra",
  gridLabel: (range) => `Agenda, ${range}`,
  slotLabel: (day, time) => `${day} a las ${time}`,
  more: (count) => `+${count} más`,
  resize: (title) => `Cambiar duración de ${title}`,
  closeDetail: "Cerrar detalle",
  participantLine: (name, status) => `${name}, ${status}`,
  shortcuts: "Alt y flechas mueven el evento. Mayúsculas con Alt cambian la duración.",
  miniMonthLabel: "Mes en miniatura",
  gapHour: "Esta hora no existe en esta zona",
  listLabel: "Lista de la semana",
  manage: "Acciones",
  edit: "Editar",
  duplicate: "Duplicar",
  remove: "Borrar",
  eventMenu: (title) => `Editar, duplicar o borrar ${title}`,
  duplicated: () => "Evento duplicado",
  deleted: () => "Evento eliminado",
  holiday: (title) => `Festivo: ${title}`,
  agendaView: "Lista",
  yearView: "Año",
  viewShortcuts: { day: "d", week: "s", month: "m", agenda: "l", year: "a" },
  viewShortcutsHint: (pairs) => `Atajos: ${pairs.map(([key, view]) => `${key} ${view.toLowerCase()}`).join(" · ")}`,
  viewChanged: (view) => `Vista: ${view}`,
  agendaListLabel: (range) => `Lista de eventos, ${range}`,
  agendaDayHeading: ({ day, month, weekday }) => `${day} ${month}, ${weekday}`,
  agendaEmptyTitle: "Nada en este rango",
  agendaEmptyHint: "Cambia de rango o quita un filtro.",
  jumpToNext: (day) => `Ir al próximo: ${day}`,
  yearLabel: (year) => `Año ${year}`,
  yearTotal: (count) => (count === 1 ? "1 evento en el año" : `${count.toLocaleString("es-MX")} eventos en el año`),
  yearDayLabel: (day, count) => `${day}, ${count === 0 ? "sin eventos" : count === 1 ? "1 evento" : `${count} eventos`}`,
  openMonth: (month) => `Abrir ${month}`,
  densityLegend: "Eventos por día",
  densityRange: (from, to) => (to == null ? `${from} o más` : from === to ? (from === 1 ? "1 evento" : `${from} eventos`) : `${from} a ${to}`),
  resourceFilter: "Filtrar por persona",
  resourceMenu: "Personas",
  resourceAll: "Todas las personas",
  resourceSummary: (count, firstName) => (count === 1 ? firstName : `${count} personas`),
}

export const agendaLabelsEn: AgendaLabels = {
  heading: "Agenda",
  subtitle: "See the day and what comes next.",
  viewLabel: "View",
  dayView: "Day",
  weekView: "Week",
  monthView: "Month",
  previousRange: "Previous range",
  nextRange: "Next range",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  today: "Today",
  allDay: "All day",
  now: "Now",
  ongoing: "In progress",
  emptyTitle: "No events",
  emptyHint: "When there are some, they show on the grid.",
  noMatchesTitle: "No visible events",
  noMatchesHint: "Try another category or person.",
  loadingLabel: "Loading the agenda",
  errorTitle: "The agenda could not be loaded",
  retry: "Retry",
  readOnlyNote: "Read only",
  newEvent: "New event",
  sync: "Sync calendar",
  syncing: "Syncing",
  upcoming: "Upcoming",
  attention: "Attention",
  categories: "Categories",
  showCategory: (label) => `Show ${label}`,
  noUpcoming: "Nothing upcoming",
  noAttention: "Nothing flagged",
  openEvent: (title, when) => `Open ${title}, ${when}`,
  actionsFor: (title) => `Actions for ${title}`,
  moveEarlier: "Move 15 min earlier",
  moveLater: "Move 15 min later",
  previousDay: "Previous day",
  nextDay: "Next day",
  grow: "Extend 15 min",
  shrink: "Shorten 15 min",
  makeAllDay: "Make all day",
  makeTimed: "Give it a time",
  open: "Open",
  detailTab: "Detail",
  participantsTab: "Participants",
  join: "Join meeting",
  openSummary: "Open summary",
  createRoom: "Create room",
  openTask: "Open task",
  openRecord: "Open record",
  confirmed: "Confirmed",
  pending: "Pending",
  declined: "Declined",
  noParticipants: "No participants",
  noDescription: "No description",
  location: "Location",
  announcements: "Agenda announcements",
  moved: (title, when) => `${title} moved to ${when}.`,
  resized: (title, when) => `${title} now ends at ${when}.`,
  created: (when) => `New event at ${when}.`,
  cancelled: "Cancelled.",
  snapped: (when) => `That hour does not exist here. It landed at ${when}.`,
  continuesBefore: "Continues from the previous day",
  continuesAfter: "Continues into the next day",
  beforeHours: "Before the visible hours",
  afterHours: "After the visible hours",
  sidebarLabel: "Agenda sidebar",
  showSidebar: "Show sidebar",
  hideSidebar: "Hide sidebar",
  gridLabel: (range) => `Agenda, ${range}`,
  slotLabel: (day, time) => `${day} at ${time}`,
  more: (count) => `+${count} more`,
  resize: (title) => `Change duration of ${title}`,
  closeDetail: "Close detail",
  participantLine: (name, status) => `${name}, ${status}`,
  shortcuts: "Alt and the arrow keys move the event. Shift and Alt change the duration.",
  miniMonthLabel: "Mini month",
  gapHour: "This hour does not exist in this time zone",
  listLabel: "Week list",
  manage: "Actions",
  edit: "Edit",
  duplicate: "Duplicate",
  remove: "Delete",
  eventMenu: (title) => `Edit, duplicate, or delete ${title}`,
  duplicated: () => "Event duplicated",
  deleted: () => "Event deleted",
  holiday: (title) => `Holiday: ${title}`,
  agendaView: "Agenda",
  yearView: "Year",
  viewShortcuts: { day: "d", week: "w", month: "m", agenda: "a", year: "y" },
  viewShortcutsHint: (pairs) => `Shortcuts: ${pairs.map(([key, view]) => `${key} ${view.toLowerCase()}`).join(" · ")}`,
  viewChanged: (view) => `View: ${view}`,
  agendaListLabel: (range) => `Event list, ${range}`,
  agendaDayHeading: ({ day, month, weekday }) => `${weekday}, ${month} ${day}`,
  agendaEmptyTitle: "Nothing in this range",
  agendaEmptyHint: "Change the range or clear a filter.",
  jumpToNext: (day) => `Jump to next: ${day}`,
  yearLabel: (year) => `Year ${year}`,
  yearTotal: (count) => (count === 1 ? "1 event this year" : `${count.toLocaleString("en-US")} events this year`),
  yearDayLabel: (day, count) => `${day}, ${count === 0 ? "no events" : count === 1 ? "1 event" : `${count} events`}`,
  openMonth: (month) => `Open ${month}`,
  densityLegend: "Events per day",
  densityRange: (from, to) => (to == null ? `${from}+ events` : from === to ? (from === 1 ? "1 event" : `${from} events`) : `${from}–${to} events`),
  resourceFilter: "Filter by person",
  resourceMenu: "People",
  resourceAll: "Everyone",
  resourceSummary: (count, firstName) => (count === 1 ? firstName : `${count} people`),
}

export function resolveAgendaLabels(partial?: Partial<AgendaLabels>): AgendaLabels {
  return { ...agendaLabels, ...partial }
}

export function isAgendaView(value: string): value is AgendaView {
  return (AGENDA_VIEWS as readonly string[]).includes(value)
}

export function participantStatusLabel(status: AgendaParticipantStatus, labels: AgendaLabels) {
  if (status === "confirmed") return labels.confirmed
  if (status === "pending") return labels.pending
  return labels.declined
}

const formatters = new Map<string, Intl.DateTimeFormat>()

function zonedFormatter(timeZone: string) {
  let formatter = formatters.get(timeZone)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
    formatters.set(timeZone, formatter)
  }
  return formatter
}

export function zonedParts(ts: number, timeZone: string): ZonedParts {
  const formatted = zonedFormatter(timeZone).formatToParts(new Date(ts))
  const bag = Object.fromEntries(formatted.map((part) => [part.type, part.value]))
  return {
    year: Number(bag.year),
    month: Number(bag.month),
    day: Number(bag.day),
    hour: Number(bag.hour) % 24,
    minute: Number(bag.minute),
    second: Number(bag.second),
  }
}

export function formatCalendarDate(parts: CalendarParts) {
  const month = String(parts.month).padStart(2, "0")
  const day = String(parts.day).padStart(2, "0")
  return `${String(parts.year).padStart(4, "0")}-${month}-${day}`
}

export function parseCalendarDate(value: string): CalendarParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  const utc = new Date(Date.UTC(year, month - 1, day))
  if (utc.getUTCFullYear() !== year || utc.getUTCMonth() !== month - 1 || utc.getUTCDate() !== day) return null
  return { year, month, day }
}

export function calendarDate(ts: number, timeZone: string) {
  if (!Number.isFinite(ts)) return ""
  const parts = zonedParts(ts, timeZone)
  return formatCalendarDate(parts)
}

function sameCivil(
  ts: number,
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
) {
  const parts = zonedParts(ts, timeZone)
  return (
    parts.year === year &&
    parts.month === month &&
    parts.day === day &&
    parts.hour === hour &&
    parts.minute === minute
  )
}

/**
 * Civil time in `timeZone` to a UTC instant.
 * A repeated hour (fall back) uses the earlier offset.
 * A missing hour (spring forward) snaps forward to the next real minute.
 */
export function zonedDateTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): { instant: number; snapped: boolean } {
  const wall = Date.UTC(year, month - 1, day, hour, minute, 0)
  const rough = wall - timeZoneOffsetMs(timeZone, wall)
  const instant = wall - timeZoneOffsetMs(timeZone, rough)
  if (sameCivil(instant, year, month, day, hour, minute, timeZone)) {
    return { instant, snapped: false }
  }
  const base = Math.floor(rough / 60_000) * 60_000
  for (let delta = -180; delta <= 180; delta += 1) {
    const candidate = base + delta * 60_000
    if (sameCivil(candidate, year, month, day, hour, minute, timeZone)) {
      return { instant: candidate, snapped: false }
    }
  }
  for (let delta = -180; delta <= 180; delta += 1) {
    const candidate = base + delta * 60_000
    const parts = zonedParts(candidate, timeZone)
    if (parts.second !== 0) continue
    const civil = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute)
    if (civil >= wall) return { instant: candidate, snapped: true }
  }
  return { instant, snapped: true }
}

export function zonedDayBounds(iso: string, timeZone: string): { start: number; end: number } | null {
  const parts = parseCalendarDate(iso)
  if (!parts) return null
  const probe = zonedDateTimeToUtc(parts.year, parts.month, parts.day, 12, 0, timeZone).instant
  const start = startOfZonedDay(probe, timeZone)
  return { start, end: addZonedDays(start, 1, timeZone) }
}

export function isGapHour(iso: string, hour: number, timeZone: string) {
  const parts = parseCalendarDate(iso)
  if (!parts || hour < 0 || hour > 23) return false
  const result = zonedDateTimeToUtc(parts.year, parts.month, parts.day, hour, 0, timeZone)
  if (result.snapped) return true
  const back = zonedParts(result.instant, timeZone)
  return back.hour !== hour || back.day !== parts.day || back.month !== parts.month
}

export function instantOnDate(iso: string, minuteOfDay: number, timeZone: string) {
  const parts = parseCalendarDate(iso)
  if (!parts) return { instant: Number.NaN, snapped: false }
  const minute = Math.min(Math.max(minuteOfDay, 0), 24 * 60 - 1)
  return zonedDateTimeToUtc(parts.year, parts.month, parts.day, Math.floor(minute / 60), minute % 60, timeZone)
}

export function clockMinutes(ts: number, timeZone: string) {
  const parts = zonedParts(ts, timeZone)
  return parts.hour * 60 + parts.minute
}

export function addCalendarDays(iso: string, days: number) {
  const parts = parseCalendarDate(iso)
  if (!parts || !Number.isFinite(days)) return iso
  const utc = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + Math.trunc(days)))
  return formatCalendarDate({
    year: utc.getUTCFullYear(),
    month: utc.getUTCMonth() + 1,
    day: utc.getUTCDate(),
  })
}

export function addCalendarMonths(iso: string, months: number) {
  const parts = parseCalendarDate(iso)
  if (!parts || !Number.isFinite(months)) return iso
  const index = parts.year * 12 + (parts.month - 1) + Math.trunc(months)
  const year = Math.floor(index / 12)
  const month = (index % 12) + 1
  const dim = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return formatCalendarDate({ year, month, day: Math.min(parts.day, dim) })
}

export function startOfWeekDate(iso: string, weekStartsOn = DEFAULT_WEEK_STARTS_ON) {
  const parts = parseCalendarDate(iso)
  if (!parts) return iso
  const weekday = new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay()
  const lead = (weekday - weekStartsOn + 7) % 7
  return addCalendarDays(iso, -lead)
}

export function weekdayLabels(locale: string, weekStartsOn = DEFAULT_WEEK_STARTS_ON) {
  const monday = Date.UTC(2026, 0, 5)
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday + ((index + weekStartsOn + 6) % 7) * DAY_MS)
    return new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(day)
  })
}

export function monthGrid(anchor: string, weekStartsOn = DEFAULT_WEEK_STARTS_ON): MonthCell[] {
  const parts = parseCalendarDate(anchor)
  if (!parts) return []
  const first = formatCalendarDate({ year: parts.year, month: parts.month, day: 1 })
  const start = startOfWeekDate(first, weekStartsOn)
  return Array.from({ length: 42 }, (_, index) => {
    const iso = addCalendarDays(start, index)
    const cell = parseCalendarDate(iso)
    return {
      iso,
      inMonth: Boolean(cell && cell.month === parts.month && cell.year === parts.year),
    }
  })
}

export function visibleDates(
  view: AgendaView,
  anchor: string,
  weekStartsOn = DEFAULT_WEEK_STARTS_ON,
  listDays = DEFAULT_AGENDA_LIST_DAYS,
) {
  const parts = parseCalendarDate(anchor)
  if (!parts) return []
  if (view === "day") return [anchor]
  if (view === "agenda") {
    return Array.from({ length: clampListDays(listDays) }, (_, index) => addCalendarDays(anchor, index))
  }
  if (view === "year") {
    const first = formatCalendarDate({ year: parts.year, month: 1, day: 1 })
    const length = isLeapYear(parts.year) ? 366 : 365
    return Array.from({ length }, (_, index) => addCalendarDays(first, index))
  }
  if (view === "week") {
    const start = startOfWeekDate(anchor, weekStartsOn)
    return Array.from({ length: 7 }, (_, index) => addCalendarDays(start, index))
  }
  return monthGrid(anchor, weekStartsOn).map((cell) => cell.iso)
}

export function shiftAnchor(
  view: AgendaView,
  anchor: string,
  direction: -1 | 1,
  weekStartsOn = DEFAULT_WEEK_STARTS_ON,
  listDays = DEFAULT_AGENDA_LIST_DAYS,
) {
  if (view === "day") return addCalendarDays(anchor, direction)
  if (view === "agenda") return addCalendarDays(anchor, direction * clampListDays(listDays))
  if (view === "year") return addCalendarMonths(anchor, direction * 12)
  if (view === "week") return addCalendarDays(startOfWeekDate(anchor, weekStartsOn), direction * 7)
  return addCalendarMonths(anchor, direction)
}

export function formatTimeZoneShort(ts: number, timeZone: string, locale: string) {
  const parts = new Intl.DateTimeFormat(locale, {
    timeZone,
    hour: "2-digit",
    timeZoneName: "shortOffset",
  }).formatToParts(new Date(ts))
  return parts.find((part) => part.type === "timeZoneName")?.value ?? timeZone
}

export function formatClock(ts: number, timeZone: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(ts))
}

export function formatDayHeading(iso: string, locale: string) {
  const parts = parseCalendarDate(iso)
  if (!parts) return { weekday: "", day: "", full: iso }
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day))
  return {
    weekday: new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(date),
    day: new Intl.DateTimeFormat(locale, { day: "numeric", timeZone: "UTC" }).format(date),
    full: new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(date),
  }
}

export function formatRangeLabel(
  view: AgendaView,
  anchor: string,
  locale: string,
  weekStartsOn = DEFAULT_WEEK_STARTS_ON,
  listDays = DEFAULT_AGENDA_LIST_DAYS,
) {
  if (view === "day") return formatDayHeading(anchor, locale).full
  if (view === "year") {
    const parts = parseCalendarDate(anchor)
    if (!parts) return anchor
    return new Intl.DateTimeFormat(locale, { year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(parts.year, 0, 1)))
  }
  if (view === "month") {
    const parts = parseCalendarDate(anchor)
    if (!parts) return anchor
    return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(
      new Date(Date.UTC(parts.year, parts.month - 1, 1)),
    )
  }
  const dates = visibleDates(view === "agenda" ? "agenda" : "week", anchor, weekStartsOn, listDays)
  const start = parseCalendarDate(dates[0] ?? "")
  const end = parseCalendarDate(dates[dates.length - 1] ?? "")
  if (!start || !end) return anchor
  const formatter = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
  const a = new Date(Date.UTC(start.year, start.month - 1, start.day))
  const b = new Date(Date.UTC(end.year, end.month - 1, end.day))
  const withRange = formatter as Intl.DateTimeFormat & { formatRange?: (start: Date, end: Date) => string }
  if (typeof withRange.formatRange === "function") return withRange.formatRange(a, b)
  return `${formatter.format(a)} – ${formatter.format(b)}`
}

export function formatInterval(startsAt: string, endsAt: string, timeZone: string, locale: string, allDay = false) {
  const start = Date.parse(startsAt)
  const end = Date.parse(endsAt)
  if (!Number.isFinite(start) || !Number.isFinite(end)) return ""
  if (allDay) {
    const from = formatDayHeading(calendarDate(start, timeZone), locale).full
    const toDate = calendarDate(end - 1, timeZone)
    const to = formatDayHeading(toDate, locale).full
    return from === to ? from : `${from} – ${to}`
  }
  const sameDay = calendarDate(start, timeZone) === calendarDate(end - 1, timeZone)
  const startClock = formatClock(start, timeZone, locale)
  const endClock = formatClock(end, timeZone, locale)
  if (sameDay) return `${startClock} – ${endClock}`
  return `${formatDayHeading(calendarDate(start, timeZone), locale).day} ${startClock} – ${formatDayHeading(calendarDate(end - 1, timeZone), locale).day} ${endClock}`
}

export function isCategoryVisible(categoryId: string | null | undefined, hiddenCategoryIds: readonly string[]) {
  if (!categoryId) return true
  return !hiddenCategoryIds.includes(categoryId)
}

export function isEventOngoing(event: Pick<AgendaEvent, "startsAt" | "endsAt" | "allDay">, now: number) {
  if (event.allDay) return false
  const start = Date.parse(event.startsAt)
  const end = Date.parse(event.endsAt)
  return Number.isFinite(start) && Number.isFinite(end) && start <= now && now < end
}

export function eventInstants(event: Pick<AgendaEvent, "startsAt" | "endsAt">) {
  const start = Date.parse(event.startsAt)
  const end = Date.parse(event.endsAt)
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null
  return { start, end }
}

export function segmentsForEvent(
  event: Pick<AgendaEvent, "id" | "startsAt" | "endsAt" | "allDay">,
  timeZone: string,
  dates: readonly string[],
): AgendaSegment[] {
  const instants = eventInstants(event)
  if (!instants) return []
  const segments: AgendaSegment[] = []
  for (const date of dates) {
    const bounds = zonedDayBounds(date, timeZone)
    if (!bounds) continue
    if (event.allDay) {
      if (instants.start < bounds.end && instants.end > bounds.start) {
        segments.push({
          eventId: event.id,
          date,
          startMinute: 0,
          endMinute: 24 * 60,
          allDay: true,
          continuesBefore: instants.start < bounds.start,
          continuesAfter: instants.end > bounds.end,
        })
      }
      continue
    }
    const sliceStart = Math.max(instants.start, bounds.start)
    const sliceEnd = Math.min(instants.end, bounds.end)
    if (sliceEnd <= sliceStart) continue
    const startParts = zonedParts(sliceStart, timeZone)
    const endMinute =
      sliceEnd === bounds.end ? 24 * 60 : clockMinutes(sliceEnd, timeZone) || 24 * 60
    segments.push({
      eventId: event.id,
      date,
      startMinute: startParts.hour * 60 + startParts.minute,
      endMinute: Math.max(endMinute, startParts.hour * 60 + startParts.minute + 1),
      allDay: false,
      continuesBefore: instants.start < bounds.start,
      continuesAfter: instants.end > bounds.end,
    })
  }
  return segments
}

export function placeOverlaps(items: readonly { id: string; start: number; end: number }[]) {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.end - a.end || a.id.localeCompare(b.id))
  const placement = new Map<string, OverlapPlacement>()
  let cluster: { id: string; column: number }[] = []
  let columnEnds: number[] = []
  let clusterEnd = -Infinity

  function closeCluster() {
    const columns = cluster.reduce((max, item) => Math.max(max, item.column + 1), 1)
    for (const item of cluster) placement.set(item.id, { column: item.column, columns })
    cluster = []
    columnEnds = []
    clusterEnd = -Infinity
  }

  for (const item of sorted) {
    if (cluster.length && item.start >= clusterEnd) closeCluster()
    let column = columnEnds.findIndex((end) => end <= item.start)
    if (column < 0) {
      column = columnEnds.length
      columnEnds.push(item.end)
    } else {
      columnEnds[column] = item.end
    }
    cluster.push({ id: item.id, column })
    clusterEnd = Math.max(clusterEnd, item.end)
  }
  if (cluster.length) closeCluster()
  return placement
}

export function outsideWindow(segment: AgendaSegment, hourStart: number, hourEnd: number): "before" | "after" | null {
  if (segment.allDay) return null
  if (segment.endMinute <= hourStart * 60) return "before"
  if (segment.startMinute >= hourEnd * 60) return "after"
  return null
}

export function layoutTimedSegments(
  segments: readonly AgendaSegment[],
  hourStart: number,
  hourEnd: number,
): EventBox[] {
  const windowStart = hourStart * 60
  const windowEnd = hourEnd * 60
  const span = Math.max(windowEnd - windowStart, 1)
  const byDate = new Map<string, AgendaSegment[]>()
  for (const segment of segments) {
    if (segment.allDay || outsideWindow(segment, hourStart, hourEnd)) continue
    const list = byDate.get(segment.date) ?? []
    list.push(segment)
    byDate.set(segment.date, list)
  }
  const boxes: EventBox[] = []
  for (const [date, list] of byDate) {
    const clipped = list
      .map((segment) => ({
        ...segment,
        start: Math.max(segment.startMinute, windowStart),
        end: Math.min(segment.endMinute, windowEnd),
      }))
      .filter((segment) => segment.end > segment.start)
    const placement = placeOverlaps(clipped.map((segment) => ({ id: segment.eventId, start: segment.start, end: segment.end })))
    for (const segment of clipped) {
      const place = placement.get(segment.eventId) ?? { column: 0, columns: 1 }
      boxes.push({
        eventId: segment.eventId,
        date,
        top: (segment.start - windowStart) / span,
        height: (segment.end - segment.start) / span,
        inlineStart: place.column / place.columns,
        inlineSize: 1 / place.columns,
        continuesBefore: segment.continuesBefore || segment.startMinute < windowStart,
        continuesAfter: segment.continuesAfter || segment.endMinute > windowEnd,
        column: place.column,
        columns: place.columns,
      })
    }
  }
  return boxes
}

export function shiftClock(event: Pick<AgendaEvent, "startsAt" | "endsAt" | "allDay">, deltaMinutes: number, timeZone: string): AgendaMove & { snapped: boolean } {
  const instants = eventInstants(event)
  if (!instants) {
    return { startsAt: event.startsAt, endsAt: event.endsAt, allDay: event.allDay, snapped: false }
  }
  const duration = instants.end - instants.start
  const parts = zonedParts(instants.start, timeZone)
  let total = parts.hour * 60 + parts.minute + Math.trunc(deltaMinutes)
  let date = calendarDate(instants.start, timeZone)
  while (total < 0) {
    total += 24 * 60
    date = addCalendarDays(date, -1)
  }
  while (total >= 24 * 60) {
    total -= 24 * 60
    date = addCalendarDays(date, 1)
  }
  const next = instantOnDate(date, total, timeZone)
  return {
    startsAt: new Date(next.instant).toISOString(),
    endsAt: new Date(next.instant + duration).toISOString(),
    allDay: false,
    snapped: next.snapped,
  }
}

export function shiftEventByDays(
  event: Pick<AgendaEvent, "startsAt" | "endsAt" | "allDay">,
  days: number,
  timeZone: string,
): AgendaMove & { snapped: boolean } {
  const instants = eventInstants(event)
  if (!instants) {
    return { startsAt: event.startsAt, endsAt: event.endsAt, allDay: event.allDay, snapped: false }
  }
  if (event.allDay) {
    const startDate = addCalendarDays(calendarDate(instants.start, timeZone), days)
    const endDate = addCalendarDays(calendarDate(instants.end, timeZone), days)
    const start = zonedDayBounds(startDate, timeZone)
    const end = zonedDayBounds(endDate, timeZone)
    if (!start || !end) return { startsAt: event.startsAt, endsAt: event.endsAt, allDay: true, snapped: false }
    return {
      startsAt: new Date(start.start).toISOString(),
      endsAt: new Date(end.start).toISOString(),
      allDay: true,
      snapped: false,
    }
  }
  const startParts = zonedParts(instants.start, timeZone)
  const startDate = addCalendarDays(calendarDate(instants.start, timeZone), days)
  const moved = instantOnDate(startDate, startParts.hour * 60 + startParts.minute, timeZone)
  const duration = instants.end - instants.start
  return {
    startsAt: new Date(moved.instant).toISOString(),
    endsAt: new Date(moved.instant + duration).toISOString(),
    allDay: false,
    snapped: moved.snapped,
  }
}

export function resizeEventEnd(
  event: Pick<AgendaEvent, "startsAt" | "endsAt" | "allDay">,
  deltaMinutes: number,
  minMinutes: number,
  timeZone: string,
): AgendaMove & { snapped: boolean } {
  const instants = eventInstants(event)
  if (!instants) {
    return { startsAt: event.startsAt, endsAt: event.endsAt, allDay: event.allDay, snapped: false }
  }
  const parts = zonedParts(instants.end, timeZone)
  let total = parts.hour * 60 + parts.minute + Math.trunc(deltaMinutes)
  let date = calendarDate(instants.end, timeZone)
  while (total < 0) {
    total += 24 * 60
    date = addCalendarDays(date, -1)
  }
  while (total >= 24 * 60) {
    total -= 24 * 60
    date = addCalendarDays(date, 1)
  }
  const next = instantOnDate(date, total, timeZone)
  const min = instants.start + Math.max(1, minMinutes) * 60_000
  return {
    startsAt: new Date(instants.start).toISOString(),
    endsAt: new Date(Math.max(next.instant, min)).toISOString(),
    allDay: Boolean(event.allDay),
    snapped: next.snapped,
  }
}

export function allDayMove(event: Pick<AgendaEvent, "startsAt" | "endsAt">, timeZone: string, allDay: boolean): AgendaMove {
  const instants = eventInstants(event)
  if (!instants) return { startsAt: event.startsAt, endsAt: event.endsAt, allDay }
  const date = calendarDate(instants.start, timeZone)
  if (allDay) {
    const bounds = zonedDayBounds(date, timeZone)
    const next = zonedDayBounds(addCalendarDays(date, 1), timeZone)
    if (!bounds || !next) return { startsAt: event.startsAt, endsAt: event.endsAt, allDay: true }
    return { startsAt: new Date(bounds.start).toISOString(), endsAt: new Date(next.start).toISOString(), allDay: true }
  }
  const start = instantOnDate(date, 9 * 60, timeZone)
  return {
    startsAt: new Date(start.instant).toISOString(),
    endsAt: new Date(start.instant + 60 * 60_000).toISOString(),
    allDay: false,
  }
}

export function moveToDateKeepingClock(
  event: Pick<AgendaEvent, "startsAt" | "endsAt" | "allDay">,
  targetDate: string,
  timeZone: string,
): AgendaMove & { snapped: boolean } {
  const instants = eventInstants(event)
  if (!instants || !parseCalendarDate(targetDate)) {
    return { startsAt: event.startsAt, endsAt: event.endsAt, allDay: event.allDay, snapped: false }
  }
  const current = calendarDate(instants.start, timeZone)
  const from = Date.UTC(
    Number(current.slice(0, 4)),
    Number(current.slice(5, 7)) - 1,
    Number(current.slice(8, 10)),
  )
  const toParts = parseCalendarDate(targetDate)!
  const to = Date.UTC(toParts.year, toParts.month - 1, toParts.day)
  const days = Math.round((to - from) / DAY_MS)
  return shiftEventByDays(event, days, timeZone)
}

export function defaultDraft(anchor: string, timeZone: string, minuteOfDay = 9 * 60, durationMinutes = 60): AgendaEventDraft {
  const start = instantOnDate(anchor, minuteOfDay, timeZone)
  const safe = Number.isFinite(start.instant) ? start.instant : Date.parse(`${anchor}T09:00:00.000Z`)
  return {
    startsAt: new Date(safe).toISOString(),
    endsAt: new Date(safe + durationMinutes * 60_000).toISOString(),
    allDay: false,
  }
}

export function upcomingEvents<TMeta>(
  events: readonly AgendaEvent<TMeta>[],
  now: number,
  hiddenCategoryIds: readonly string[],
  limit = 4,
) {
  return events
    .filter((event) => {
      if (!isCategoryVisible(event.categoryId, hiddenCategoryIds) || event.attention) return false
      const start = Date.parse(event.startsAt)
      return Number.isFinite(start) && start >= now
    })
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
    .slice(0, limit)
}

export function attentionEvents<TMeta>(
  events: readonly AgendaEvent<TMeta>[],
  now: number,
  hiddenCategoryIds: readonly string[],
) {
  return events
    .filter((event) => {
      if (!event.attention || !isCategoryVisible(event.categoryId, hiddenCategoryIds)) return false
      const end = Date.parse(event.endsAt)
      return Number.isFinite(end) && end > now
    })
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
}

function clampListDays(days: number) {
  if (!Number.isFinite(days)) return DEFAULT_AGENDA_LIST_DAYS
  return Math.min(Math.max(Math.trunc(days), 1), 366)
}

function isLeapYear(year: number) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

/** Longest span walked for one event. Longer events count on their first 400 days only. */
const MAX_EVENT_DAYS = 400

/**
 * Every calendar day in `timeZone` the event touches. The end is exclusive,
 * so a meeting that ends at midnight does not spill into the next day.
 */
export function eventDates(event: Pick<AgendaEvent, "startsAt" | "endsAt">, timeZone: string) {
  const instants = eventInstants(event)
  if (!instants) return []
  const first = calendarDate(instants.start, timeZone)
  const last = calendarDate(instants.end - 1, timeZone)
  const dates: string[] = []
  let cursor = first
  while (cursor <= last && dates.length < MAX_EVENT_DAYS) {
    dates.push(cursor)
    cursor = addCalendarDays(cursor, 1)
  }
  return dates
}

export type AgendaDayItem<TMeta = Record<string, unknown>> = {
  event: AgendaEvent<TMeta>
  continuesBefore: boolean
  continuesAfter: boolean
}

export type AgendaDayGroup<TMeta = Record<string, unknown>> = {
  date: string
  items: AgendaDayItem<TMeta>[]
}

/**
 * Chronological groups for the agenda list. Days without events are skipped.
 * All-day events lead each day, then by start, then by title.
 */
export function groupEventsByDay<TMeta>(
  events: readonly AgendaEvent<TMeta>[],
  dates: readonly string[],
  timeZone: string,
): AgendaDayGroup<TMeta>[] {
  const wanted = new Set(dates)
  const byDate = new Map<string, AgendaDayItem<TMeta>[]>()
  for (const event of events) {
    const span = eventDates(event, timeZone)
    span.forEach((date, index) => {
      if (!wanted.has(date)) return
      const list = byDate.get(date) ?? []
      list.push({ event, continuesBefore: index > 0, continuesAfter: index < span.length - 1 })
      byDate.set(date, list)
    })
  }
  return dates
    .filter((date) => byDate.has(date))
    .map((date) => ({
      date,
      items: byDate.get(date)!.sort((a, b) => {
        const allDay = Number(Boolean(b.event.allDay)) - Number(Boolean(a.event.allDay))
        if (allDay !== 0) return allDay
        return Date.parse(a.event.startsAt) - Date.parse(b.event.startsAt) || a.event.title.localeCompare(b.event.title)
      }),
    }))
}

/** Events per calendar day in `timeZone`. Days without events are absent. */
export function eventCountsByDate(events: readonly Pick<AgendaEvent, "startsAt" | "endsAt">[], timeZone: string) {
  const counts = new Map<string, number>()
  for (const event of events) {
    for (const date of eventDates(event, timeZone)) counts.set(date, (counts.get(date) ?? 0) + 1)
  }
  return counts
}

/** 0 for a free day, then 1 to 3 by the two upper bounds. */
export function densityLevel(count: number, bounds: readonly [number, number] = DEFAULT_DENSITY_BOUNDS): AgendaDensityLevel {
  if (!Number.isFinite(count) || count <= 0) return 0
  if (count <= bounds[0]) return 1
  if (count <= bounds[1]) return 2
  return 3
}

/** First calendar day on or after `from` that has an event. */
export function nextEventDate(
  events: readonly Pick<AgendaEvent, "startsAt" | "endsAt">[],
  from: string,
  timeZone: string,
) {
  let best: string | null = null
  for (const event of events) {
    const hit = eventDates(event, timeZone).find((date) => date >= from)
    if (hit && (best == null || hit < best)) best = hit
  }
  return best
}

/** Day heading for the list, built by `labels.agendaDayHeading`. Uppercase is left to CSS. */
export function formatAgendaDay(iso: string, locale: string, labels: Pick<AgendaLabels, "agendaDayHeading">) {
  const parts = parseCalendarDate(iso)
  if (!parts) return iso
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day))
  const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(date)
  return labels.agendaDayHeading({
    day: format({ day: "numeric" }),
    month: format({ month: "short" }).replace(/\.$/, ""),
    weekday: format({ weekday: "long" }),
  })
}

/**
 * Empty selection shows everything. Otherwise an event shows when it matches any selected id:
 * through `matcher` when the host passes one, else `resourceIds` or a participant id.
 */
export function matchesResources<TMeta>(
  event: AgendaEvent<TMeta>,
  selectedIds: readonly string[],
  matcher?: (event: AgendaEvent<TMeta>, resourceId: string) => boolean,
) {
  if (selectedIds.length === 0) return true
  return selectedIds.some((id) => {
    if (matcher) return matcher(event, id)
    return Boolean(event.resourceIds?.includes(id) || event.participants?.some((participant) => participant.id === id))
  })
}

const NON_TEXT_INPUTS = new Set(["button", "checkbox", "color", "file", "hidden", "image", "radio", "range", "reset", "submit"])

const TYPING_ROLES = '[role="textbox"],[role="searchbox"],[role="combobox"],[role="spinbutton"]'

/** True when a key press should type, not trigger a shortcut. */
export function isTypingTarget(target: EventTarget | null) {
  if (typeof Element === "undefined" || !(target instanceof Element)) return false
  if (target instanceof HTMLInputElement) return !NON_TEXT_INPUTS.has(target.type)
  if (target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return true
  if (target.closest('[contenteditable]:not([contenteditable="false"])')) return true
  return Boolean(target.closest(TYPING_ROLES))
}

const OVERLAY_ROLES = '[role="menu"],[role="menubar"],[role="listbox"],[role="dialog"],[role="alertdialog"]'

/** True when the key press comes from a menu or dialog that does not contain `host`. Menus use letters for typeahead. */
export function isOverlayTarget(target: EventTarget | null, host?: Element | null) {
  if (typeof Element === "undefined" || !(target instanceof Element)) return false
  const overlay = target.closest(OVERLAY_ROLES)
  return Boolean(overlay && !(host && overlay.contains(host)))
}

export type AgendaShortcutEvent = {
  key: string
  altKey: boolean
  ctrlKey: boolean
  metaKey: boolean
  shiftKey: boolean
  isComposing?: boolean
  repeat?: boolean
  target: EventTarget | null
}

/** The view a plain letter selects, or null. Any modifier, IME composition, key repeat, or typing target returns null. */
export function viewForShortcut(
  event: AgendaShortcutEvent,
  shortcuts: Record<AgendaView, string>,
  views: readonly AgendaView[],
): AgendaView | null {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing || event.repeat) return null
  if (event.key.length !== 1 || isTypingTarget(event.target)) return null
  const key = event.key.toLowerCase()
  return views.find((view) => shortcuts[view]?.toLowerCase() === key) ?? null
}
