"use client"

import { useState } from "react"
import { MotionConfig } from "motion/react"

import { formatSceneCall, type Scene, type SceneFrame, type SceneRenderProps } from "@/app/catalog/scene-types"
import {
  TestimonialSpotlight,
  testimonialSpotlightLabelsEn,
  testimonialSpotlightLabelsEs,
} from "@/registry/blocks/testimonial-spotlight"

import {
  controlled,
  dark,
  empty,
  en,
  error as broken,
  filled,
  i18nLong,
  loading,
  longQuoteFixture,
  many,
  narrow,
  noAvatar,
  noMetric,
  partial,
  reduced,
  rtl,
  selectedLast,
  side,
  single,
  type SpotlightFixture,
} from "./fixtures"

const frame: SceneFrame = { size: "desk", surface: "canvas", padding: "md" }

function SpotlightScene({ locale, log, fixture }: SceneRenderProps & { fixture: SpotlightFixture }) {
  const lang = fixture.lang ?? locale
  const labels = lang === "en" ? testimonialSpotlightLabelsEn : testimonialSpotlightLabelsEs
  const [value, setValue] = useState(fixture.value ?? fixture.items[0]?.id ?? "")
  const body = (
    <div className="flex flex-col gap-3">
      {fixture.controlled ? (
        <button type="button" className="min-h-11 self-start rounded-md px-3 text-sm" onClick={() => setValue("hugo")}>
          {lang === "en" ? "Choose the last profile" : "Elegir el último perfil"}
        </button>
      ) : null}
      <TestimonialSpotlight
        label={lang === "en" ? "Customer voices" : "Voces"}
        items={fixture.items}
        selector={fixture.selector ?? "below"}
        locale={fixture.locale ?? (lang === "en" ? "en-US" : "es-MX")}
        labels={labels}
        loading={fixture.loading}
        error={fixture.error}
        value={fixture.controlled ? value : undefined}
        defaultValue={fixture.defaultValue}
        onValueChange={(id) => {
          log(formatSceneCall("onValueChange", [id]))
          if (fixture.controlled) setValue(id)
        }}
        onRetry={fixture.error ? () => log(formatSceneCall("onRetry")) : undefined}
      />
    </div>
  )
  const width = fixture.width ? <div style={{ width: "100%", maxWidth: fixture.width }}>{body}</div> : body
  const directed = fixture.dir ? <div dir={fixture.dir}>{width}</div> : width
  const themed = fixture.dark ? <div className="dark bg-background text-foreground">{directed}</div> : directed
  if (!fixture.reduced) return themed
  return <MotionConfig reducedMotion="always">{themed}</MotionConfig>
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
  scene("selected-last", "Último elegido", "Last selected", selectedLast),
  scene("empty", "Vacío", "Empty", empty),
  scene("loading", "Cargando", "Loading", loading),
  scene("error", "Error", "Error", broken),
  scene("single", "Un testimonio", "One", single),
  scene("many", "Muchos", "Many", many),
  scene("long-quote", "Cita larga", "Long quote", longQuoteFixture),
  scene("no-avatar", "Sin avatar", "No avatar", noAvatar),
  scene("no-metric", "Sin métrica", "No metric", noMetric),
  scene("partial", "Campos incompletos", "Partial fields", partial),
  scene("i18n-long", "Textos largos", "Long text", i18nLong),
  scene("rtl", "RTL", "RTL", rtl),
  scene("en", "English", "English", en),
  scene("narrow", "390 px", "390 px", narrow),
  scene("reduced", "Movimiento reducido", "Reduced motion", reduced),
  scene("controlled", "Controlado", "Controlled", controlled),
  scene("side", "Variante B", "Side", side),
  scene("dark", "Oscuro", "Dark", dark),
]
