"use client"

import { MotionConfig } from "motion/react"

import { StressCase } from "@/app/examples/stress-case"
import { TestimonialSpotlight, type TestimonialSpotlightItem } from "@/registry/blocks/testimonial-spotlight"

import { dozen, empty, error as broken, filled, incomplete, long, noAvatar, noMetric, rtl, stress } from "../fixtures"

const token = "N".repeat(60)

const hostile: TestimonialSpotlightItem = {
  id: "token",
  quote: `${token} 🔥 El lote salió parejo.`,
  author: token,
  role: token,
  org: "Taller Bruma",
  metric: { value: 12840, label: token },
}

export default function StressPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8">
      <h1 className="text-2xl font-semibold">Estrés · Testimonios en foco</h1>
      <StressCase label="Vacío">
        <TestimonialSpotlight label="Voces del taller" items={empty.items} />
      </StressCase>
      <StressCase label="Cargando">
        <TestimonialSpotlight label="Voces del taller" items={filled.items} loading />
      </StressCase>
      <StressCase label="Error">
        <TestimonialSpotlight label="Voces del taller" items={[]} error={broken.error} onRetry={() => {}} />
      </StressCase>
      <StressCase label="Uno">
        <TestimonialSpotlight label="Voces del taller" items={filled.items.slice(0, 1)} />
      </StressCase>
      <StressCase label="Realista · variante A">
        <TestimonialSpotlight label="Voces del taller" items={filled.items} layout="a" />
      </StressCase>
      <StressCase label="Variante B">
        <TestimonialSpotlight label="Voces del taller" items={filled.items} layout="b" />
      </StressCase>
      <StressCase label="Doce">
        <TestimonialSpotlight label="Voces del taller" items={dozen.items} layout="b" />
      </StressCase>
      <StressCase label="Veinticuatro">
        <TestimonialSpotlight label="Voces del taller" items={stress.items} layout="b" />
      </StressCase>
      <StressCase label="Cita larga">
        <TestimonialSpotlight label="Voces del taller" items={long.items} />
      </StressCase>
      <StressCase label="Sin avatar">
        <TestimonialSpotlight label="Voces del taller" items={noAvatar.items} />
      </StressCase>
      <StressCase label="Sin métrica">
        <TestimonialSpotlight label="Voces del taller" items={noMetric.items} />
      </StressCase>
      <StressCase label="Incompleto">
        <TestimonialSpotlight label="Voces del taller" items={incomplete.items} />
      </StressCase>
      <StressCase label="60 caracteres sin espacio, emoji" width={390}>
        <TestimonialSpotlight label="Voces del taller" items={[hostile]} layout="a" />
      </StressCase>
      <StressCase label="320 px" width={320}>
        <TestimonialSpotlight label="Voces del taller" items={filled.items} layout="a" />
      </StressCase>
      <StressCase label="390 px · variante A" width={390}>
        <TestimonialSpotlight label="Voces del taller" items={filled.items} layout="a" />
      </StressCase>
      <StressCase label="390 px · variante B" width={390}>
        <TestimonialSpotlight label="Voces del taller" items={filled.items} layout="b" />
      </StressCase>
      <StressCase label="Apretado por un hermano">
        <div className="flex max-w-full items-start gap-3">
          <div className="w-40 shrink-0 rounded-md border border-border p-3 text-sm">Hermano</div>
          <div className="min-w-0 flex-1">
            <TestimonialSpotlight label="Voces del taller" items={[hostile, ...filled.items]} />
          </div>
        </div>
      </StressCase>
      <StressCase label="Muy ancho">
        <div className="w-[1200px] max-w-none">
          <TestimonialSpotlight label="Voces del taller" items={filled.items} layout="a" />
        </div>
      </StressCase>
      <StressCase label="RTL" width={390}>
        <div dir="rtl">
          <TestimonialSpotlight label="أصوات الورشة" items={rtl.items} locale="es-MX" />
        </div>
      </StressCase>
      <StressCase label="Menos movimiento">
        <MotionConfig reducedMotion="always">
          <TestimonialSpotlight label="Voces del taller" items={filled.items} />
        </MotionConfig>
      </StressCase>
    </main>
  )
}
