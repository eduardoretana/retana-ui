"use client"

import { StressCase } from "@/app/examples/stress-case"
import * as Piece from "@/registry/ui/metric-card"
import { MetricCard, metricCardComparisonEn, metricCardComparisonEs } from "@/registry/ui/metric-card"
import Preview from "../preview"

const long = "a".repeat(60)

export default function StressPage() {
  const exported = Object.keys(Piece).find((key) => key !== "default") ?? "metric-card"
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8">
      <h1 className="text-2xl font-semibold">Estrés · Tarjeta de métrica</h1>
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
      <StressCase label="Base de comparación larga, 320px" width={320}>
        <div className="flex flex-col gap-3">
          <MetricCard label="Piezas cocidas" value={128} context="Horno 2" change={"+12\u00a0%"} comparisonLabel={metricCardComparisonEs.lastMonth} />
          <MetricCard label="Pieces fired" value={0} context="Kiln 2" change={"−100\u00a0%"} comparisonLabel={metricCardComparisonEn.lastYear} />
          <MetricCard label={long} value={1234567} context={long} change={"+1234\u00a0%"} comparisonLabel={`vs ${long}${long}`} />
          <MetricCard featured label="Piezas" value={5} context="Horno" change="+1" comparisonLabel={metricCardComparisonEs.lastWeek} />
        </div>
      </StressCase>
      <StressCase label="Base de comparación, RTL" width={320}>
        <div dir="rtl">
          <MetricCard label="القطع" value={128} context="الفرن" change="+12" comparisonLabel="مقارنة بالشهر الماضي" />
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
