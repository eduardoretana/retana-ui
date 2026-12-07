import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AnimatedCounter } from "@/registry/ui/animated-counter"

window.matchMedia = (query: string) =>
  ({
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList

describe("AnimatedCounter system reduced motion", () => {
  it("follows prefers-reduced-motion when reduceMotion is omitted", () => {
    render(<AnimatedCounter value={8} label="Lotes" />)
    expect(screen.getByText("Lotes").closest("[data-slot='animated-counter']")).toHaveAttribute("data-motion", "reduce")
  })

  it("lets reduceMotion false keep the roll against the system query", () => {
    render(<AnimatedCounter value={8} label="Lotes" reduceMotion={false} />)
    expect(document.querySelector("[data-slot='animated-counter']")).toHaveAttribute("data-motion", "off")
  })
})
