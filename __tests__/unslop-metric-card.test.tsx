import { render } from "@testing-library/react"
import { beforeAll, describe, expect, it } from "vitest"

import * as metricCard from "@/registry/ui/metric-card"
import { MetricCard } from "@/registry/ui/metric-card"

/**
 * unslop-dashboard-craft · MetricCard (RUI-COPY-001/002).
 * Un delta sin base ("+12 %") no se puede leer: ¿contra qué? `comparisonLabel` pone la base
 * junto al delta, con juegos es-MX y EN.
 */
beforeAll(() => {
  globalThis.IntersectionObserver = class {
    constructor(private callback: IntersectionObserverCallback) {}
    observe(target: Element) {
      this.callback([{ isIntersecting: true, target } as IntersectionObserverEntry], this as unknown as IntersectionObserver)
    }
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
    root = null
    rootMargin = ""
    thresholds = []
  } as unknown as typeof IntersectionObserver
})

const NBSP = "\u00a0"

/** Texto que ve el lector: sin el medidor invisible (aria-hidden) del badge. */
function visibleText(node: Element | null) {
  const copy = node?.cloneNode(true) as Element | undefined
  copy?.querySelectorAll("[aria-hidden='true']").forEach((hidden) => hidden.remove())
  return copy?.textContent?.replace(/\s+/g, " ").trim()
}

describe("MetricCard · unslop-dashboard-craft", () => {
  it("UDC-METRIC-BASE: el delta lleva su base de comparación al lado", () => {
    render(<MetricCard label="Piezas cocidas" value={128} context="Horno 2" change={`+12${NBSP}%`} comparisonLabel="vs el mes pasado" />)
    const group = document.querySelector("[data-slot='metric-card-change-group']")
    expect(visibleText(group ?? null)).toBe("+12 % vs el mes pasado")
    expect(document.querySelector("[data-slot='metric-card-comparison']")).toHaveTextContent("vs el mes pasado")
  })

  it("UDC-METRIC-TREND: la base no cambia la tendencia ni el badge", () => {
    render(<MetricCard label="Grietas" value={3} context="Esta semana" change="-2" comparisonLabel="vs la semana pasada" />)
    expect(document.querySelector("[data-trend='down']")).toHaveTextContent("-2")
    expect(document.querySelector("[data-trend='down']")).not.toHaveTextContent("vs la semana pasada")
  })

  it("UDC-METRIC-PRESETS: juegos es-MX y EN con las mismas claves", () => {
    const { metricCardComparisonEs: es, metricCardComparisonEn: en } = metricCard as unknown as Record<string, Record<string, string>>
    expect(Object.keys(es).sort()).toEqual(["lastMonth", "lastPeriod", "lastWeek", "lastYear"])
    expect(Object.keys(en).sort()).toEqual(Object.keys(es).sort())
    expect(es.lastMonth).toBe("vs el mes pasado")
    expect(en.lastMonth).toBe("vs last month")
    expect(es.lastWeek).toBe("vs la semana pasada")
    expect(en.lastWeek).toBe("vs last week")
  })

  it("UDC-METRIC-NOBASE: sin comparisonLabel no inventa ninguna base", () => {
    render(<MetricCard label="Piezas" value={5} context="Horno" change="+1" />)
    expect(document.querySelector("[data-slot='metric-card-comparison']")).toBeNull()
    expect(document.querySelector("[data-slot='metric-card-change']")).toHaveTextContent("+1")
  })

  it("UDC-METRIC-NOCHANGE: una base sin delta no se pinta", () => {
    render(<MetricCard label="Piezas" value={5} context="Horno" comparisonLabel="vs el mes pasado" />)
    expect(document.querySelector("[data-slot='metric-card-comparison']")).toBeNull()
  })

  it("UDC-METRIC-LONG: una base larga sin espacios no desborda la tarjeta (envuelve)", () => {
    render(<MetricCard label="Piezas" value={5} context="Horno" change="+1" comparisonLabel={"vs".concat("ElMesPasadoEnElTallerDeOaxacaConUnNombreInterminable".repeat(2))} />)
    const base = document.querySelector("[data-slot='metric-card-comparison']")
    expect(base).not.toBeNull()
    expect(base?.className).toMatch(/wrap-anywhere|break-words|break-all/)
    expect(base?.className).toContain("min-w-0")
  })

  it("UDC-METRIC-FEATURED: sobre la tarjeta invertida la base se lee con el color de fondo", () => {
    render(<MetricCard featured label="Piezas" value={5} context="Horno" change="+1" comparisonLabel="vs el mes pasado" />)
    const base = document.querySelector("[data-slot='metric-card-comparison']")
    expect(base?.className).toContain("text-background")
    expect(base?.className).not.toContain("text-muted-foreground")
  })

  it("UDC-METRIC-SIZE: la base usa al menos text-xs (piso 12 px) y color muted", () => {
    render(<MetricCard label="Piezas" value={5} context="Horno" change="+1" comparisonLabel="vs el mes pasado" />)
    const base = document.querySelector("[data-slot='metric-card-comparison']")
    expect(base?.className).toContain("text-xs")
    expect(base?.className).toContain("text-muted-foreground")
    expect(base?.className).not.toMatch(/text-\[\d+px\]/)
  })
})
