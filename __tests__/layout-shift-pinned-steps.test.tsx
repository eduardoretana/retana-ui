import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { PinnedSteps, type PinnedStep } from "@/registry/ui/pinned-steps"

const steps: PinnedStep[] = [
  { id: "dry", title: "Secado", body: "La puerta queda entreabierta.", visual: <span>Forma</span> },
  { id: "glaze", title: "Esmalte", body: "Doce minutos de meseta.", visual: <span>1.220 °C</span> },
]

describe("LS-CSS pinned-steps: el primer pintado lo decide el CSS, no useMinWidth", () => {
  it("el HTML del servidor sale en modo auto con la media query del corte", () => {
    const html = renderToString(<PinnedSteps label="Quema" steps={steps} />)
    expect(html).toContain('data-mode="auto"')
    expect(html).toMatch(/@media \(min-width: ?768px\) and \(prefers-reduced-motion: ?no-preference\)/)
  })

  it("trae las dos formas: la columna fija y el visual de cada paso; el CSS muestra una", () => {
    const html = renderToString(<PinnedSteps label="Quema" steps={steps} />)
    expect(html).toContain('data-slot="pinned-steps-visual"')
    expect((html.match(/<div[^>]*data-slot="pinned-step-visual"/g) ?? []).length).toBe(steps.length * 2)
  })

  it("el corte propio también va en la media query", () => {
    const html = renderToString(<PinnedSteps label="Quema" steps={steps} minWidth={1024} />)
    expect(html).toMatch(/@media \(min-width: ?1024px\)/)
  })
})
