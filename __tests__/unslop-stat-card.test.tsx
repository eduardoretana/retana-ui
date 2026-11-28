import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { StatCard } from "@/registry/ui/admin-charts"

/**
 * unslop-dashboard-craft · StatCard (RUI-STAT-001, RUI-LAYOUT-010).
 * Una tarjeta de métrica no lleva mini-gráfico bajo la cifra por defecto: el delta con su base
 * ya dice la tendencia. El sparkline queda como opt-in (`showSparkline`).
 */
const spark = [12, 18, 16, 22, 20, 28]

describe("StatCard · unslop-dashboard-craft", () => {
  it("UDC-STAT-DEFAULT: sin showSparkline no pinta mini-gráfico aunque haya datos", () => {
    const { container } = render(<StatCard label="Visitantes" value={1284} previous={1100} sparkline={spark} caption="vs la semana anterior" />)
    expect(container.querySelector("svg")).toBeNull()
  })

  it("UDC-STAT-OPTIN: con showSparkline pinta el mini-gráfico decorativo", () => {
    const { container } = render(<StatCard label="Visitantes" value={1284} previous={1100} sparkline={spark} showSparkline />)
    const svg = container.querySelector("svg")
    expect(svg).not.toBeNull()
    expect(svg).toHaveAttribute("aria-hidden", "true")
  })

  it("UDC-STAT-SLOT: la tarjeta se identifica como stat-card", () => {
    const { container } = render(<StatCard label="Llamadas" value={4} />)
    expect(container.querySelector("[data-slot='stat-card']")).not.toBeNull()
  })

  it("UDC-STAT-FEATURED: featured marca la tarjeta y agranda la cifra", () => {
    const { container } = render(<StatCard label="Visitantes" value={1284} featured />)
    const card = container.querySelector("[data-slot='stat-card']")
    expect(card).toHaveAttribute("data-featured")
    expect(card?.querySelector("[data-slot='card-title']")?.className).toContain("text-4xl")
  })

  it("UDC-STAT-PLAIN: sin featured la cifra se queda en text-2xl y no hay data-featured", () => {
    const { container } = render(<StatCard label="Visitantes" value={1284} />)
    const card = container.querySelector("[data-slot='stat-card']")
    expect(card).not.toHaveAttribute("data-featured")
    expect(card?.querySelector("[data-slot='card-title']")?.className).toContain("text-2xl")
  })

  it("UDC-STAT-BASE: el delta lleva su base de comparación", () => {
    const { container } = render(<StatCard label="Visitantes" value={1284} previous={1100} caption="vs la semana anterior" />)
    expect(container.textContent).toMatch(/\+17%\s+vs la semana anterior/)
  })

  it("UDC-STAT-NOBARS: ninguna barra decorativa h-1 bajo la cifra", () => {
    const { container } = render(<StatCard label="Visitantes" value={1284} previous={1100} sparkline={spark} showSparkline />)
    expect(container.querySelector(".h-1, .h-1\\.5")).toBeNull()
  })
})
