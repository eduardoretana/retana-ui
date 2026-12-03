"use client"

/**
 * Agenda list, year overview, and person or resource filter for `agenda`.
 * Clean-room: the idea of a list view, a year view, and an avatar filter comes from
 * the public description of shadcn/studio Calendrix (paid template, not bought).
 * No code, copy, colors, or assets from it. The year view is our own design.
 * Nothing here animates: views change on clicks and keyboard shortcuts.
 */

import * as React from "react"
import { CalendarSearch, ChevronDown, Users } from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { AgendaEventCard } from "@/registry/retana/ui/agenda-event"
import {
  DEFAULT_DENSITY_BOUNDS,
  addCalendarDays,
  calendarDate,
  densityLevel,
  eventCountsByDate,
  formatAgendaDay,
  formatDayHeading,
  groupEventsByDay,
  isEventOngoing,
  monthGrid,
  nextEventDate,
  parseCalendarDate,
  type AgendaCategory,
  type AgendaChangeSource,
  type AgendaEvent,
  type AgendaHoliday,
  type AgendaLabels,
  type AgendaMove,
  type AgendaResource,
} from "@/registry/retana/lib/agenda"

/* ------------------------------------------------------------------ */
/* Agenda list                                                         */
/* ------------------------------------------------------------------ */

export type AgendaListProps<TMeta extends Record<string, unknown>> = {
  dates: readonly string[]
  events: readonly AgendaEvent<TMeta>[]
  categoryById: Map<string, AgendaCategory>
  labels: AgendaLabels
  locale: string
  timeZone: string
  now: number | null
  rangeLabel: string
  readOnly: boolean
  snapMinutes: number
  selectedId: string | null
  /** Shown inside the selected card when there is no side panel. */
  inlineDetail?: React.ReactNode
  holidays?: readonly AgendaHoliday[]
  className?: string
  eventClassName?: string
  onSelect: (id: string | null) => void
  onReschedule: (id: string, move: AgendaMove, source: AgendaChangeSource) => void
  onJump: (date: string) => void
  onEdit?: (event: AgendaEvent<TMeta>) => void
  onDuplicate?: (event: AgendaEvent<TMeta>) => void
  onDelete?: (event: AgendaEvent<TMeta>) => void
}

