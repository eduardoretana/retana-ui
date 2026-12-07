"use client"

/**
 * Testimonios en maestro-detalle: un perfil cambia la cita y la métrica
 * rueda desde el valor anterior.
 * idea/interacción inspirada en Ship (shadcn/studio, licencia comercial), implementación propia.
 * Clean-room: no se copió código, assets ni textos de la plantilla.
 * El teclado es el patrón de pestañas del APG (lineal, con vuelta), aunque
 * la cuadrícula se vea en dos ejes. El foco solo se mueve en el evento de tecla.
 */

import * as React from "react"
import { MotionConfigContext } from "motion/react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { AnimatedCounter } from "@/registry/retana/ui/animated-counter"
import { EmptyState } from "@/registry/retana/ui/empty-state"
import { useMotionPreference } from "@/registry/retana/ui/motion-preference"

export const ANNOUNCE_MS = 300
export const QUOTE_COLLAPSE_AT = 280
export const QUOTE_ENTER_MS = 220
export const SPOTLIGHT_NARROW_PX = 390

const TARGET = { minWidth: "2.75rem", minHeight: "2.75rem" } as const

export const QUOTE_ENTER_CSS = `
@keyframes retana-spotlight-quote {
  from { opacity: 0; transform: translate3d(0, 0.5rem, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}
[data-slot="testimonial-spotlight-quote"][data-motion="enter"] {
  animation: retana-spotlight-quote ${QUOTE_ENTER_MS}ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
`

export type TestimonialMetric = {
  value: number
  prefix?: string
  suffix?: string
  decimals?: number
  label: string
}

export type TestimonialSpotlightItem = {
  id: string
  quote: string
  author: string
  role?: string
  org?: string
  /** Image URL. Omit it for initials. null hides the avatar. */
  avatar?: string | null
  metric?: TestimonialMetric
}

export type TestimonialSpotlightLabels = {
  emptyTitle: string
  emptyDescription: string
  loading: string
  errorTitle: string
  retry: string
  readMore: string
  readLess: string
  profile: (index: number) => string
}

export type TestimonialSpotlightClassNames = {
  root?: string
  stage?: string
  quote?: string
  author?: string
  metric?: string
  list?: string
  tab?: string
}

export type TestimonialSpotlightProps = {
  items: readonly TestimonialSpotlightItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Accessible name of the profile tabs. Required. */
  label: string
  /** A: selector beside the stage. B: selector below. */
  layout?: "a" | "b"
  locale?: string
  loading?: boolean
  error?: string
  onRetry?: () => void
  labels?: Partial<TestimonialSpotlightLabels>
  className?: string
  classNames?: TestimonialSpotlightClassNames
}

export const testimonialSpotlightLabels: TestimonialSpotlightLabels = {
  emptyTitle: "Aún no hay testimonios",
  emptyDescription: "Cuando haya voces que mostrar, aparecen aquí.",
  loading: "Cargando testimonios",
  errorTitle: "No se pudieron cargar los testimonios",
  retry: "Reintentar",
  readMore: "Leer más",
  readLess: "Leer menos",
  profile: (index) => `Perfil ${index}`,
}

export const testimonialSpotlightLabelsEn: TestimonialSpotlightLabels = {
  emptyTitle: "No testimonials yet",
  emptyDescription: "Voices show up here when there is something to read.",
  loading: "Loading testimonials",
  errorTitle: "The testimonials could not be loaded",
  retry: "Try again",
  readMore: "Read more",
  readLess: "Read less",
  profile: (index) => `Profile ${index}`,
}

export function formatMetric(metric: TestimonialMetric, locale = "es-MX") {
  const digits = new Intl.NumberFormat(locale, {
    minimumFractionDigits: metric.decimals ?? 0,
    maximumFractionDigits: metric.decimals ?? 0,
    numberingSystem: "latn",
  }).format(metric.value)
  return `${metric.prefix ?? ""}${digits}${metric.suffix ?? ""}`
}

export function collapsedQuote(quote: string, expanded: boolean) {
  if (expanded || quote.length <= QUOTE_COLLAPSE_AT) return quote
  const slice = quote.slice(0, QUOTE_COLLAPSE_AT)
  const space = slice.lastIndexOf(" ")
  const trimmed = (space > QUOTE_COLLAPSE_AT * 0.6 ? slice.slice(0, space) : slice).trimEnd()
  return `${trimmed}…`
}

