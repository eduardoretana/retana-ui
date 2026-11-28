import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import AdminChartsPreview from "@/app/examples/admin-charts/preview"
import OverviewPreview from "@/app/examples/overview-dashboard/preview"
import { OverviewDashboard, type OverviewStat } from "@/registry/ui/overview-dashboard"

/**
 * unslop-dashboard-craft · OverviewDashboard y previews (RUI-STAT-001, RUI-LAYOUT-010, RUI-TYPE-001).
 */
const stats: OverviewStat[] = [
  { id: "visitors", label: "Visitantes", value: 1284, previous: 1100, sparkline: [12, 18, 16, 22, 20, 28], caption: "vs la semana anterior" },
  { id: "views", label: "Páginas", value: 2408, previous: 2300, sparkline: [30, 28, 34, 32, 40, 36], caption: "vs la semana anterior" },
  { id: "calls", label: "Llamadas", value: 4, previous: 6, caption: "vs la semana anterior" },
  { id: "projects", label: "En portada", value: 6, previous: 6 },
]

const trend = [
  { label: "Lun", visitors: 120, views: 240 },
  { label: "Mar", visitors: 140, views: 260 },
]

function renderOverview(extra: Partial<React.ComponentProps<typeof OverviewDashboard>> = {}, list: OverviewStat[] = stats) {
  return render(<OverviewDashboard stats={list} trend={trend} upcoming={[]} counts={[]} {...extra} />)
}

describe("OverviewDashboard · unslop-dashboard-craft", () => {
  it("UDC-OV-SLOTS: pinta una stat-card por métrica dentro de overview-stats", () => {
    const { container } = renderOverview()
    const row = container.querySelector("[data-slot='overview-stats']")
    expect(row).not.toBeNull()
    expect(row?.querySelectorAll("[data-slot='stat-card']")).toHaveLength(4)
  })

  it("UDC-OV-NOSPARK: ninguna tarjeta de métrica lleva mini-gráfico por defecto", () => {
    const { container } = renderOverview()
    const row = container.querySelector("[data-slot='overview-stats']")
    expect(row).not.toBeNull()
    expect(row?.querySelector("svg")).toBeNull()
  })

  it("UDC-OV-OPTIN: showSparkline devuelve el mini-gráfico solo a quien trae datos", () => {
    const { container } = renderOverview({ showSparkline: true })
    expect(container.querySelectorAll("[data-slot='overview-stats'] svg")).toHaveLength(2)
  })

  it("UDC-OV-HIERARCHY: la primera métrica es la protagonista y el resto no", () => {
    const { container } = renderOverview()
    const cards = [...container.querySelectorAll("[data-slot='stat-card']")]
    expect(cards.map((card) => card.hasAttribute("data-featured"))).toEqual([true, false, false, false])
  })

  it("UDC-OV-EXPLICIT: una métrica con featured gana sobre la primera", () => {
    const list = stats.map((stat) => (stat.id === "calls" ? { ...stat, featured: true } : stat))
    const { container } = renderOverview({}, list)
    const cards = [...container.querySelectorAll("[data-slot='stat-card']")]
    expect(cards.map((card) => card.hasAttribute("data-featured"))).toEqual([false, false, true, false])
  })

  it("UDC-OV-FEATURE-OFF: featureFirst={false} conserva la cuadrícula pareja", () => {
    const { container } = renderOverview({ featureFirst: false })
    expect(container.querySelectorAll("[data-slot='stat-card']")).toHaveLength(4)
    expect(container.querySelectorAll("[data-slot='stat-card'][data-featured]")).toHaveLength(0)
  })

  it("UDC-OV-NOTWINS: la fila de métricas ya no es una cuadrícula de 4 columnas iguales", () => {
    const { container } = renderOverview()
    const row = container.querySelector("[data-slot='overview-stats']")
    expect(row).not.toBeNull()
    expect(row?.className).not.toContain("xl:grid-cols-4")
  })

  it("UDC-OV-ONE: con una sola métrica no hay jerarquía que fingir", () => {
    const { container } = renderOverview({}, stats.slice(0, 1))
    expect(container.querySelectorAll("[data-slot='stat-card']")).toHaveLength(1)
    expect(container.querySelectorAll("[data-slot='stat-card'][data-featured]")).toHaveLength(0)
  })
})

describe("previews · unslop-dashboard-craft", () => {
  it("UDC-PREVIEW-OVERVIEW: sin barras h-1, sin texto bajo 12 px y con jerarquía", () => {
    const { container } = render(<OverviewPreview />)
    expect(container.querySelector(".h-1, .h-1\\.5")).toBeNull()
    expect(container.innerHTML).not.toMatch(/text-\[(?:[0-9]|1[01])px\]/)
    expect(container.querySelectorAll("[data-featured]")).toHaveLength(1)
  })

  it("UDC-PREVIEW-OVERVIEW-NOTWINS: la fila de métricas no son 4 columnas iguales", () => {
    const { container } = render(<OverviewPreview />)
    expect(container.innerHTML).not.toContain("grid-cols-4")
  })

  it("UDC-PREVIEW-ADMIN: admin-charts sin barras h-1.5 bajo la cifra ni texto bajo 12 px", () => {
    const { container } = render(<AdminChartsPreview />)
    expect(container.querySelector(".h-1, .h-1\\.5")).toBeNull()
    expect(container.innerHTML).not.toMatch(/text-\[(?:[0-9]|1[01])px\]/)
  })
})
