"use client"

import { StressCase } from "@/app/examples/stress-case"
import * as Piece from "@/registry/ui/overview-dashboard"
import { OverviewDashboard } from "@/registry/ui/overview-dashboard"
import Preview from "../preview"

const long = "a".repeat(60)

export default function StressPage() {
  const exported = Object.keys(Piece).find((key) => key !== "default") ?? "overview-dashboard"
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8">
      <h1 className="text-2xl font-semibold">Estrés · Panel de resumen</h1>
      <StressCase label="320px" width={320}>
        <Preview />
      </StressCase>
      <StressCase label="Ancho">
        <div className="w-[960px] max-w-none">
          <Preview />
        </div>
      </StressCase>
      <StressCase label="RTL" width={320}>
        <div dir="rtl">
          <Preview />
        </div>
      </StressCase>
      <StressCase label="Panel real con datos extremos, 320px" width={320}>
        <OverviewDashboard
          title="Resumen"
          trend={[{ label: "Lun", visitors: 0, views: 0 }, { label: "Mar", visitors: 1, views: 1 }]}
          upcoming={[]}
          counts={[]}
          stats={[
            { id: "a", label: long, value: 1234567890, previous: 1, caption: `vs ${long}` },
            { id: "b", label: "Cero", value: 0, previous: 0, caption: "vs la semana anterior" },
            { id: "c", label: "Negativo", value: -42, previous: 10, caption: "vs la semana anterior" },
            { id: "d", label: "Sin previo", value: 7 },
          ]}
        />
      </StressCase>
      <StressCase label="Panel con una sola métrica y con featureFirst=false" width={640}>
        <div className="flex flex-col gap-6">
          <OverviewDashboard title="Una métrica" trend={[]} upcoming={[]} counts={[]} stats={[{ id: "a", label: "Visitantes", value: 1284, previous: 1100, caption: "vs la semana anterior" }]} />
          <OverviewDashboard
            title="Cuadrícula pareja"
            featureFirst={false}
            trend={[]}
            upcoming={[]}
            counts={[]}
            stats={[
              { id: "a", label: "Visitantes", value: 1284, previous: 1100, caption: "vs la semana anterior" },
              { id: "b", label: "Páginas", value: 2408, previous: 2300, sparkline: [1, 3, 2, 4], caption: "vs la semana anterior" },
            ]}
            showSparkline
          />
        </div>
      </StressCase>
      <StressCase label="Vacío, una palabra y 60 caracteres">
        <p className="text-sm text-muted-foreground">{exported}</p>
        <p className="text-sm">Horno</p>
        <p className="break-all text-sm">{long}</p>
        <p className="text-sm" dir="rtl">
          مرحبا
        </p>
      </StressCase>
    </main>
  )
}