export function spotlightAnnouncement(item: TestimonialSpotlightItem, metricText: string | null) {
  const who = [item.author, item.role, item.org].map((part) => part?.trim() ?? "").filter(Boolean).join(", ")
  const parts = [who, item.quote.trim()]
  if (metricText && item.metric?.label) parts.push(`${item.metric.label}: ${metricText}`)
  const text = parts
    .map((part) => part.replace(/[.。]+$/u, "").trim())
    .filter(Boolean)
    .join(". ")
  return text ? `${text}.` : ""
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
  return parts.map((part) => part[0] ?? "").join("").toUpperCase()
}

function isRtl(node: HTMLElement) {
  if (node.closest("[dir='rtl']")) return true
  return getComputedStyle(node).direction === "rtl"
}

function revealInList(tab: HTMLElement) {
  const list = tab.closest("[data-slot='testimonial-spotlight-list']")
  if (!(list instanceof HTMLElement)) return
  const tabBox = tab.getBoundingClientRect()
  const listBox = list.getBoundingClientRect()
  if (tabBox.top < listBox.top) list.scrollTop -= listBox.top - tabBox.top
  else if (tabBox.bottom > listBox.bottom) list.scrollTop += tabBox.bottom - listBox.bottom
}

function MetricStatic({ metric, locale }: { metric: TestimonialMetric; locale: string }) {
  return (
    <span className="inline-flex min-w-0 flex-col text-4xl leading-none font-medium text-foreground tabular-nums" aria-hidden="true">
      <span className="mb-2 block text-xs leading-normal font-normal text-muted-foreground">{metric.label}</span>
      <span className="whitespace-nowrap">{formatMetric(metric, locale)}</span>
    </span>
  )
}

function Scenario({
  item,
  live,
  motion,
  expanded,
  onToggle,
  labels,
  locale,
  classNames,
}: {
  item: TestimonialSpotlightItem
  live: boolean
  motion: "enter" | "none"
  expanded: boolean
  onToggle: () => void
  labels: TestimonialSpotlightLabels
  locale: string
  classNames?: TestimonialSpotlightClassNames
}) {
  const quote = collapsedQuote(item.quote, expanded)
  const long = item.quote.length > QUOTE_COLLAPSE_AT
  const byline = [item.role, item.org].map((part) => part?.trim() ?? "").filter(Boolean).join(", ")
  return (
    <div className="flex min-w-0 flex-col gap-6 @min-[32rem]/stage:flex-row @min-[32rem]/stage:items-start @min-[32rem]/stage:justify-between">
      <div className="min-w-0 flex-1">
        <blockquote
          key={live ? item.id : undefined}
          data-slot="testimonial-spotlight-quote"
          data-motion={live ? motion : "none"}
          className={cn(
            "m-0 text-2xl leading-snug text-balance wrap-anywhere text-foreground @min-[391px]:text-3xl",
            classNames?.quote,
          )}
        >
          {quote}
        </blockquote>
        {long ? (
          <button
            type="button"
            className="mt-3 inline-flex items-center rounded-md px-3 text-sm font-medium text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            style={TARGET}
            onClick={onToggle}
          >
            {expanded ? labels.readLess : labels.readMore}
          </button>
        ) : null}
        <div data-slot="testimonial-spotlight-author" className={cn("mt-6 flex min-w-0 items-center gap-3", classNames?.author)}>
          {item.avatar !== null ? (
            <Avatar data-slot="testimonial-spotlight-avatar" size="lg">
              {item.avatar ? <AvatarImage src={item.avatar} alt="" /> : null}
              <AvatarFallback>{initials(item.author)}</AvatarFallback>
            </Avatar>
          ) : null}
          <div className="min-w-0">
            {item.author.trim() ? <p className="font-medium wrap-anywhere text-foreground">{item.author}</p> : null}
            {byline ? <p className="text-sm wrap-anywhere text-muted-foreground">{byline}</p> : null}
          </div>
        </div>
      </div>
      {item.metric ? (
        <div dir="ltr" data-slot="testimonial-spotlight-metric" className={cn("shrink-0", classNames?.metric)}>
          {live ? (
            <AnimatedCounter
              value={item.metric.value}
              prefix={item.metric.prefix}
              suffix={item.metric.suffix}
              decimals={item.metric.decimals ?? 0}
              label={item.metric.label}
              locale={locale}
              className="text-4xl"
            />
          ) : (
            <MetricStatic metric={item.metric} locale={locale} />
          )}
        </div>
      ) : null}
    </div>
  )
}

