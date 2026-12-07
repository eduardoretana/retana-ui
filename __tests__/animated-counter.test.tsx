import { render, screen } from "@testing-library/react"
import { MotionConfig } from "motion/react"
import { afterEach, beforeAll, describe, expect, it } from "vitest"

import { AnimatedCounter } from "@/registry/ui/animated-counter"
import { setMotionPreference } from "@/registry/ui/motion-preference"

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

afterEach(() => {
  setMotionPreference("system")
})

describe("AnimatedCounter", () => {
  it("exposes the formatted value to assistive tech", () => {
    render(<AnimatedCounter value={1280} prefix="$" suffix=" MXN" label="Workshop" />)
    expect(screen.getByText("Workshop")).toBeInTheDocument()
    expect(screen.getByText("$1,280 MXN")).toBeInTheDocument()
  })

  it("keeps fraction digits", () => {
    render(<AnimatedCounter value={12.5} decimals={1} />)
    expect(screen.getByText("12.5")).toBeInTheDocument()
  })

  it("jumps when motion-preference is reduce, even if the system allows motion", () => {
    setMotionPreference("reduce")
    render(<AnimatedCounter value={12} label="Lotes" />)
    expect(screen.getByText("Lotes").closest("[data-slot='animated-counter']")).toHaveAttribute("data-motion", "reduce")
  })

  it("keeps motion when the explicit preference is full and the system allows it", () => {
    setMotionPreference("full")
    render(<AnimatedCounter value={4} label="Hornos" />)
    expect(document.querySelector("[data-slot='animated-counter']")).toHaveAttribute("data-motion", "off")
  })

  it("follows the system query when the stored choice is system", () => {
    setMotionPreference("system")
    render(<AnimatedCounter value={4} label="Hornos" />)
    expect(document.querySelector("[data-slot='animated-counter']")).toHaveAttribute("data-motion", "off")
  })

  it("jumps when a preview forces reduced motion with MotionConfig", () => {
    setMotionPreference("system")
    render(
      <MotionConfig reducedMotion="always">
        <AnimatedCounter value={9} label="Tandas" />
      </MotionConfig>,
    )
    expect(document.querySelector("[data-slot='animated-counter']")).toHaveAttribute("data-motion", "reduce")
  })
})
