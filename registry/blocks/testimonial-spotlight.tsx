"use client"

/**
 * Testimonio destacado: maestro-detalle, no carrusel.
 * Clean-room de una plantilla de pago (shadcn/studio Ship): solo se tomó la idea,
 * el layout y la interacción; no se copió código, textos, nombres, cifras ni assets.
 * El teclado es el patrón Tabs del APG. El foco no se mueve al cambiar `value`.
 */

import * as React from "react"
import { MotionConfigContext } from "motion/react"
import { User } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { AnimatedCounter } from "@/registry/retana/ui/animated-counter"
import { EmptyState } from "@/registry/retana/ui/empty-state"
import { useMotionPreference } from "@/registry/retana/ui/motion-preference"
import {
  byline,
  initialsOf,
  metricText,
  resolveValue,
  SPOTLIGHT_SIDE_MIN_PX,
  viewState,
  type SpotlightItem,
  type SpotlightMetric,
} from "@/registry/retana/lib/testimonial-spotlight"

export type { SpotlightItem, SpotlightMetric }
export {
  byline,
  initialsOf,
  metricText,
  resolveValue,
  viewState,
} from "@/registry/retana/lib/testimonial-spotlight"

export const QUOTE_ENTER_MS = 220
export const QUOTE_EXIT_MS = 120
export const ANNOUNCE_MS = 300

export type TestimonialSpotlightLabels = {
  announce: (item: SpotlightItem, metricText: string | null) => string
  readMore: string
  readLess: string
  empty: string
  loading: string
  error: string
  retry: string
  metricOf: (organization: string | undefined) => string
  avatarFallback: string
}

export const testimonialSpotlightLabelsEs: TestimonialSpotlightLabels = {
  announce: (item, text) => (text ? `${item.quote} — ${text}` : item.quote),
  readMore: "Leer más",
  readLess: "Leer menos",
  empty: "Aún no hay testimonios.",
  loading: "Cargando testimonios",
  error: "No se pudieron cargar los testimonios.",
  retry: "Reintentar",
  metricOf: (organization) => (organization ? `Resultado · ${organization}` : "Resultado"),
  avatarFallback: "",
}

export const testimonialSpotlightLabelsEn: TestimonialSpotlightLabels = {
  announce: (item, text) => (text ? `${item.quote} — ${text}` : item.quote),
  readMore: "Read more",
  readLess: "Read less",
  empty: "No testimonials yet.",
  loading: "Loading testimonials",
  error: "The testimonials could not be loaded.",
  retry: "Try again",
  metricOf: (organization) => (organization ? `Result · ${organization}` : "Result"),
  avatarFallback: "",
}

export type TestimonialSpotlightClassNames = {
  root?: string
  stage?: string
  quote?: string
  author?: string
  metric?: string
  selector?: string
  item?: string
}

export type TestimonialSpotlightProps = {
  items: readonly SpotlightItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  label: string
  selector?: "below" | "side"
  locale?: string
  labels?: Partial<TestimonialSpotlightLabels>
  loading?: boolean
  error?: string
  onRetry?: () => void
  className?: string
  classNames?: TestimonialSpotlightClassNames
}

const TARGET = { minWidth: "2.75rem", minHeight: "2.75rem" } as const

function isRtl(node: HTMLElement) {
  return getComputedStyle(node).direction === "rtl" || Boolean(node.closest("[dir='rtl']"))
}

function revealTab(list: HTMLElement, tab: HTMLElement, behavior: ScrollBehavior) {
  const listRect = list.getBoundingClientRect()
  const tabRect = tab.getBoundingClientRect()
  const inside = tabRect.width > 0 && tabRect.left >= listRect.left - 1 && tabRect.right <= listRect.right + 1
  if (inside) return
  // snap-x pulls a partial scroll back onto the previous card, so keyboard
  // movement turns snap off until the next pointer gesture.
  list.style.scrollSnapType = "none"
  const delta = tabRect.left < listRect.left ? tabRect.left - listRect.left : tabRect.right - listRect.right
  if (typeof list.scrollBy === "function") list.scrollBy({ left: delta, behavior })
  else list.scrollLeft += delta
}