export function TestimonialSpotlight({
  items,
  value,
  defaultValue,
  onValueChange,
  label,
  layout = "a",
  locale = "es-MX",
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  classNames,
}: TestimonialSpotlightProps) {
  const labels = { ...testimonialSpotlightLabels, ...labelsProp }
  const controlled = value !== undefined
  const [internal, setInternal] = React.useState(defaultValue ?? items[0]?.id ?? "")
  const raw = controlled ? value : internal
  const selectedId = items.some((item) => item.id === raw) ? raw : (items[0]?.id ?? "")
  const selected = items.find((item) => item.id === selectedId) ?? null
  const selectedRef = React.useRef(selectedId)
  const motionConfig = React.useContext(MotionConfigContext)
  const preferenceReduced = useMotionPreference()
  const reduced = motionConfig.reducedMotion === "always" || preferenceReduced
  const [inputKind, setInputKind] = React.useState<"pointer" | "keyboard" | "idle">("idle")
  const [trackedId, setTrackedId] = React.useState(selectedId)
  const [quoteMotion, setQuoteMotion] = React.useState<"enter" | "none">("none")
  if (selectedId !== trackedId) {
    const nextMotion = inputKind === "pointer" && !reduced ? "enter" : "none"
    setTrackedId(selectedId)
    setQuoteMotion(nextMotion)
    if (inputKind !== "idle") setInputKind("idle")
  }
  if (reduced && quoteMotion !== "none") setQuoteMotion("none")
  const shownMotion: "enter" | "none" = reduced ? "none" : quoteMotion
  const [expandedId, setExpandedId] = React.useState<string | null>(null)
  const [narrow, setNarrow] = React.useState(false)
  const [textDir, setTextDir] = React.useState<"ltr" | "rtl">("ltr")
  const rootRef = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const node = rootRef.current
    if (!node) return
    const read = () => {
      const width = node.getBoundingClientRect().width
      setNarrow(width > 0 && width <= SPOTLIGHT_NARROW_PX)
      const parent = node.parentElement
      const rtl = Boolean(parent?.closest("[dir='rtl']")) || getComputedStyle(parent ?? node).direction === "rtl"
      setTextDir(rtl ? "rtl" : "ltr")
    }
    read()
    const observer = new ResizeObserver(read)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const metricText = selected?.metric ? formatMetric(selected.metric, locale) : null
  const announcementText = selected ? spotlightAnnouncement(selected, metricText) : ""
  const filled = !error && !loading && items.length > 0
  const [announcement, setAnnouncement] = React.useState("")
  const skipAnnounce = React.useRef(true)
  React.useEffect(() => {
    if (skipAnnounce.current) {
      skipAnnounce.current = false
      return
    }
    if (!filled) return
    const timeout = window.setTimeout(() => setAnnouncement(announcementText), ANNOUNCE_MS)
    return () => window.clearTimeout(timeout)
  }, [announcementText, filled])

  function syncSelectionFromDom() {
    const active = rootRef.current?.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
    if (active?.dataset.value) selectedRef.current = active.dataset.value
  }

  function select(next: string) {
    if (next === selectedRef.current) return
    selectedRef.current = next
    if (!controlled) setInternal(next)
    onValueChange?.(next)
  }

  function onKeyDownCapture(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const key = event.key
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(key)) return
    const tabs = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')]
    const current = tabs.findIndex((tab) => tab === document.activeElement || tab.contains(document.activeElement))
    if (current < 0) return
    event.preventDefault()
    event.stopPropagation()
    syncSelectionFromDom()
    setInputKind("keyboard")
    const rtl = isRtl(event.currentTarget)
    const forward = rtl ? "ArrowLeft" : "ArrowRight"
    const back = rtl ? "ArrowRight" : "ArrowLeft"
    let next = current
    if (key === "Home") next = 0
    else if (key === "End") next = tabs.length - 1
    else if (key === "ArrowDown" || key === forward) next = (current + 1) % tabs.length
    else if (key === "ArrowUp" || key === back) next = (current - 1 + tabs.length) % tabs.length
    const target = tabs[next]
    if (!target || target === document.activeElement) return
    target.focus({ preventScroll: true })
    revealInList(target)
  }

  const shell = (state: string, busy: boolean, body: React.ReactNode) => (
    <div
      ref={rootRef}
      data-slot="testimonial-spotlight"
      data-layout={layout}
      data-state={state}
      data-narrow={narrow ? "true" : "false"}
      aria-busy={busy || undefined}
      className={cn("@container flex w-full min-w-0 max-w-full flex-col gap-6", className, classNames?.root)}
    >
      <style>{QUOTE_ENTER_CSS}</style>
      {body}
    </div>
  )

  if (error) {
    return shell(
      "error",
      false,
      <div role="alert">
        <EmptyState
          title={labels.errorTitle}
          description={error}
          label={labels.errorTitle}
          action={
            onRetry ? (
              <button
                type="button"
                className="inline-flex items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                style={TARGET}
                onClick={onRetry}
              >
                {labels.retry}
              </button>
            ) : null
          }
        />
      </div>,
    )
  }

  if (loading) {
    return shell(
      "loading",
      true,
      <div className="flex flex-col gap-4">
        <p role="status" className="text-sm text-muted-foreground">
          {labels.loading}
        </p>
        <div className="flex flex-col gap-3" aria-hidden="true">
          <div className="h-16 rounded-lg bg-muted motion-reduce:animate-none animate-pulse" />
          <div className="h-8 w-2/3 rounded-lg bg-muted motion-reduce:animate-none animate-pulse" />
          <div className="h-11 w-40 rounded-lg bg-muted motion-reduce:animate-none animate-pulse" />
        </div>
      </div>,
    )
  }

  if (!items.length || !selected) {
    return shell(
      "empty",
      false,
      <EmptyState title={labels.emptyTitle} description={labels.emptyDescription} label={labels.emptyTitle} />,
    )
  }

  return shell(
    "filled",
    false,
    <Tabs
      value={selectedId}
      onValueChange={select}
      dir={textDir}
      orientation={narrow ? "vertical" : "horizontal"}
      activationMode="automatic"
      className="w-full min-w-0 gap-0"
    >
      <div className={cn("flex min-w-0 flex-col gap-6", layout === "a" && "@min-[391px]:flex-row @min-[391px]:items-start")}>
        <TabsContent value={selectedId} className={cn("min-w-0 flex-1 outline-none", classNames?.stage)}>
          <div className="@container/stage grid min-w-0">
            {items.map((item) => (
              <div
                key={item.id}
                data-slot="testimonial-spotlight-ghost"
                className="invisible col-start-1 row-start-1 min-w-0 pointer-events-none"
                aria-hidden="true"
                inert
              >
                <Scenario
                  item={item}
                  live={false}
                  motion="none"
                  expanded={expandedId === item.id}
                  onToggle={() => {}}
                  labels={labels}
                  locale={locale}
                />
              </div>
            ))}
            <div data-slot="testimonial-spotlight-stage" className="col-start-1 row-start-1 min-w-0">
              <Scenario
                item={selected}
                live
                motion={shownMotion}
                expanded={expandedId === selected.id}
                onToggle={() => setExpandedId((current) => (current === selected.id ? null : selected.id))}
                labels={labels}
                locale={locale}
                classNames={classNames}
              />
            </div>
          </div>
        </TabsContent>
        <TabsList
          aria-label={label}
          data-slot="testimonial-spotlight-list"
          onPointerDownCapture={() => {
            syncSelectionFromDom()
            setInputKind("pointer")
          }}
          onKeyDownCapture={onKeyDownCapture}
          style={{ height: "auto" }}
          className={cn(
            "grid h-auto max-h-[32rem] w-full grid-cols-1 items-stretch gap-2 overflow-y-auto bg-transparent p-0",
            layout === "a" && "@min-[391px]:w-80 @min-[391px]:shrink-0 @min-[391px]:grid-cols-2",
            layout === "b" && "@min-[391px]:grid-cols-2 @min-[720px]:grid-cols-4",
            classNames?.list,
          )}
        >
          {items.map((item, index) => {
            const name = item.author.trim() || labels.profile(index + 1)
            return (
              <TabsTrigger
                key={item.id}
                value={item.id}
                data-value={item.id}
                aria-label={name}
                style={{ ...TARGET, transitionProperty: "none" }}
                className={cn(
                  "h-auto min-h-11 min-w-11 justify-start gap-2 px-2 py-1.5 text-start whitespace-normal transition-none data-[state=active]:bg-muted data-[state=active]:text-foreground data-[state=active]:ring-1 data-[state=active]:ring-foreground",
                  classNames?.tab,
                )}
              >
                {item.avatar !== null ? (
                  <Avatar size="sm" aria-hidden="true">
                    {item.avatar ? <AvatarImage src={item.avatar} alt="" /> : null}
                    <AvatarFallback>{initials(item.author) || "·"}</AvatarFallback>
                  </Avatar>
                ) : null}
                <span className="min-w-0 flex-1 truncate">{name}</span>
              </TabsTrigger>
            )
          })}
        </TabsList>
      </div>
      <div className="sr-only" aria-live="polite" aria-atomic="true" data-slot="testimonial-spotlight-live">
        {announcement}
      </div>
    </Tabs>,
  )
}
