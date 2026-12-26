"use client"

/**
 * Clean-room emoji picker. Behavior only: searchable catalog, categories,
 * recents, skin tones, APG grid keyboard, and a compact reaction bar.
 * Catalog labels come from local emojibase-data (MIT). No remote fetch.
 * Host shadcn tokens only. onSelect receives the emoji string.
 */

import * as React from "react"
import {
  Apple,
  Clock,
  Flag,
  Hash,
  Lightbulb,
  PawPrint,
  Plane,
  Plus,
  Search,
  Smile,
  Trophy,
  User,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { EMOJI_DATA, type EmojiRecord } from "@/registry/retana/lib/emoji-data"
import {
  DEFAULT_REACTION_EMOJIS,
  EMOJI_CATEGORY_IDS,
  EMOJI_SKIN_GLYPHS,
  EMOJI_SKIN_TONES,
  applySkinTone,
  categoryLabel,
  emojiLabel,
  emojisInGroup,
  findEmojiRecord,
  moveGridIndex,
  pushRecent,
  resolveEmojiPickerLabels,
  resolveRecentRecords,
  searchEmojis,
  skinToneLabel,
  type EmojiCategoryId,
  type EmojiLocale,
  type EmojiPickerLabels,
  type EmojiPickerStatus,
  type EmojiSkinTone,
} from "@/registry/retana/lib/emoji-picker"

export type {
  EmojiCategoryId,
  EmojiLocale,
  EmojiPickerLabels,
  EmojiPickerStatus,
  EmojiSkinTone,
}
export {
  DEFAULT_REACTION_EMOJIS,
  emojiPickerLabels,
  emojiPickerLabelsEn,
} from "@/registry/retana/lib/emoji-picker"

export type EmojiSelectDetail = {
  emoji: string
  hexcode: string
  label: string
  skinTone: EmojiSkinTone
}

export type EmojiPickerClassNames = {
  root?: string
  search?: string
  categories?: string
  grid?: string
  cell?: string
  tones?: string
  status?: string
}

export type EmojiPickerProps = {
  locale?: EmojiLocale
  status?: EmojiPickerStatus
  data?: readonly EmojiRecord[]
  recents?: string[]
  defaultRecents?: string[]
  onRecentsChange?: (recents: string[]) => void
  skinTone?: EmojiSkinTone
  defaultSkinTone?: EmojiSkinTone
  onSkinToneChange?: (tone: EmojiSkinTone) => void
  query?: string
  defaultQuery?: string
  onQueryChange?: (query: string) => void
  category?: EmojiCategoryId
  defaultCategory?: EmojiCategoryId
  onCategoryChange?: (category: EmojiCategoryId) => void
  onSelect?: (emoji: string, detail: EmojiSelectDetail) => void
  onRetry?: () => void
  persistKey?: string
  columns?: number
  disabled?: boolean
  labels?: Partial<EmojiPickerLabels>
  className?: string
  classNames?: EmojiPickerClassNames
}

const CATEGORY_ICONS: Record<EmojiCategoryId, React.ComponentType<{ className?: string }>> = {
  recents: Clock,
  smileys: Smile,
  people: User,
  nature: PawPrint,
  food: Apple,
  travel: Plane,
  activities: Trophy,
  objects: Lightbulb,
  symbols: Hash,
  flags: Flag,
}

function readStored(key: string | undefined) {
  if (!key || typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as { recents?: string[]; skinTone?: EmojiSkinTone }
  } catch {
    return null
  }
}

function writeStored(key: string | undefined, value: { recents: string[]; skinTone: EmojiSkinTone }) {
  if (!key || typeof window === "undefined") return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* quota or private mode */
  }
}

function useControllable<T>(controlled: T | undefined, fallback: T, onChange?: (value: T) => void) {
  const [uncontrolled, setUncontrolled] = React.useState(fallback)
  const value = controlled ?? uncontrolled
  const setValue = React.useCallback(
    (next: T) => {
      if (controlled === undefined) setUncontrolled(next)
      onChange?.(next)
    },
    [controlled, onChange],
  )
  return [value, setValue] as const
}

