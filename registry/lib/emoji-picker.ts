/**
 * Search, skin tone, and recents helpers for emoji-picker.
 * Catalog records come from registry/lib/emoji-data.ts (emojibase-data, MIT).
 */

import { EMOJI_DATA, type EmojiGroupId, type EmojiLocale, type EmojiRecord } from "@/registry/retana/lib/emoji-data"

export type { EmojiGroupId, EmojiLocale, EmojiRecord }

export type EmojiCategoryId = "recents" | EmojiGroupId

export type EmojiSkinTone = 0 | 1 | 2 | 3 | 4 | 5

export type EmojiPickerStatus = "ready" | "loading" | "error" | "empty"

export const EMOJI_GROUP_IDS: EmojiGroupId[] = [
  "smileys",
  "people",
  "nature",
  "food",
  "travel",
  "activities",
  "objects",
  "symbols",
  "flags",
]

export const EMOJI_CATEGORY_IDS: EmojiCategoryId[] = ["recents", ...EMOJI_GROUP_IDS]

export const EMOJI_SKIN_TONES: EmojiSkinTone[] = [0, 1, 2, 3, 4, 5]

export const EMOJI_SKIN_GLYPHS: Record<EmojiSkinTone, string> = {
  0: "👋",
  1: "👋🏻",
  2: "👋🏼",
  3: "👋🏽",
  4: "👋🏾",
  5: "👋🏿",
}

export const DEFAULT_REACTION_EMOJIS = ["👍", "❤️", "😂", "🎉", "🙏"]

const RECENTS_LIMIT = 32

export function foldEmojiText(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim()
}

export function emojiLabel(record: EmojiRecord, locale: EmojiLocale) {
  return record.label[locale]
}

export function applySkinTone(record: EmojiRecord, tone: EmojiSkinTone) {
  if (tone === 0 || !record.skins) return record.emoji
  return record.skins[tone - 1] ?? record.emoji
}

export function findEmojiRecord(emoji: string, data: readonly EmojiRecord[] = EMOJI_DATA) {
  for (const record of data) {
    if (record.emoji === emoji) return record
    if (record.skins?.includes(emoji)) return record
  }
  return undefined
}

export function emojiMatches(record: EmojiRecord, query: string, locale: EmojiLocale) {
  const needle = foldEmojiText(query)
  if (!needle) return true
  if (foldEmojiText(record.emoji).includes(needle)) return true
  if (foldEmojiText(record.label[locale]).includes(needle)) return true
  if (foldEmojiText(record.label[locale === "en" ? "es-MX" : "en"]).includes(needle)) return true
  const tags = [...record.tags[locale], ...record.tags[locale === "en" ? "es-MX" : "en"]]
  return tags.some((tag) => foldEmojiText(tag).includes(needle))
}

export function searchEmojis(
  query: string,
  locale: EmojiLocale,
  data: readonly EmojiRecord[] = EMOJI_DATA,
) {
  const needle = foldEmojiText(query)
  if (!needle) return [...data]
  return data.filter((record) => emojiMatches(record, needle, locale))
}

export function emojisInGroup(group: EmojiGroupId, data: readonly EmojiRecord[] = EMOJI_DATA) {
  return data.filter((record) => record.group === group)
}

export function resolveRecentRecords(
  recents: readonly string[],
  data: readonly EmojiRecord[] = EMOJI_DATA,
) {
  const seen = new Set<string>()
  const records: EmojiRecord[] = []
  for (const emoji of recents) {
    const record = findEmojiRecord(emoji, data)
    if (!record || seen.has(record.hexcode)) continue
    seen.add(record.hexcode)
    records.push(record)
  }
  return records
}

export function pushRecent(recents: readonly string[], emoji: string, limit = RECENTS_LIMIT) {
  return [emoji, ...recents.filter((item) => item !== emoji)].slice(0, limit)
}

export function clampSkinTone(value: number): EmojiSkinTone {
  if (value <= 0) return 0
  if (value >= 5) return 5
  return value as EmojiSkinTone
}

export type GridPoint = { row: number; col: number }

export function gridSize(count: number, columns: number) {
  const cols = Math.max(1, columns)
  const rows = Math.max(1, Math.ceil(count / cols) || 1)
  return { rows, cols }
}

export function indexFromPoint(point: GridPoint, columns: number, count: number) {
  const index = point.row * columns + point.col
  if (index < 0) return 0
  if (index >= count) return Math.max(0, count - 1)
  return index
}

export function pointFromIndex(index: number, columns: number): GridPoint {
  const cols = Math.max(1, columns)
  return { row: Math.floor(index / cols), col: index % cols }
}

