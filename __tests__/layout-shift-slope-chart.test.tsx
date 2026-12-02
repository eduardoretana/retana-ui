import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { SlopeChart } from "@/registry/ui/slope-chart"

const data = [
  { key: "a", label: "Galería", start: 18, end: 27 },
  { key: "b", label: "Mayoreo", start: 32, end: 21 },
]

// jsdom mide 0 de ancho: es justo el primer pintado del servidor, antes del ResizeObserver.
describe("LS-RESERVE slope-chart: el alto se reserva antes de medir el ancho", () => {
  it("la fila de columnas y el área de la gráfica existen con su alto aunque el ancho sea 0", () => {
    const { container } = render(<SlopeChart data={data} label="Pedidos" startLabel="Antes" endLabel="Después" />)
    const plot = container.querySelector("[data-slot=slope-chart-plot]") as HTMLElement | null
    expect(plot).not.toBeNull()
    expect(plot!.style.height).toBe("200px")
    expect(container.querySelector("[data-slot=slope-chart-columns]")).toHaveClass("h-7")
  })

  it("respeta el alto explícito", () => {
    const { container } = render(<SlopeChart data={data} label="Pedidos" startLabel="Antes" endLabel="Después" height={160} />)
    expect((container.querySelector("[data-slot=slope-chart-plot]") as HTMLElement).style.height).toBe("160px")
  })

  it("sin ancho todavía no dibuja el SVG ni las etiquetas (no hay coordenadas)", () => {
    const { container } = render(<SlopeChart data={data} label="Pedidos" startLabel="Antes" endLabel="Después" />)
    expect(container.querySelector("[data-slot=slope-chart-plot] svg")).toBeNull()
  })
})
