"use client"

import { MotionConfig } from "motion/react"

import { StressCase } from "@/app/examples/stress-case"
import { TestimonialSpotlight } from "@/registry/blocks/testimonial-spotlight"

import { empty, error as broken, filled, longQuoteFixture, many, noAvatar, noMetric, partial, rtl } from "../fixtures"

const token = "N".repeat(60)

export default function StressPage() {
  const crowd = Array.from({ length: 120 }, (_, index) => ({
    id: `c-${index}`,
    quote: index === 0 ? `${token} 🔥` : "Una frase.",
    author: index === 0 ? token : `Persona ${index}`,
    role: index === 3 ? "" : "Sala",
    organization: index === 3 ? "" : "Clínica Mirador",
    metric: index === 2 ? undefined : { value: index, label: "turnos" },
  }))
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8">
      <h1 className="text-2xl font-semibold">Estrés · Testimonio destacado</h1>
      <StressCase label="Vacío">
        <TestimonialSpotlight label="Voces" items={empty.items} />
      </StressCase>
      <StressCase label="Uno">
        <TestimonialSpotlight label="Voces" items={filled.items.slice(0, 1)} locale="es-MX" />
      </StressCase>
      <StressCase label="Doce · debajo">
        <TestimonialSpotlight label="Voces" items={many.items} selector="below" locale="es-MX" />
      </StressCase>
      <StressCase label="Veinticuatro ancho">
        <TestimonialSpotlight
          label="Voces anchas"
          locale="es-MX"
          items={Array.from({ length: 24 }, (_, index) => ({
            id: `wide-${index}`,
            quote: "El lote salió parejo.",
            author: `Ancho ${index + 1}`,
            role: "Archivo",
            organization: "Logística Naranjo",
            metric: { value: index + 1, suffix: "%", label: "trámites" },
          }))}
        />
      </StressCase>
      <StressCase label="Veinticuatro" width={390}>
        <TestimonialSpotlight
          label="Voces"
          locale="es-MX"
          items={Array.from({ length: 24 }, (_, index) => ({
            id: `n-${index}`,
            quote: "El lote salió parejo.",
            author: `Persona ${index + 1}`,
            role: "Archivo",
            organization: "Logística Naranjo",
            metric: { value: index + 1, suffix: "%", label: "trámites" },
          }))}
        />
      </StressCase>
      <StressCase label="Ciento veinte">
        <TestimonialSpotlight label="Voces" items={crowd} selector="below" />
      </StressCase>
      <StressCase label="Cargando">
        <TestimonialSpotlight label="Voces" items={filled.items} loading />
      </StressCase>
      <StressCase label="Error">
        <TestimonialSpotlight label="Voces" items={[]} error={broken.error} onRetry={() => {}} />
      </StressCase>
      <StressCase label="Cita larga" width={390}>
        <TestimonialSpotlight label="Voces" items={longQuoteFixture.items} locale="es-MX" />
      </StressCase>
      <StressCase label="Sin avatar">
        <TestimonialSpotlight label="Voces" items={noAvatar.items} locale="es-MX" />
      </StressCase>
      <StressCase label="Sin métrica">
        <TestimonialSpotlight label="Voces" items={noMetric.items} locale="es-MX" />
      </StressCase>
      <StressCase label="Incompleto">
        <TestimonialSpotlight label="Voces" items={partial.items} locale="es-MX" />
      </StressCase>
      <StressCase label="60 caracteres" width={320}>
        <TestimonialSpotlight label="Voces" items={[{ id: "t", quote: token, author: token, role: token, organization: "Clínica Mirador", metric: { value: 900, label: token } }]} />
      </StressCase>
      <StressCase label="Apretado por un hermano">
        <div className="flex items-start gap-3">
          <div className="w-40 shrink-0 rounded-md border border-border p-3 text-sm">Hermano</div>
          <div className="min-w-0 flex-1">
            <TestimonialSpotlight label="Voces" items={filled.items} locale="es-MX" />
          </div>
        </div>
      </StressCase>
      <StressCase label="RTL" width={390}>
        <div dir="rtl">
          <TestimonialSpotlight label="أصوات" items={rtl.items} />
        </div>
      </StressCase>
      <StressCase label="Variante B" width={390}>
        <TestimonialSpotlight label="Voces" items={filled.items} selector="side" locale="es-MX" />
      </StressCase>
      <StressCase label="Menos movimiento">
        <MotionConfig reducedMotion="always">
          <TestimonialSpotlight label="Voces" items={filled.items} locale="es-MX" />
        </MotionConfig>
      </StressCase>
    </main>
  )
}
