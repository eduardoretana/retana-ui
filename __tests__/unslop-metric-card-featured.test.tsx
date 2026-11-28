import { render } from "@testing-library/react"
import { beforeAll, describe, expect, it } from "vitest"

import { MetricCard } from "@/registry/ui/metric-card"

/**
 * unslop-dashboard-craft · ronda de arreglo 1 (hallazgo de las capturas, RUI-CONTRAST-001).
 * La tarjeta `featured` invierte el fondo (bg-foreground) pero la cifra, el badge y los textos
 * seguían con colores del fondo normal: cifra negra sobre negro. Cada texto debe leerse sobre
 * la superficie invertida.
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

function renderFeatured() {
  render(<MetricCard featured label="Piezas" value={5} context="Horno" change="+1" comparisonLabel="vs el mes pasado" />)
  const root = document.querySelector("[data-slot='metric-card']")
  return {
    value: root?.querySelector("[data-slot='animated-counter']"),
    label: root?.querySelector("[data-slot='metric-card-label']"),
    context: root?.querySelector("[data-slot='metric-card-context']"),
    badge: root?.querySelector("[data-slot='metric-card-change']"),
  }
}

describe("MetricCard featured · legibilidad sobre la superficie invertida", () => {
  it("UDC-FEAT-VALUE: la cifra usa text-background, no text-foreground", () => {
    const { value } = renderFeatured()
    expect(value?.className).toContain("text-background")
    expect(value?.className).not.toContain("text-foreground")
  })

  it("UDC-FEAT-TEXT: etiqueta y contexto usan text-background con opacidad, no muted", () => {
    const { label, context } = renderFeatured()
    for (const node of [label, context]) {
      expect(node?.className).toContain("text-background/")
      expect(node?.className).not.toContain("text-muted-foreground")
    }
  })

  it("UDC-FEAT-BADGE: el badge del delta se lee sobre la superficie invertida", () => {
    const { badge } = renderFeatured()
    expect(badge?.className).toContain("text-background")
    expect(badge?.className).not.toMatch(/(?:^|\s)text-(?:primary|destructive|muted-foreground)(?:\s|$)/)
  })

  it("UDC-FEAT-PLAIN: sin featured nada de esto cambia", () => {
    render(<MetricCard label="Piezas" value={5} context="Horno" change="+1" />)
    const root = document.querySelector("[data-slot='metric-card']")
    expect(root?.querySelector("[data-slot='animated-counter']")?.className).toContain("text-foreground")
    expect(root?.querySelector("[data-slot='metric-card-context']")?.className).toContain("text-muted-foreground")
  })
})