export function moveGridIndex(
  index: number,
  key: string,
  count: number,
  columns: number,
  options?: { ctrl?: boolean },
) {
  if (count <= 0) return 0
  const cols = Math.max(1, columns)
  const current = Math.min(Math.max(index, 0), count - 1)
  const point = pointFromIndex(current, cols)
  const last = count - 1

  if (key === "ArrowRight") return Math.min(last, current + 1)
  if (key === "ArrowLeft") return Math.max(0, current - 1)
  if (key === "ArrowDown") {
    const next = current + cols
    return next <= last ? next : current
  }
  if (key === "ArrowUp") {
    const next = current - cols
    return next >= 0 ? next : current
  }
  if (key === "Home") {
    if (options?.ctrl) return 0
    return point.row * cols
  }
  if (key === "End") {
    if (options?.ctrl) return last
    const rowEnd = Math.min(last, point.row * cols + cols - 1)
    return rowEnd
  }
  if (key === "PageDown") {
    const next = Math.min(last, current + cols * 3)
    return next
  }
  if (key === "PageUp") {
    return Math.max(0, current - cols * 3)
  }
  return current
}

export type EmojiPickerLabels = {
  picker: string
  search: string
  searchPlaceholder: string
  categories: string
  recents: string
  smileys: string
  people: string
  nature: string
  food: string
  travel: string
  activities: string
  objects: string
  symbols: string
  flags: string
  grid: string
  empty: string
  emptyRecents: string
  noResults: string
  loading: string
  error: string
  retry: string
  skinTone: string
  skinDefault: string
  skinLight: string
  skinMediumLight: string
  skinMedium: string
  skinMediumDark: string
  skinDark: string
  openPicker: string
  addReaction: string
  reactions: string
  close: string
  results: (count: number) => string
}

export const emojiPickerLabels: EmojiPickerLabels = {
  picker: "Selector de emojis",
  search: "Buscar emojis",
  searchPlaceholder: "Buscar emojis",
  categories: "Categorías de emojis",
  recents: "Recientes",
  smileys: "Caras y emociones",
  people: "Personas",
  nature: "Naturaleza",
  food: "Comida",
  travel: "Viajes",
  activities: "Actividades",
  objects: "Objetos",
  symbols: "Símbolos",
  flags: "Banderas",
  grid: "Emojis",
  empty: "No hay emojis para mostrar.",
  emptyRecents: "Aún no hay emojis recientes.",
  noResults: "Ningún emoji coincide con la búsqueda.",
  loading: "Cargando emojis…",
  error: "No se pudieron cargar los emojis.",
  retry: "Reintentar",
  skinTone: "Tono de piel",
  skinDefault: "Tono predeterminado",
  skinLight: "Tono claro",
  skinMediumLight: "Tono medio claro",
  skinMedium: "Tono medio",
  skinMediumDark: "Tono medio oscuro",
  skinDark: "Tono oscuro",
  openPicker: "Abrir selector de emojis",
  addReaction: "Agregar reacción",
  reactions: "Reacciones rápidas",
  close: "Cerrar",
  results: (count) => (count === 1 ? "1 resultado" : `${count.toLocaleString("es-MX")} resultados`),
}

export const emojiPickerLabelsEn: EmojiPickerLabels = {
  picker: "Emoji picker",
  search: "Search emojis",
  searchPlaceholder: "Search emojis",
  categories: "Emoji categories",
  recents: "Recent",
  smileys: "Smileys and emotion",
  people: "People",
  nature: "Nature",
  food: "Food",
  travel: "Travel",
  activities: "Activities",
  objects: "Objects",
  symbols: "Symbols",
  flags: "Flags",
  grid: "Emojis",
  empty: "There are no emojis to show.",
  emptyRecents: "No recent emojis yet.",
  noResults: "No emojis match this search.",
  loading: "Loading emojis…",
  error: "Could not load emojis.",
  retry: "Try again",
  skinTone: "Skin tone",
  skinDefault: "Default tone",
  skinLight: "Light skin tone",
  skinMediumLight: "Medium-light skin tone",
  skinMedium: "Medium skin tone",
  skinMediumDark: "Medium-dark skin tone",
  skinDark: "Dark skin tone",
  openPicker: "Open emoji picker",
  addReaction: "Add reaction",
  reactions: "Quick reactions",
  close: "Close",
  results: (count) => (count === 1 ? "1 result" : `${count.toLocaleString("en-US")} results`),
}

export function resolveEmojiPickerLabels(
  locale: EmojiLocale,
  override?: Partial<EmojiPickerLabels>,
): EmojiPickerLabels {
  const base = locale === "en" ? emojiPickerLabelsEn : emojiPickerLabels
  return override ? { ...base, ...override } : base
}

export function categoryLabel(id: EmojiCategoryId, labels: EmojiPickerLabels) {
  return labels[id]
}

export function skinToneLabel(tone: EmojiSkinTone, labels: EmojiPickerLabels) {
  if (tone === 1) return labels.skinLight
  if (tone === 2) return labels.skinMediumLight
  if (tone === 3) return labels.skinMedium
  if (tone === 4) return labels.skinMediumDark
  if (tone === 5) return labels.skinDark
  return labels.skinDefault
}