export function EmojiPicker({
  locale = "es-MX",
  status = "ready",
  data = EMOJI_DATA,
  recents: recentsProp,
  defaultRecents = [],
  onRecentsChange,
  skinTone: skinToneProp,
  defaultSkinTone = 0,
  onSkinToneChange,
  query: queryProp,
  defaultQuery = "",
  onQueryChange,
  category: categoryProp,
  defaultCategory = "smileys",
  onCategoryChange,
  onSelect,
  onRetry,
  persistKey,
  columns = 8,
  disabled = false,
  labels: labelsProp,
  className,
  classNames,
}: EmojiPickerProps) {
  const labels = resolveEmojiPickerLabels(locale, labelsProp)
  const stored = React.useMemo(() => readStored(persistKey), [persistKey])
  const [recents, setRecents] = useControllable(recentsProp, stored?.recents ?? defaultRecents, onRecentsChange)
  const [skinTone, setSkinTone] = useControllable(skinToneProp, stored?.skinTone ?? defaultSkinTone, onSkinToneChange)
  const [query, setQuery] = useControllable(queryProp, defaultQuery, onQueryChange)
  const [category, setCategory] = useControllable(categoryProp, defaultCategory, onCategoryChange)
  const gridRef = React.useRef<HTMLDivElement>(null)
  const searchId = React.useId()
  const cols = Math.max(4, Math.min(columns, 10))
  const viewKey = `${status}:${category}:${query}`
  const [cursor, setCursor] = React.useState({ key: viewKey, index: 0 })
  if (cursor.key !== viewKey) {
    setCursor({ key: viewKey, index: 0 })
  }
  const activeIndex = cursor.key === viewKey ? cursor.index : 0
  const setActiveIndex = (index: number) => setCursor({ key: viewKey, index })

  React.useEffect(() => {
    writeStored(persistKey, { recents, skinTone })
  }, [persistKey, recents, skinTone])

  const searching = query.trim().length > 0
  const visible = React.useMemo(() => {
    if (status !== "ready") return [] as EmojiRecord[]
    if (searching) return searchEmojis(query, locale, data)
    if (category === "recents") return resolveRecentRecords(recents, data)
    return emojisInGroup(category, data)
  }, [status, searching, query, locale, data, category, recents])

  const safeIndex = visible.length === 0 ? 0 : Math.min(activeIndex, visible.length - 1)

  function selectRecord(record: EmojiRecord) {
    if (disabled) return
    const emoji = applySkinTone(record, skinTone)
    const nextRecents = pushRecent(recents, emoji)
    setRecents(nextRecents)
    onSelect?.(emoji, {
      emoji,
      hexcode: record.hexcode,
      label: emojiLabel(record, locale),
      skinTone,
    })
  }

  function onGridKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (visible.length === 0) return
    const key = event.key
    if (key === "Enter" || key === " ") {
      event.preventDefault()
      const record = visible[safeIndex]
      if (record) selectRecord(record)
      return
    }
    if (
      key === "ArrowRight" ||
      key === "ArrowLeft" ||
      key === "ArrowDown" ||
      key === "ArrowUp" ||
      key === "Home" ||
      key === "End" ||
      key === "PageDown" ||
      key === "PageUp"
    ) {
      event.preventDefault()
      const next = moveGridIndex(safeIndex, key, visible.length, cols, { ctrl: event.ctrlKey || event.metaKey })
      setActiveIndex(next)
      const cell = gridRef.current?.querySelector<HTMLElement>(`[data-emoji-index="${next}"]`)
      cell?.focus()
    }
  }

  const rows: EmojiRecord[][] = []
  for (let index = 0; index < visible.length; index += cols) {
    rows.push(visible.slice(index, index + cols))
  }

  let body: React.ReactNode
  if (status === "loading") {
    body = (
      <div className={cn("grid gap-2", classNames?.status)} role="status" aria-live="polite" aria-busy="true">
        <p className="text-sm text-muted-foreground">{labels.loading}</p>
        <div className="grid grid-cols-8 gap-1" aria-hidden="true">
          {Array.from({ length: 16 }, (_, index) => (
            <div key={index} className="size-9 rounded-md bg-muted" />
          ))}
        </div>
      </div>
    )
  } else if (status === "error") {
    body = (
      <div className={cn("flex flex-col items-start gap-3", classNames?.status)} role="alert">
        <p className="text-sm text-foreground">{labels.error}</p>
        {onRetry ? (
          <Button type="button" size="sm" variant="outline" onClick={onRetry} disabled={disabled}>
            {labels.retry}
          </Button>
        ) : null}
      </div>
    )
  } else if (status === "empty" || data.length === 0) {
    body = (
      <p className={cn("text-sm text-muted-foreground", classNames?.status)} role="status">
        {labels.empty}
      </p>
    )
  } else if (searching && visible.length === 0) {
    body = (
      <p className={cn("text-sm text-muted-foreground", classNames?.status)} role="status">
        {labels.noResults}
      </p>
    )
  } else if (!searching && category === "recents" && visible.length === 0) {
    body = (
      <p className={cn("text-sm text-muted-foreground", classNames?.status)} role="status">
        {labels.emptyRecents}
      </p>
    )
  } else {
    body = (
      <div
        ref={gridRef}
        role="grid"
        aria-label={searching ? labels.results(visible.length) : labels.grid}
        aria-colcount={cols}
        aria-rowcount={Math.max(rows.length, 1)}
        className={cn("max-h-64 overflow-y-auto overflow-x-hidden outline-none", classNames?.grid)}
        onKeyDown={onGridKeyDown}
      >
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} role="row" aria-rowindex={rowIndex + 1} className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {row.map((record, colIndex) => {
              const index = rowIndex * cols + colIndex
              const emoji = applySkinTone(record, skinTone)
              const name = emojiLabel(record, locale)
              const selected = index === safeIndex
              return (
                <button
                  key={record.hexcode}
                  type="button"
                  role="gridcell"
                  data-emoji-index={index}
                  tabIndex={selected ? 0 : -1}
                  aria-colindex={colIndex + 1}
                  aria-label={name}
                  disabled={disabled}
                  className={cn(
                    "grid size-9 place-items-center rounded-md text-lg leading-none text-foreground outline-none hover:bg-muted focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
                    selected && "bg-accent",
                    classNames?.cell,
                  )}
                  onClick={() => selectRecord(record)}
                  onFocus={() => setActiveIndex(index)}
                >
                  <span aria-hidden="true">{emoji}</span>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      data-slot="emoji-picker"
      data-locale={locale}
      data-status={status}
      className={cn("flex w-full min-w-0 max-w-sm flex-col gap-3 rounded-xl border border-border bg-popover p-3 text-popover-foreground", className, classNames?.root)}
    >
      <div className="flex min-w-0 items-center gap-2">
        <label className="sr-only" htmlFor={searchId}>
          {labels.search}
        </label>
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id={searchId}
            value={query}
            disabled={disabled || status === "loading"}
            placeholder={labels.searchPlaceholder}
            aria-label={labels.search}
            autoComplete="off"
            className={cn("pl-8", classNames?.search)}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" && visible.length > 0) {
                event.preventDefault()
                const cell = gridRef.current?.querySelector<HTMLElement>(`[data-emoji-index="${safeIndex}"]`)
                cell?.focus()
              }
              if (event.key === "Escape" && query) {
                event.preventDefault()
                setQuery("")
              }
            }}
          />
        </div>
      </div>

      <div
        role="radiogroup"
        aria-label={labels.skinTone}
        className={cn("flex min-w-0 flex-wrap gap-1", classNames?.tones)}
      >
        {EMOJI_SKIN_TONES.map((tone) => {
          const checked = skinTone === tone
          return (
            <button
              key={tone}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={skinToneLabel(tone, labels)}
              disabled={disabled}
              className={cn(
                "grid size-8 place-items-center rounded-md text-base outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
                checked && "bg-accent ring-1 ring-border",
              )}
              onClick={() => setSkinTone(tone)}
            >
              <span aria-hidden="true">{EMOJI_SKIN_GLYPHS[tone]}</span>
            </button>
          )
        })}
      </div>

      <div
        role="toolbar"
        aria-label={labels.categories}
        className={cn("flex min-w-0 flex-wrap gap-0.5", classNames?.categories)}
      >
        {EMOJI_CATEGORY_IDS.map((id) => {
          const Icon = CATEGORY_ICONS[id]
          const pressed = !searching && category === id
          return (
            <button
              key={id}
              type="button"
              aria-pressed={pressed}
              aria-label={categoryLabel(id, labels)}
              disabled={disabled || status !== "ready"}
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                pressed && "bg-accent text-foreground",
              )}
              onClick={() => {
                setQuery("")
                setCategory(id)
              }}
            >
              <Icon className="size-4" aria-hidden="true" />
            </button>
          )
        })}
      </div>

      {body}
    </div>
  )
}

