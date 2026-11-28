import { readFileSync, existsSync } from "node:fs"
import path from "node:path"

import { render } from "@testing-library/react"
import { beforeAll, describe, expect, it } from "vitest"

import { Demo as MetricCardDemo } from "@/app/examples/metric-card/demo"
import { AdminChartsDemo } from "@/app/examples/admin-charts/demo"
import { OverviewDashboardDemo } from "@/app/examples/overview-dashboard/demo"

/**
 * unslop-dashboard-craft · fixtures, demos, artefactos, atribución y reglas de oficio.
 * Los barridos de fuente son el boceto local de RUI-TYPE-002 / RUI-CHROME-001 / RUI-STAT-001.
 */
const root = process.cwd()
const read = (rel: string) => readFileSync(path.join(root, rel), "utf8")
type RegistryItem = { name: string; docs?: string; meta?: { api?: { name: string; description?: string }[]; usage?: string } }
const registry = JSON.parse(read("registry.json")) as { items: RegistryItem[] }
const item = (name: string) => {
  const found = registry.items.find((entry) => entry.name === name)
  if (!found) throw new Error(`registry.json sin ${name}`)
  return found
}
const apiProps = (name: string) => (item(name).meta?.api ?? []).map((row) => row.name)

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
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

describe("demos y fixtures · unslop-dashboard-craft", () => {
  it("UDC-DEMO-ES: el demo de metric-card dice '+12 % vs el mes pasado' en es-MX", () => {
    const { container } = render(<MetricCardDemo />)
    expect(container.textContent?.replace(/\s+/g, " ")).toContain("+12 % vs el mes pasado")
  })

  it("UDC-DEMO-EN: el demo de metric-card trae también el juego EN", () => {
    const { container } = render(<MetricCardDemo />)
    expect(container.textContent?.replace(/\s+/g, " ")).toMatch(/\+12 % vs last month/)
  })

  it("UDC-DEMO-ADMIN: el demo de admin-charts no trae mini-gráficos bajo la cifra", () => {
    const { container } = render(<AdminChartsDemo />)
    const firstRow = container.querySelector("[data-slot='stat-card']")?.parentElement
    expect(firstRow).not.toBeNull()
    expect(firstRow?.querySelectorAll("svg")).toHaveLength(0)
  })

  it("UDC-DEMO-OVERVIEW: el demo de overview rompe la fila de gemelas con una protagonista", () => {
    const { container } = render(<OverviewDashboardDemo />)
    expect(container.querySelectorAll("[data-slot='stat-card'][data-featured]")).toHaveLength(1)
    expect(container.querySelector("[data-slot='overview-stats']")).not.toBeNull()
    expect(container.querySelector("[data-slot='overview-stats'] svg")).toBeNull()
  })

  it("UDC-DEMO-USAGE: ni el uso ni el demo piden sparkline sin pedir showSparkline", () => {
    for (const rel of ["app/examples/admin-charts/demo.tsx", "app/examples/overview-dashboard/demo.tsx"]) {
      expect(read(rel), rel).not.toMatch(/sparkline[=:]/)
    }
    expect(item("admin-charts").meta?.usage ?? "").not.toMatch(/sparkline=\{/)
  })
})

describe("registry.json · unslop-dashboard-craft", () => {
  it("UDC-API-METRIC: metric-card documenta comparisonLabel y los juegos", () => {
    expect(apiProps("metric-card")).toContain("comparisonLabel")
    const text = JSON.stringify(item("metric-card"))
    expect(text).toContain("metricCardComparisonEs")
    expect(text).toContain("metricCardComparisonEn")
  })

  it("UDC-API-STAT: admin-charts documenta showSparkline (opt-in desaconsejado) y featured", () => {
    expect(apiProps("admin-charts")).toEqual(expect.arrayContaining(["showSparkline", "featured"]))
    const row = (item("admin-charts").meta?.api ?? []).find((entry) => entry.name === "showSparkline")
    expect(row?.description ?? "").toMatch(/desaconsej|discourag/i)
  })

  it("UDC-API-OVERVIEW: overview-dashboard documenta featureFirst y showSparkline", () => {
    expect(apiProps("overview-dashboard")).toEqual(expect.arrayContaining(["featureFirst", "showSparkline"]))
  })

  it("UDC-API-BUILD: public/r refleja las props nuevas (registry:build al día)", () => {
    expect(read("public/r/metric-card.json")).toContain("comparisonLabel")
    expect(read("public/r/admin-charts.json")).toContain("showSparkline")
    expect(read("public/r/overview-dashboard.json")).toContain("featureFirst")
  })
})

describe("atribución CC BY 4.0 · unslop-dashboard-craft", () => {
  const need = ["unslop", "Damir Sokolovsky", "@heydamir", "https://github.com/heydamir/unslop", "CC BY 4.0"]
  it("UDC-NOTICE: NOTICE atribuye a unslop con autor, enlace y nota de cambios", () => {
    const notice = read("NOTICE")
    for (const piece of need) expect(notice, piece).toContain(piece)
    expect(notice).toMatch(/cambios|changes/i)
  })

  it("UDC-DOCS: cada pieza tocada lleva la atribución en su docs", () => {
    for (const name of ["metric-card", "admin-charts", "overview-dashboard"]) {
      const docs = item(name).docs ?? ""
      for (const piece of need) expect(docs, `${name}: ${piece}`).toContain(piece)
    }
  })
})

describe("flujo ui-system · unslop-dashboard-craft", () => {
  it("UDC-SPEC: spec LITE y estado con el id", () => {
    expect(existsSync(path.join(root, "ui/specs/unslop-dashboard-craft.md"))).toBe(true)
    expect(read("ui/specs/unslop-dashboard-craft.md")).toContain("profile: LITE")
    expect(read("ui/status/unslop-dashboard-craft.ui-status.yaml")).toContain("spec_id: unslop-dashboard-craft")
  })
})

describe("oficio · barrido de fuente (RUI-TYPE-002, RUI-CHROME-001, RUI-TYPE-001)", () => {
  const files = [
    "registry/ui/admin-charts.tsx",
    "registry/ui/metric-card.tsx",
    "registry/ui/overview-dashboard.tsx",
    "app/examples/admin-charts/preview.tsx",
    "app/examples/metric-card/preview.tsx",
    "app/examples/overview-dashboard/preview.tsx",
    "app/examples/admin-charts/demo.tsx",
    "app/examples/metric-card/demo.tsx",
    "app/examples/overview-dashboard/demo.tsx",
  ]
  it.each(files)("UDC-SWEEP: %s sin texto bajo 12 px", (rel) => {
    expect(read(rel)).not.toMatch(/text-\[(?:[0-9]|1[01])px\]/)
  })
  it.each(files)("UDC-SWEEP-CASE: %s sin versalitas con tracking en etiquetas de producto", (rel) => {
    const source = read(rel)
    expect(source).not.toMatch(/\buppercase\b/)
    expect(source).not.toMatch(/tracking-(?:wide|wider|widest)\b/)
  })
  it.each(files)("UDC-SWEEP-CHROME: %s sin degradados, glow ni pulso decorativos", (rel) => {
    const source = read(rel)
    expect(source).not.toMatch(/bg-gradient-|bg-linear-|\b(?:from|via|to)-(?:primary|chart|accent|foreground|background)/)
    expect(source).not.toMatch(/animate-(?:pulse|ping)\b/)
    expect(source).not.toMatch(/shadow-\[/)
  })
})
