import { render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import { AnimatedCounter } from "@/registry/ui/animated-counter"
import { setMotionPreference } from "@/registry/ui/motion-preference"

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

afterEach(() => {
  setMotionPreference("system")
})

describe("AnimatedCounter motion preference over the system query", () => {
  it("follows prefers-reduced-motion when the choice is system", () => {
    setMotionPreference("system")
    render(<AnimatedCounter value={8} label="Lotes" />)
    expect(screen.getByText("Lotes").closest("[data-slot='animated-counter']")).toHaveAttribute("data-motion", "reduce")
  })

  it("lets an explicit full preference keep the roll against the system query", () => {
    setMotionPreference("full")
    render(<AnimatedCounter value={8} label="Lotes" />)
    expect(document.querySelector("[data-slot='animated-counter']")).toHaveAttribute("data-motion", "off")
  })
})