function QuoteBody({
  item,
  labels,
  motion,
  className,
}: {
  item: SpotlightItem
  labels: TestimonialSpotlightLabels
  motion: "enter" | "reduced" | "none"
  className?: string
}) {
  const quoteRef = React.useRef<HTMLQuoteElement>(null)
  const [open, setOpen] = React.useState(false)
  const [overflows, setOverflows] = React.useState(false)
  React.useLayoutEffect(() => {
    const node = quoteRef.current
    if (!node) return
    const measure = () => setOverflows(node.scrollHeight > node.clientHeight + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [item.quote, open])
  const shown = open ? "idle" : motion
  return (
    <div>
      <blockquote
        ref={quoteRef}
        lang={item.lang}
        dir="auto"
        data-slot="testimonial-spotlight-quote"
        data-motion={shown}
        className={cn(
          "m-0 text-2xl leading-snug text-balance wrap-anywhere text-foreground @min-[48rem]/stage:text-3xl",
          !open && "line-clamp-8 @min-[48rem]/stage:line-clamp-6",
          shown === "enter" && "transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] starting:translate-y-2 starting:opacity-0",
          shown === "reduced" && "transition-opacity duration-100 starting:opacity-0",
          className,
        )}
      >
        {item.quote}
      </blockquote>
      {overflows ? (
        <Button
          type="button"
          variant="ghost"
          aria-expanded={open}
          className="mt-2 h-auto min-h-11 px-3"
          style={TARGET}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? labels.readLess : labels.readMore}
        </Button>
      ) : null}
    </div>
  )
}

function Person({ item }: { item: SpotlightItem }) {
  const initials = initialsOf(item.author)
  const line = byline(item.role, item.organization)
  return (
    <figcaption data-slot="testimonial-spotlight-author" className="flex min-w-0 items-center gap-3">
      <Avatar size="lg">
        {item.avatarSrc ? <AvatarImage src={item.avatarSrc} alt="" /> : null}
        <AvatarFallback className="bg-muted text-foreground">
          {initials || <User aria-hidden="true" className="size-4" />}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="font-medium wrap-anywhere text-foreground">{item.author}</p>
        {line ? (
          <p data-slot="testimonial-spotlight-role" className="text-sm wrap-anywhere text-muted-foreground">
            {line}
          </p>
        ) : null}
      </div>
    </figcaption>
  )
}

function MetricBlock({
  item,
  labels,
  locale,
  live,
  reduce,
}: {
  item: SpotlightItem
  labels: TestimonialSpotlightLabels
  locale: string
  live: boolean
  reduce: boolean
}) {
  const text = metricText(item.metric, locale)
  if (!item.metric || text == null) return null
  const ch = Math.max(text.length + 1, 4)
  return (
    <div
      dir="ltr"
      data-slot="testimonial-spotlight-metric"
      className="max-w-full shrink-0 overflow-visible ps-1 text-start tabular-nums"
      style={{ minWidth: `${ch}ch`, unicodeBidi: "isolate" }}
    >
      <p className="mb-1 max-w-full wrap-anywhere text-xs text-muted-foreground">{labels.metricOf(item.organization)}</p>
      {live ? (
        <AnimatedCounter
          value={item.metric.value}
          prefix={item.metric.prefix}
          suffix={item.metric.suffix}
          decimals={item.metric.decimals ?? 0}
          label={item.metric.label}
          locale={locale}
          reduceMotion={reduce}
          className="min-w-max overflow-visible text-4xl"
          classNames={{ value: "overflow-visible" }}
        />
      ) : (
        <span className="relative inline-flex min-w-max flex-col pb-1 text-4xl leading-none font-medium text-foreground tabular-nums" aria-hidden="true">
          <span className="mb-2 block text-xs leading-normal font-normal text-muted-foreground">{item.metric.label}</span>
          <span className="inline-flex min-w-max items-start whitespace-pre [--feather:0.16em] -my-(--feather) py-(--feather)">{text}</span>
        </span>
      )}
    </div>
  )
}

export function TestimonialSpotlight({
  items,
  value,
  defaultValue,
  onValueChange,
  label,
  selector = "below",
  locale = "en-US",
  labels: labelsProp,
  loading = false,
  error,
  onRetry,
  className,
  classNames,
}: TestimonialSpotlightProps) {
  const labels = { ...testimonialSpotlightLabelsEs, ...labelsProp }
  const seen = new Set<string>()
  const unique = items.filter((item) => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
  const controlled = value !== undefined
  const [internal, setInternal] = React.useState(() => resolveValue(unique, defaultValue))
  const selectedId = resolveValue(unique, controlled ? value : internal)
  const selected = unique.find((item) => item.id === selectedId) ?? null
  const state = viewState(loading, error, unique.length)
  const motionConfig = React.useContext(MotionConfigContext)
  const preferenceReduced = useMotionPreference()
  const reduce = motionConfig.reducedMotion === "always" || preferenceReduced
  const [inputKind, setInputKind] = React.useState<"pointer" | "keyboard" | "idle">("idle")
  const [trackedId, setTrackedId] = React.useState(selectedId)
  const [quoteMotion, setQuoteMotion] = React.useState<"enter" | "reduced" | "none">("none")
  if (selectedId !== trackedId) {
    const next = inputKind === "pointer" ? (reduce ? "reduced" : "enter") : "none"
    setTrackedId(selectedId)
    setQuoteMotion(next)
    if (inputKind !== "idle") setInputKind("idle")
  }
  const shownMotion = inputKind === "idle" ? quoteMotion : "none"
  const [wide, setWide] = React.useState(false)
  const [textDir, setTextDir] = React.useState<"ltr" | "rtl">("ltr")
  const rootRef = React.useRef<HTMLDivElement>(null)
  const selectedRef = React.useRef(selectedId)
  React.useLayoutEffect(() => {
    const node = rootRef.current
    if (!node) return
    const read = () => {
      setWide(node.getBoundingClientRect().width >= SPOTLIGHT_SIDE_MIN_PX)
      const parent = node.parentElement
      setTextDir(parent && isRtl(parent) ? "rtl" : "ltr")
    }
    read()
    const observer = new ResizeObserver(read)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const vertical = selector === "side" && wide
  const text = selected ? metricText(selected.metric, locale) : null
  const announcementText = selected ? labels.announce(selected, text) : ""
  const [announcement, setAnnouncement] = React.useState("")
  const skipAnnounce = React.useRef(true)
  React.useEffect(() => {
    if (skipAnnounce.current) {
      skipAnnounce.current = false
      return
    }
    if (state !== "filled") return
    const timeout = window.setTimeout(() => setAnnouncement(announcementText), ANNOUNCE_MS)
    return () => window.clearTimeout(timeout)
  }, [announcementText, state])

  function select(next: string) {
    if (next === selectedRef.current) return
    selectedRef.current = next
    if (!controlled) setInternal(next)
    onValueChange?.(next)
  }

  function onKeyDownCapture(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const horizontal = vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"]
    const allowed = [...horizontal, "Home", "End"]
    if (!allowed.includes(event.key)) return
    const tabs = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')]
    const current = tabs.findIndex((tab) => tab === document.activeElement || tab.contains(document.activeElement))
    if (current < 0) return
    const rtl = isRtl(event.currentTarget)
    const forward = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight"
    const back = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft"
    let next = current
    if (event.key === "Home") next = 0
    else if (event.key === "End") next = tabs.length - 1
    else if (event.key === forward) next = (current + 1) % tabs.length
    else if (event.key === back) next = (current - 1 + tabs.length) % tabs.length
    else return
    event.preventDefault()
    event.stopPropagation()
    const active = event.currentTarget.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
    if (active?.dataset.value) selectedRef.current = active.dataset.value
    setInputKind("keyboard")
    const target = tabs[next]
    if (!target || target === document.activeElement) return
    target.focus({ preventScroll: true })
    revealTab(event.currentTarget, target, reduce ? "auto" : "smooth")
  }

  const shell = (body: React.ReactNode) => (
    <div
      ref={rootRef}
      data-slot="testimonial-spotlight"
      data-selector={selector}
      data-state={state}
      data-orientation={vertical ? "vertical" : "horizontal"}
      aria-busy={state === "loading" || undefined}
      className={cn("@container flex w-full min-w-0 max-w-full flex-col gap-6 px-4 pt-4", className, classNames?.root)}
    >
      {body}
    </div>
  )

  if (state === "loading") {
    return shell(
      <div className="flex flex-col gap-4">
        <p role="status" className="text-sm text-muted-foreground">{labels.loading}</p>
        <div className="grid gap-4 @min-[48rem]:grid-cols-[minmax(0,1fr)_auto]" aria-hidden="true">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-16 w-40" />
        </div>
      </div>,
    )
  }

  if (state === "error") {
    return shell(
      <div role="alert">
        <EmptyState
          title={labels.error}
          description={error ?? labels.error}
          label={labels.error}
          action={
            onRetry ? (
              <Button type="button" className="h-auto min-h-11 px-3" style={TARGET} onClick={onRetry}>
                {labels.retry}
              </Button>
            ) : null
          }
        />
      </div>,
    )
  }

  if (state === "empty" || !selected) {
    return shell(<EmptyState title={labels.empty} description={labels.empty} label={labels.empty} />)
  }

  const stage = (item: SpotlightItem, live: boolean) => (
    <figure className="grid min-w-0 grid-cols-1 gap-6 @min-[48rem]/stage:grid-cols-[minmax(0,1fr)_auto] @min-[48rem]/stage:items-start">
      <QuoteBody item={item} labels={labels} motion={live ? shownMotion : "none"} className={classNames?.quote} />
      <div className={cn("@min-[48rem]/stage:col-start-1", classNames?.author)}>
        <Person item={item} />
      </div>
      <div className="@min-[48rem]/stage:col-start-2 @min-[48rem]/stage:row-span-2 @min-[48rem]/stage:row-start-1">
        <MetricBlock item={item} labels={labels} locale={locale} live={live} reduce={reduce} />
      </div>
    </figure>
  )

  const showTabs = unique.length > 1

  if (!showTabs) {
    return shell(
      <div data-slot="testimonial-spotlight-stage" className={cn("@container/stage min-w-0", classNames?.stage)}>
        {stage(selected, true)}
      </div>,
    )
  }

  return shell(
    <Tabs value={selectedId} onValueChange={select} orientation={vertical ? "vertical" : "horizontal"} activationMode="automatic" dir={textDir} className="w-full min-w-0 gap-6">
      <div data-slot="testimonial-spotlight-stage" className={cn("@container/stage min-w-0 flex-1", classNames?.stage)}>
          <TabsContent value={selectedId} tabIndex={0} className="outline-none">
            <div className="grid min-w-0">
              {unique.map((item) => (
                <div key={item.id} data-slot="testimonial-spotlight-sizer" className="invisible col-start-1 row-start-1 min-w-0" aria-hidden="true" inert>
                  {stage(item, false)}
                </div>
              ))}
              <div key={selected.id} className="col-start-1 row-start-1 min-w-0">{stage(selected, true)}</div>
            </div>
          </TabsContent>
      </div>
          <TabsList
            aria-label={label}
            data-slot="testimonial-spotlight-selector"
            onPointerDownCapture={(event) => {
              event.currentTarget.style.scrollSnapType = ""
              const active = rootRef.current?.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
              if (active?.dataset.value) selectedRef.current = active.dataset.value
              setInputKind("pointer")
            }}
            onKeyDownCapture={onKeyDownCapture}
            style={{ height: "auto", justifyContent: "flex-start" }}
            className={cn(
              "flex h-auto w-full min-w-0 snap-x items-stretch justify-start gap-2 overflow-x-auto bg-transparent p-1",
              selector === "side" && "@min-[48rem]:w-80 @min-[48rem]:shrink-0 @min-[48rem]:snap-none @min-[48rem]:flex-col @min-[48rem]:overflow-x-hidden @min-[48rem]:overflow-y-auto",
              classNames?.selector,
            )}
          >
            {unique.map((item) => {
              const line = byline(item.role, item.organization)
              const name = [item.author, line].filter(Boolean).join(", ")
              const preview = metricText(item.metric, locale)
              const initials = initialsOf(item.author)
              return (
                <TabsTrigger
                  key={item.id}
                  value={item.id}
                  data-value={item.id}
                  aria-label={name}
                  style={{ ...TARGET, transitionProperty: "none" }}
                  className={cn(
                    "group h-auto min-h-11 w-72 max-w-full flex-none shrink-0 snap-start justify-start gap-2 overflow-visible px-2 py-1.5 text-start whitespace-normal transition-none data-[state=active]:bg-muted data-[state=active]:text-foreground data-[state=active]:ring-1 data-[state=active]:ring-foreground",
                    selector === "side" && "@min-[48rem]:w-full",
                    classNames?.item,
                  )}
                >
                  <Avatar size="sm" aria-hidden="true">
                    {item.avatarSrc ? <AvatarImage src={item.avatarSrc} alt="" /> : null}
                    <AvatarFallback className="bg-muted text-foreground">{initials || <User className="size-3" />}</AvatarFallback>
                  </Avatar>
                  <span className="min-w-0 flex-1 text-start">
                    <span className="block wrap-anywhere">{item.author}</span>
                    {line ? <span className="block text-xs wrap-anywhere text-muted-foreground group-data-[state=active]:text-foreground">{line}</span> : null}
                  </span>
                  {preview ? (
                    <span dir="ltr" className="shrink-0 text-xs tabular-nums" style={{ unicodeBidi: "isolate" }} aria-hidden="true">
                      {preview}
                    </span>
                  ) : null}
                </TabsTrigger>
              )
            })}
          </TabsList>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true" data-slot="testimonial-spotlight-live">
        {announcement}
      </div>
    </Tabs>,
  )
}