export type EmojiPickerPopoverProps = EmojiPickerProps & {
  trigger?: React.ReactNode
  triggerLabel?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  closeOnSelect?: boolean
  align?: "start" | "center" | "end"
}

export function EmojiPickerPopover({
  trigger,
  triggerLabel,
  open,
  defaultOpen,
  onOpenChange,
  closeOnSelect = true,
  align = "start",
  onSelect,
  locale = "es-MX",
  labels: labelsProp,
  ...pickerProps
}: EmojiPickerPopoverProps) {
  const labels = resolveEmojiPickerLabels(locale, labelsProp)
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen ?? false)
  const isOpen = open ?? uncontrolledOpen
  const setOpen = (next: boolean) => {
    if (open === undefined) setUncontrolledOpen(next)
    onOpenChange?.(next)
  }

  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {trigger ?? (
          <Button type="button" variant="outline" aria-label={triggerLabel ?? labels.openPicker}>
            <Smile className="size-4" aria-hidden="true" />
            {triggerLabel ?? labels.openPicker}
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent align={align} className="w-[min(100vw-1.5rem,22rem)] p-0" aria-label={labels.picker}>
        <EmojiPicker
          {...pickerProps}
          locale={locale}
          labels={labelsProp}
          className="max-w-none border-0"
          onSelect={(emoji, detail) => {
            onSelect?.(emoji, detail)
            if (closeOnSelect) setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

export type EmojiReactionBarProps = {
  emojis?: readonly string[]
  locale?: EmojiLocale
  labels?: Partial<EmojiPickerLabels>
  onSelect?: (emoji: string, detail?: EmojiSelectDetail) => void
  disabled?: boolean
  className?: string
  pickerProps?: Omit<EmojiPickerProps, "onSelect" | "locale" | "labels">
}

export function EmojiReactionBar({
  emojis = DEFAULT_REACTION_EMOJIS,
  locale = "es-MX",
  labels: labelsProp,
  onSelect,
  disabled = false,
  className,
  pickerProps,
}: EmojiReactionBarProps) {
  const labels = resolveEmojiPickerLabels(locale, labelsProp)
  const [open, setOpen] = React.useState(false)

  return (
    <div
      data-slot="emoji-reaction-bar"
      role="toolbar"
      aria-label={labels.reactions}
      className={cn("inline-flex max-w-full min-w-0 items-center gap-1 rounded-full border border-border bg-background p-1", className)}
    >
      {emojis.map((emoji) => {
        const record = findEmojiRecord(emoji)
        const name = record ? emojiLabel(record, locale) : emoji
        return (
          <button
            key={emoji}
            type="button"
            disabled={disabled}
            aria-label={name}
            className="grid size-8 place-items-center rounded-full text-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => onSelect?.(emoji, record ? { emoji, hexcode: record.hexcode, label: name, skinTone: 0 } : undefined)}
          >
            <span aria-hidden="true">{emoji}</span>
          </button>
        )
      })}
      <EmojiPickerPopover
        locale={locale}
        labels={labelsProp}
        open={open}
        onOpenChange={setOpen}
        trigger={
          <Button type="button" size="icon-sm" variant="ghost" aria-label={labels.addReaction} disabled={disabled}>
            <Plus className="size-4" aria-hidden="true" />
          </Button>
        }
        onSelect={(emoji, detail) => {
          onSelect?.(emoji, detail)
        }}
        {...pickerProps}
      />
    </div>
  )
}
