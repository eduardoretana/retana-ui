import { render, screen } from "@testing-library/react"
import { beforeAll, describe, expect, it } from "vitest"

import { AnimatedCounter } from "@/registry/ui/animated-counter"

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

  it("jumps when reduceMotion is set, even if the system allows motion", () => {
    render(<AnimatedCounter value={12} label="Lotes" reduceMotion />)
    expect(screen.getByText("Lotes").closest("[data-slot='animated-counter']")).toHaveAttribute("data-motion", "reduce")
  })

  it("keeps a leading space in the suffix so 18 min does not collapse", () => {
    const { container } = render(<AnimatedCounter value={18} suffix=" min" />)
    const value = container.querySelector("[data-slot='animated-counter-value']")
    expect(value?.lastElementChild?.textContent).toBe(" min")
    expect(container.querySelector(".sr-only")).toHaveTextContent("18 min")
  })

  it("AC-16 keeps the suffix after the digits when an ancestor is rtl", () => {
    const { container } = render(
      <div dir="rtl">
        <AnimatedCounter value={900} suffix=" min" />
      </div>,
    )
    const value = container.querySelector("[data-slot='animated-counter-value']")
    expect(value?.lastElementChild).toHaveTextContent("min")
    expect(container.querySelector(".sr-only")).toHaveTextContent("900 min")
  })

  it("keeps the roll when reduceMotion is false", () => {
    render(<AnimatedCounter value={4} label="Hornos" reduceMotion={false} />)
    expect(document.querySelector("[data-slot='animated-counter']")).toHaveAttribute("data-motion", "off")
  })

  it("follows the system query when reduceMotion is omitted", () => {
    render(<AnimatedCounter value={4} label="Hornos" />)
    expect(document.querySelector("[data-slot='animated-counter']")).toHaveAttribute("data-motion", "off")
  })
})