export function AgendaList<TMeta extends Record<string, unknown>>({
  dates,
  events,
  categoryById,
  labels,
  locale,
  timeZone,
  now,
  rangeLabel,
  readOnly,
  snapMinutes,
  selectedId,
  inlineDetail,
  holidays = [],
  className,
  eventClassName,
  onSelect,
  onReschedule,
  onJump,
  onEdit,
  onDuplicate,
  onDelete,
}: AgendaListProps<TMeta>) {
  const groups = groupEventsByDay(events, dates, timeZone)
  const holidayDates = new Set(holidays.filter((holiday) => dates.includes(holiday.date)).map((holiday) => holiday.date))
  const days = Array.from(new Set([...groups.map((group) => group.date), ...holidayDates])).sort()
  const today = now == null ? "" : calendarDate(now, timeZone)
  const last = dates[dates.length - 1]
  const next = days.length === 0 && last ? nextEventDate(events, addCalendarDays(last, 1), timeZone) : null
  const idBase = React.useId()

  return (
    <section
      data-slot="agenda-list"
      aria-label={labels.agendaListLabel(rangeLabel)}
      className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", className)}
    >
      {days.length === 0 && events.length > 0 ? (
        <div data-slot="agenda-list-empty" className="grid justify-items-start gap-2 px-4 py-6">
          <CalendarSearch aria-hidden className="size-5 text-muted-foreground" />
          <p className="font-medium">{labels.agendaEmptyTitle}</p>
          <p className="text-sm text-muted-foreground">{labels.agendaEmptyHint}</p>
          {next ? (
            <Button type="button" variant="outline" size="sm" onClick={() => onJump(next)}>
              {labels.jumpToNext(formatDayHeading(next, locale).full)}
            </Button>
          ) : null}
        </div>
      ) : null}
      {days.map((date) => {
        const group = groups.find((item) => item.date === date)
        const headingId = `${idBase}-${date}`
        const relative = date === today ? labels.today : null
        return (
          <div key={date} role="group" aria-labelledby={headingId} data-date={date} className="border-b border-border last:border-b-0">
            <h3
              id={headingId}
              className="sticky top-0 z-10 flex items-center gap-2 border-b border-border bg-background px-3 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
            >
              <span className={cn(date === today && "text-foreground")}>{formatAgendaDay(date, locale, labels)}</span>
              {relative ? (
                <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-medium tracking-normal text-primary-foreground normal-case">
                  {relative}
                </span>
              ) : null}
            </h3>
            <ul className="grid gap-2 p-3">
              {holidays
                .filter((holiday) => holiday.date === date)
                .map((holiday) => (
                  <li key={`${holiday.date}-${holiday.title}`} className="rounded-md bg-muted px-2 py-1 text-xs text-foreground">
                    {labels.holiday(holiday.title)}
                  </li>
                ))}
              {group?.items.map(({ event, continuesBefore, continuesAfter }) => (
                <li key={`${event.id}-${date}`} className="min-w-0">
                  <AgendaEventCard<TMeta>
                    event={event}
                    category={categoryById.get(event.categoryId ?? "") ?? null}
                    locale={locale}
                    timeZone={timeZone}
                    labels={labels}
                    ongoing={now != null && isEventOngoing(event, now)}
                    selected={event.id === selectedId}
                    readOnly={readOnly}
                    snapMinutes={snapMinutes}
                    resizable={false}
                    continuesBefore={continuesBefore}
                    continuesAfter={continuesAfter}
                    onSelect={onSelect}
                    onReschedule={onReschedule}
                    onEdit={onEdit ? () => onEdit(event) : undefined}
                    onDuplicate={onDuplicate ? () => onDuplicate(event) : undefined}
                    onDelete={onDelete ? () => onDelete(event) : undefined}
                    className={cn("w-full", eventClassName)}
                  >
                    {event.id === selectedId && !continuesBefore ? inlineDetail : null}
                  </AgendaEventCard>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Year                                                                */
/* ------------------------------------------------------------------ */

export type AgendaYearProps = {
  anchor: string
  events: readonly Pick<AgendaEvent, "startsAt" | "endsAt">[]
  labels: AgendaLabels
  locale: string
  timeZone: string
  weekStartsOn: number
  now: number | null
  densityBounds?: readonly [number, number]
  className?: string
  /** A day was picked. The block moves the anchor and opens the day or week. */
  onPickDay: (date: string) => void
  /** A month name was picked. */
  onPickMonth: (firstOfMonth: string) => void
}

export function AgendaYear({
  anchor,
  events,
  labels,
  locale,
  timeZone,
  weekStartsOn,
  now,
  densityBounds = DEFAULT_DENSITY_BOUNDS,
  className,
  onPickDay,
  onPickMonth,
}: AgendaYearProps) {
  const parts = parseCalendarDate(anchor)
  const year = parts?.year ?? 2026
  const yearKey = String(year).padStart(4, "0")
  const counts = React.useMemo(() => eventCountsByDate(events, timeZone), [events, timeZone])
  const total = React.useMemo(() => {
    const start = `${yearKey}-01-01`
    const end = `${yearKey}-12-31`
    return events.filter((event) => {
      const startsAt = Date.parse(event.startsAt)
      const endsAt = Date.parse(event.endsAt)
      if (!Number.isFinite(startsAt) || !Number.isFinite(endsAt) || endsAt <= startsAt) return false
      return calendarDate(startsAt, timeZone) <= end && calendarDate(endsAt - 1, timeZone) >= start
    }).length
  }, [events, timeZone, yearKey])
  const today = now == null ? "" : calendarDate(now, timeZone)
  const [focus, setFocus] = React.useState<string | null>(null)
  const active = focus && focus.startsWith(`${yearKey}-`) ? focus : anchor.startsWith(`${yearKey}-`) ? anchor : `${yearKey}-01-01`
  const root = React.useRef<HTMLElement>(null)
  const narrowDay = React.useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" }), [locale])
  const longDay = React.useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }), [locale])
  const monthName = React.useMemo(() => new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }), [locale])
  const weekdays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.UTC(2026, 0, 5 + ((index + weekStartsOn + 6) % 7)))
    return { narrow: narrowDay.format(date), long: longDay.format(date) }
  })

  function move(from: string, key: string) {
    const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    let next: string | null = null
    if (key in offsets) {
      const rtl = root.current ? getComputedStyle(root.current).direction === "rtl" : false
      const offset = offsets[key]! * (rtl && (key === "ArrowLeft" || key === "ArrowRight") ? -1 : 1)
      next = addCalendarDays(from, offset)
    } else if (key === "PageUp" || key === "PageDown") {
      const p = parseCalendarDate(from)
      if (p) {
        const month = p.month + (key === "PageUp" ? -1 : 1)
        if (month >= 1 && month <= 12) {
          const dim = new Date(Date.UTC(p.year, month, 0)).getUTCDate()
          next = `${yearKey}-${String(month).padStart(2, "0")}-${String(Math.min(p.day, dim)).padStart(2, "0")}`
        }
      }
    } else if (key === "Home") next = `${yearKey}-01-01`
    else if (key === "End") next = `${yearKey}-12-31`
    if (!next || !next.startsWith(`${yearKey}-`)) return false
    setFocus(next)
    root.current?.querySelector<HTMLButtonElement>(`[data-year-date="${next}"]`)?.focus()
    return true
  }

  const legend = ([1, 2, 3] as const).map((level) => {
    const from = level === 1 ? 1 : densityBounds[level - 2]! + 1
    const to = level === 3 ? null : densityBounds[level - 1]!
    return { level, text: labels.densityRange(from, to) }
  })

  return (
    <section
      ref={root}
      data-slot="agenda-year"
      aria-label={labels.yearLabel(yearKey)}
      className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain p-3", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pb-3">
        <p className="text-sm text-muted-foreground tabular-nums">{labels.yearTotal(total)}</p>
        <ul aria-label={labels.densityLegend} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {legend.map((item) => (
            <li key={item.level} className="flex items-center gap-1.5">
              <DensityDots level={item.level} />
              <span className="tabular-nums">{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-x-4 gap-y-5">
        {Array.from({ length: 12 }, (_, index) => {
          const first = `${yearKey}-${String(index + 1).padStart(2, "0")}-01`
          const name = monthName.format(new Date(Date.UTC(year, index, 1)))
          const cells = monthGrid(first, weekStartsOn)
          const weeks = Array.from({ length: 6 }, (_, row) => cells.slice(row * 7, row * 7 + 7))
          return (
            <div key={first} data-month={first} className="grid content-start gap-1">
              <button
                type="button"
                className="justify-self-start rounded-md px-1 text-sm font-medium capitalize hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                aria-label={labels.openMonth(name)}
                onClick={() => onPickMonth(first)}
              >
                {name}
              </button>
              <div role="grid" aria-label={name} className="grid gap-y-0.5">
                <div role="row" className="grid grid-cols-7">
                  {weekdays.map((day) => (
                    <span key={day.long} role="columnheader" aria-label={day.long} className="text-center text-[10px] text-muted-foreground uppercase">
                      {day.narrow}
                    </span>
                  ))}
                </div>
                {weeks.map((week) =>
                  week.some((cell) => cell.inMonth) ? (
                    <div key={week[0]?.iso} role="row" className="grid grid-cols-7">
                      {week.map((cell) => {
                        if (!cell.inMonth) return <span key={cell.iso} role="gridcell" aria-hidden className="h-8" />
                        const count = counts.get(cell.iso) ?? 0
                        const level = densityLevel(count, densityBounds)
                        const heading = formatDayHeading(cell.iso, locale)
                        const isToday = cell.iso === today
                        const isAnchor = cell.iso === anchor
                        return (
                          <span key={cell.iso} role="gridcell" className="grid place-items-center">
                            <button
                              type="button"
                              data-year-date={cell.iso}
                              data-level={level}
                              tabIndex={cell.iso === active ? 0 : -1}
                              aria-label={labels.yearDayLabel(heading.full, count)}
                              aria-current={isToday ? "date" : undefined}
                              className={cn(
                                "relative flex h-8 w-6 flex-col items-center rounded-md pt-1 text-xs tabular-nums hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                                level > 0 && !isToday && "font-medium text-foreground",
                                level === 0 && !isToday && "text-muted-foreground",
                                isAnchor && !isToday && "bg-muted",
                                isToday && "bg-primary text-primary-foreground hover:bg-primary",
                              )}
                              onFocus={() => setFocus(cell.iso)}
                              onClick={() => onPickDay(cell.iso)}
                              onKeyDown={(native) => {
                                if (native.altKey || native.ctrlKey || native.metaKey) return
                                if (move(cell.iso, native.key)) native.preventDefault()
                              }}
                            >
                              <span>{heading.day}</span>
                              <DensityDots level={level} inverted={isToday} className="absolute inset-x-0 bottom-1" />
                            </button>
                          </span>
                        )
                      })}
                    </div>
                  ) : (
                    <div key={week[0]?.iso} aria-hidden className="h-8" />
                  ),
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

/** Level as a count of dots, so density does not rely on color alone. */
function DensityDots({ level, inverted = false, className }: { level: number; inverted?: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn("flex h-1 justify-center gap-0.5", className)}>
      {Array.from({ length: level }, (_, index) => (
        <span key={index} data-density-dot className={cn("size-1 rounded-full", inverted ? "bg-primary-foreground" : "bg-primary")} />
      ))}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Person or resource filter                                           */
/* ------------------------------------------------------------------ */

export type AgendaResourceFilterProps = {
  resources: readonly AgendaResource[]
  selectedIds: readonly string[]
  labels: AgendaLabels
  /** Avatars in the stack before a count. Default 3. */
  maxAvatars?: number
  className?: string
  onSelectedIdsChange: (ids: readonly string[]) => void
}

const NAME_SUFFIXES = new Set(["jr", "jr.", "sr", "sr.", "ii", "iii", "iv"])

/** First letters of the first and last word, by grapheme, skipping suffixes like Jr or III. */
export function resourceInitials(name: string) {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => word && !NAME_SUFFIXES.has(word.toLowerCase()))
  if (words.length === 0) return "?"
  const firstGrapheme = (word: string) => {
    const Segmenter = (Intl as typeof Intl & { Segmenter?: new (locale?: string, options?: { granularity: "grapheme" }) => { segment: (input: string) => Iterable<{ segment: string }> } }).Segmenter
    if (Segmenter) {
      for (const part of new Segmenter(undefined, { granularity: "grapheme" }).segment(word)) return part.segment
    }
    return Array.from(word)[0] ?? ""
  }
  const picks = words.length === 1 ? [words[0]!] : [words[0]!, words[words.length - 1]!]
  return picks.map((word) => firstGrapheme(word).toLocaleUpperCase()).join("")
}

export function AgendaResourceFilter({
  resources,
  selectedIds,
  labels,
  maxAvatars = 3,
  className,
  onSelectedIdsChange,
}: AgendaResourceFilterProps) {
  const picked = resources.filter((resource) => selectedIds.includes(resource.id))
  const stackSource = picked.length > 0 ? picked : resources
  const stack = stackSource.slice(0, Math.max(0, maxAvatars))
  const rest = stackSource.length - stack.length
  const summary = selectedIds.length === 0 ? labels.resourceAll : labels.resourceSummary(selectedIds.length, picked[0]?.name ?? selectedIds[0] ?? "")

  function toggle(id: string, checked: boolean) {
    const next = checked ? [...selectedIds.filter((item) => item !== id), id] : selectedIds.filter((item) => item !== id)
    onSelectedIdsChange(resources.map((resource) => resource.id).filter((item) => next.includes(item)).concat(next.filter((item) => !resources.some((resource) => resource.id === item))))
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-slot="agenda-resource-filter"
          data-active={selectedIds.length > 0 ? "true" : "false"}
          aria-label={`${labels.resourceFilter}, ${summary}`}
          className={cn("max-w-full min-w-0 gap-2 ps-1.5", className)}
        >
          {stack.length > 0 ? (
            <span aria-hidden className="flex shrink-0 items-center -space-x-1 rtl:space-x-reverse">
              {stack.map((resource) => (
                <Avatar key={resource.id} size="sm" className="ring-2 ring-background">
                  {resource.avatarUrl ? <AvatarImage src={resource.avatarUrl} alt="" /> : null}
                  <AvatarFallback className="font-medium tracking-tight text-foreground group-data-[size=sm]/avatar:text-[10px]">{resourceInitials(resource.name)}</AvatarFallback>
                </Avatar>
              ))}
              {rest > 0 ? (
                <span className="relative grid h-6 min-w-6 place-items-center rounded-full bg-muted px-1 text-[10px] font-medium text-foreground tabular-nums ring-2 ring-background">
                  +{rest}
                </span>
              ) : null}
            </span>
          ) : (
            <Users aria-hidden className="text-muted-foreground" />
          )}
          <span className="min-w-0 truncate" dir="auto">
            {summary}
          </span>
          <ChevronDown aria-hidden className="shrink-0 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 max-w-[calc(100vw-1.5rem)] overscroll-contain">
        <DropdownMenuLabel>{labels.resourceMenu}</DropdownMenuLabel>
        <DropdownMenuCheckboxItem
          checked={selectedIds.length === 0}
          onSelect={(event) => event.preventDefault()}
          onCheckedChange={() => onSelectedIdsChange([])}
        >
          <Users aria-hidden className="text-muted-foreground" />
          {labels.resourceAll}
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        {resources.map((resource) => (
          <DropdownMenuCheckboxItem
            key={resource.id}
            checked={selectedIds.includes(resource.id)}
            onSelect={(event) => event.preventDefault()}
            onCheckedChange={(checked) => toggle(resource.id, checked === true)}
            className="items-start py-1.5"
          >
            <Avatar size="sm" aria-hidden className="mt-0.5">
              {resource.avatarUrl ? <AvatarImage src={resource.avatarUrl} alt="" /> : null}
              <AvatarFallback className="font-medium text-foreground group-data-[size=sm]/avatar:text-[10px]">{resourceInitials(resource.name)}</AvatarFallback>
            </Avatar>
            <span className="grid min-w-0">
              <span className="break-words [overflow-wrap:anywhere]" dir="auto">
                {resource.name}
              </span>
              {resource.kind ? <span className="text-xs text-muted-foreground">{resource.kind}</span> : null}
            </span>
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
