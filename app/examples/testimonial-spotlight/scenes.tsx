"use client"

import { MotionConfig } from "motion/react"

import { formatSceneCall, type Scene, type SceneFrame, type SceneRenderProps } from "@/app/catalog/scene-types"
import {
  TestimonialSpotlight,
  testimonialSpotlightLabels,
  testimonialSpotlightLabelsEn,
} from "@/registry/blocks/testimonial-spotlight"

import {
  dozen,
  empty,
  en,
  error as broken,
  esMX,
  filled,
  incomplete,
  layoutB,
  loading,
  long,
  narrow,
  noAvatar,
  noMetric,
  reduced,
  rtl,
  single,
  stress,
  type SpotlightFixture,
} from "./fixtures"

const frame: SceneFrame = { size: "desk", surface: "canvas", padding: "md" }

function SpotlightScene({ locale, log, fixture }: SceneRenderProps & { fixture: SpotlightFixture }) {
  const lang = fixture.lang ?? locale
  const labels = lang === "en" ? testimonialSpotlightLabelsEn : testimonialSpotlightLabels
  const body = (
    <TestimonialSpotlight
      label={lang === "en" ? "Workshop voices" : "Voces del taller"}
      items={fixture.items}
      layout={fixture.layout ?? "a"}
      locale={fixture.locale ?? (lang === "en" ? "en-US" : "es-MX")}
      loading={fixture.loading}
      error={fixture.error}
      labels={labels}
      onValueChange={(id) => log(formatSceneCall("onValueChange", [id]))}
      onRetry={fixture.error ? () => log(formatSceneCall("onRetry")) : undefined}
    />
  )
  const width = fixture.width ? (
    <div style={{ width: fixture.width }} className="max-w-full">
      {body}
    </div>
  ) : (
    body
  )
  const directed = fixture.dir ? <div dir={fixture.dir}>{width}</div> : width
  if (!fixture.reduced) return directed
  return <MotionConfig reducedMotion="always">{directed}</MotionConfig>
}

function scene(id: string, label: string, labelEn: string, fixture: SpotlightFixture): Scene {
  return {
    id,
    label,
    labelEn,
    frame,
    render: function Render(props) {
      return <SpotlightScene {...props} fixture={fixture} />
    },
  }
}

export const scenes: Scene[] = [
  scene("filled", "Lleno", "Filled", filled),
  scene("empty", "Vacío", "Empty", empty),
  scene("loading", "Cargando", "Loading", loading),
  scene("error", "Error", "Error", broken),
  scene("single", "Uno", "One", single),
  scene("dozen", "Doce", "Twelve", dozen),
  scene("stress", "Estrés", "Stress", stress),
  scene("long", "Cita larga", "Long quote", long),
  scene("no-avatar", "Sin avatar", "No avatar", noAvatar),
  scene("no-metric", "Sin métrica", "No metric", noMetric),
  scene("incomplete", "Incompleto", "Incomplete", incomplete),
  scene("rtl", "RTL", "RTL", rtl),
  scene("es-mx", "es-MX", "es-MX", esMX),
  scene("en", "EN", "EN", en),
  scene("narrow", "390 px", "390 px", narrow),
  scene("reduced", "Menos movimiento", "Reduced motion", reduced),
  scene("layout-b", "Variante B", "Layout B", layoutB),
]
