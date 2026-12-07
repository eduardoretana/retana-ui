import { readFileSync } from "node:fs"
import { renderToString } from "react-dom/server"

import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { scenes } from "@/app/examples/testimonial-spotlight/scenes"
import { filled, longQuoteFixture } from "@/app/examples/testimonial-spotlight/fixtures"
import {
  ANNOUNCE_MS,
  TestimonialSpotlight,
  testimonialSpotlightLabelsEn,
  testimonialSpotlightLabelsEs,
} from "@/registry/blocks/testimonial-spotlight"
import { initialsOf, resolveValue, viewState } from "@/registry/lib/testimonial-spotlight"
import { setMotionPreference } from "@/registry/ui/motion-preference"

const CLEANROOM =
  "Clean-room de una plantilla de pago (shadcn/studio Ship): solo se tomó la idea, el layout y la interacción; no se copió código, textos, nombres, cifras ni assets."

const FORBIDDEN = [
  "Okonkwo",
  "Kitecraft",
  "Lindqvist",
  "Pallet",
  "Sofia Marín",
  "Bramble",
  "Marchetti",
  "Quillstack",
  "FIELD NOTES",
  "Teams that stopped",
  "900 lines",
  "Marina",
  "Mira",
  "Teo",
  "Theo",
]

const items = filled.items

afterEach(() => {
  setMotionPreference("system")
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function ui(extra?: Partial<React.ComponentProps<typeof TestimonialSpotlight>>) {
  return <TestimonialSpotlight label="Voces" items={items} locale="es-MX" labels={testimonialSpotlightLabelsEs} {...extra} />
}

describe("testimonial spotlight", () => {
  it("selects one profile and calls onValueChange once", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(ui({ onValueChange }))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName(/Valeria Cantú/)
    await user.click(screen.getByRole("tab", { name: /Ramiro Ibarra/ }))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith("ramiro")
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Ya nadie pregunta")
    await user.click(screen.getByRole("tab", { name: /Ramiro Ibarra/ }))
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  it("keeps a controlled value until the parent updates it", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { rerender } = render(ui({ value: "valeria", onValueChange }))
    await user.click(screen.getByRole("tab", { name: /Ramiro Ibarra/ }))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName(/Valeria Cantú/)
    rerender(ui({ value: "ramiro", onValueChange }))
    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName(/Ramiro Ibarra/)
  })

  it("falls back when the value is missing and keeps the first duplicate", () => {
    render(ui({ value: "no-existe", items: [items[0]!, { ...items[1]!, id: items[0]!.id }, items[2]!] }))
    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName(/Valeria Cantú/)
    expect(resolveValue([{ id: "a" }, { id: "a" }, { id: "b" }], "b")).toBe("b")
    expect(resolveValue([{ id: "a" }, { id: "a" }], "z")).toBe("a")
  })

  it("exposes a tablist and one panel (AC-3)", () => {
    render(ui())
    const list = screen.getByRole("tablist", { name: "Voces" })
    expect(list).toBeInTheDocument()
    const selected = screen.getByRole("tab", { selected: true })
    const panel = screen.getByRole("tabpanel")
    expect(selected).toHaveAttribute("aria-controls", panel.id)
    expect(panel).toHaveAttribute("aria-labelledby", selected.id)
    expect(panel).toHaveAttribute("tabindex", "0")
    const tabs = screen.getAllByRole("tab")
    tabs[0]!.focus()
    expect(document.activeElement).toBe(tabs[0])
    expect(tabs.filter((tab) => tab.getAttribute("aria-selected") === "true")).toHaveLength(1)
  })

  it("moves with arrows, Home and End, and leaves the other axis to the page", async () => {
    const user = userEvent.setup()
    render(ui())
    const tabs = screen.getAllByRole("tab")
    const list = screen.getByRole("tablist")
    vi.spyOn(list, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 400, 80))
    vi.spyOn(tabs[0]!, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 288, 66))
    vi.spyOn(tabs[1]!, "getBoundingClientRect").mockReturnValue(new DOMRect(296, 0, 288, 66))
    const scrolled: number[] = []
    list.scrollBy = (options) => {
      scrolled.push(typeof options === "number" ? options : (options?.left ?? 0))
    }
    tabs[0]!.focus()
    await user.keyboard("{ArrowRight}")
    expect(scrolled.at(-1)).toBeGreaterThan(0)
    expect(tabs[1]).toHaveFocus()
    expect(tabs[1]).toHaveAttribute("aria-selected", "true")
    await user.keyboard("{End}")
    expect(tabs[3]).toHaveFocus()
    await user.keyboard("{Home}")
    expect(tabs[0]).toHaveFocus()
    const down = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true })
    tabs[0]!.dispatchEvent(down)
    expect(down.defaultPrevented).toBe(false)
  })

  it("treats ArrowLeft as next in RTL and does not move focus when value changes", () => {
    const { rerender } = render(
      <div dir="rtl">
        <button type="button">Fuera</button>
        {ui({ value: "valeria" })}
      </div>,
    )
    const tabs = screen.getAllByRole("tab")
    tabs[0]!.focus()
    fireEvent.keyDown(tabs[0]!, { key: "ArrowLeft" })
    expect(tabs[1]).toHaveFocus()
    screen.getByRole("button", { name: "Fuera" }).focus()
    rerender(
      <div dir="rtl">
        <button type="button">Fuera</button>
        {ui({ value: "hugo" })}
      </div>,
    )
    expect(document.activeElement).toHaveTextContent("Fuera")
    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName(/Hugo Beltrán/)
  })

  it("announces once after 300 ms and not on mount", () => {
    vi.useFakeTimers()
    render(ui())
    const live = screen.getByRole("status")
    expect(live).toHaveAttribute("aria-live", "polite")
    expect(live.closest("[role='tabpanel']")).toBeNull()
    expect(live).toHaveTextContent("")
    fireEvent.pointerDown(screen.getByRole("tab", { name: /Ramiro Ibarra/ }))
    fireEvent.mouseDown(screen.getByRole("tab", { name: /Ramiro Ibarra/ }))
    act(() => vi.advanceTimersByTime(ANNOUNCE_MS))
    expect(live.textContent).toContain("Ya nadie pregunta")
    expect(live.textContent).toContain("18 min")
  })

  it("keeps one counter node and has no second formatter in the block", () => {
    const { rerender } = render(ui())
    const liveCounter = () =>
      [...document.querySelectorAll("[data-slot='animated-counter']")].find(
        (node) => !node.closest("[data-slot='testimonial-spotlight-sizer']"),
      )
    const node = liveCounter()
    expect(node).toBeTruthy()
    expect(document.querySelector("[data-slot='testimonial-spotlight-stage'] .sr-only")).toHaveTextContent("62%")
    rerender(ui({ defaultValue: "ramiro" }))
    expect(liveCounter()).toBe(node)
    const source = readFileSync("registry/blocks/testimonial-spotlight.tsx", "utf8")
    expect(source).not.toMatch(/Intl\.NumberFormat|useMotionValue/)
    expect(source).toContain("@/registry/retana/ui/animated-counter")
    expect(readFileSync("registry.json", "utf8")).not.toMatch(/"path": "registry\/ui\/animated-counter\.tsx"[\s\S]{0,80}testimonial-spotlight/)
  })

  it("jumps the counter when the explicit preference is reduce", () => {
    setMotionPreference("reduce")
    render(ui())
    expect(
      [...document.querySelectorAll("[data-slot='animated-counter']")].find(
        (node) => !node.closest("[data-slot='testimonial-spotlight-sizer']"),
      ),
    ).toHaveAttribute("data-motion", "reduce")
  })

  it("reserves a sizer copy per profile and omits it for one item", () => {
    const { rerender } = render(ui())
    expect(document.querySelectorAll("[data-slot='testimonial-spotlight-sizer']")).toHaveLength(items.length)
    rerender(ui({ items: [items[0]!] }))
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument()
    expect(document.querySelector("[data-slot='testimonial-spotlight-sizer']")).toBeNull()
  })

  it("builds initials and hides orphan separators", () => {
    expect(initialsOf("Dra. Itzel Quiroz")).toBe("IQ")
    expect(initialsOf("Ana Beltrán III")).toBe("AB")
    expect(initialsOf("🔥 Jo")).toBe("")
    render(ui({ items: [{ id: "p", quote: "Hola.", author: "Paz León" }] }))
    expect(screen.getByRole("figure").textContent).not.toMatch(/·|—/)
  })

  it("orders loading before error and empty", () => {
    expect(viewState(true, "fallo", 0)).toBe("loading")
    expect(viewState(false, "fallo", 0)).toBe("error")
    expect(viewState(false, undefined, 0)).toBe("empty")
    const { rerender } = render(ui({ loading: true, error: "fallo", items: [] }))
    expect(screen.getByRole("status")).toHaveTextContent("Cargando testimonios")
    const onRetry = vi.fn()
    rerender(ui({ error: "fallo", items: [], onRetry }))
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it("renders on the server as the horizontal layout", () => {
    const html = renderToString(ui())
    expect(html).toContain("tablist")
    expect(html).toContain('data-orientation="horizontal"')
    expect(html).not.toContain("window.")
  })

  it("lists the 19 spec scenes and cites deviations", () => {
    expect(scenes.map((scene) => scene.id)).toEqual([
      "filled",
      "selected-last",
      "empty",
      "loading",
      "error",
      "single",
      "many",
      "long-quote",
      "no-avatar",
      "no-metric",
      "partial",
      "i18n-long",
      "rtl",
      "en",
      "narrow",
      "reduced",
      "controlled",
      "side",
      "dark",
    ])
    const spec = readFileSync("ui/specs/testimonial-spotlight.md", "utf8")
    expect(spec).toMatch(/spec:/)
    expect(spec).toMatch(/AC-/)
    expect(spec).toContain("2027-03-31")
    const source = readFileSync("registry/blocks/testimonial-spotlight.tsx", "utf8")
    expect(source).toContain('selector = "below"')
    expect(source).toContain("selector === \"side\"")
  })

  it("keeps forbidden Ship strings out of the piece", () => {
    const files = [
      "registry/blocks/testimonial-spotlight.tsx",
      "registry/lib/testimonial-spotlight.ts",
      "app/examples/testimonial-spotlight/fixtures.ts",
      "app/examples/testimonial-spotlight/scenes.tsx",
      "app/examples/testimonial-spotlight/stress/page.tsx",
    ]
    for (const file of files) {
      const text = readFileSync(file, "utf8")
      for (const word of FORBIDDEN) expect(text, file).not.toMatch(new RegExp(`\\b${word}\\b`))
    }
    expect(readFileSync("NOTICE", "utf8")).toContain(CLEANROOM)
    expect(testimonialSpotlightLabelsEn.retry).toBe("Try again")
    expect(testimonialSpotlightLabelsEs.readMore).toBe("Leer más")
  })

  it("AC-10 keeps a 600-character quote in the DOM and collapses Leer más", async () => {
    const quote = longQuoteFixture.items[0]!.quote
    expect(quote.length).toBeGreaterThanOrEqual(600)
    expect(quote).toMatch(/¿|¡/)
    const height = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollHeight")
    const client = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientHeight")
    Object.defineProperty(HTMLElement.prototype, "scrollHeight", {
      configurable: true,
      get() { return (this.textContent?.length ?? 0) > 200 ? 480 : 20 },
    })
    Object.defineProperty(HTMLElement.prototype, "clientHeight", { configurable: true, get() { return 40 } })
    try {
      const user = userEvent.setup()
      const short = { id: "corto", quote: "Una frase.", author: "Luz Peña" }
      render(ui({ items: [longQuoteFixture.items[0]!, short] }))
      expect(screen.getByRole("tabpanel")).toHaveTextContent(quote)
      const more = screen.getByRole("button", { name: "Leer más" })
      expect(more).toHaveAttribute("aria-expanded", "false")
      await user.click(more)
      expect(more).toHaveAttribute("aria-expanded", "true")
      await user.click(screen.getByRole("tab", { name: /Luz Peña/ }))
      expect(screen.queryByRole("button", { name: "Leer más" })).not.toBeInTheDocument()
    } finally {
      if (height) Object.defineProperty(HTMLElement.prototype, "scrollHeight", height)
      else delete (HTMLElement.prototype as { scrollHeight?: number }).scrollHeight
      if (client) Object.defineProperty(HTMLElement.prototype, "clientHeight", client)
      else delete (HTMLElement.prototype as { clientHeight?: number }).clientHeight
    }
  })

  it("AC-13 gives every tab a 44px minimum box", () => {
    render(ui())
    for (const tab of screen.getAllByRole("tab")) {
      expect(tab.style.minHeight).toBe("2.75rem")
      expect(tab.style.minWidth).toBe("2.75rem")
    }
  })

  it("AC-7a and M1/M2 keep keyboard still and reduced motion on opacity", async () => {
    const user = userEvent.setup()
    const quote = () =>
      [...document.querySelectorAll("[data-slot='testimonial-spotlight-quote']")].find(
        (node) => !node.closest("[data-slot='testimonial-spotlight-sizer']"),
      )
    const { unmount } = render(ui())
    screen.getAllByRole("tab")[0]!.focus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName(/Ramiro Ibarra/)
    expect(quote()).toHaveAttribute("data-motion", "none")
    expect(quote()?.className).not.toMatch(/translate/)
    unmount()
    setMotionPreference("reduce")
    const reduced = render(ui())
    await user.click(screen.getByRole("tab", { name: /Ramiro Ibarra/ }))
    expect(quote()).toHaveAttribute("data-motion", "reduced")
    expect(quote()?.className).toMatch(/transition-opacity/)
    expect(quote()?.className).not.toMatch(/translate/)
    reduced.unmount()
    setMotionPreference("system")
    render(ui())
    await user.click(screen.getByRole("tab", { name: /Hugo Beltrán/ }))
    expect(quote()).toHaveAttribute("data-motion", "enter")
  })

  it("M6 does not rotate profiles on its own", () => {
    const source = readFileSync("registry/blocks/testimonial-spotlight.tsx", "utf8")
    expect(source).not.toMatch(/setInterval|autoplay|transition-all|will-change/)
    vi.useFakeTimers()
    render(ui())
    act(() => vi.advanceTimersByTime(5000))
    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName(/Valeria Cantú/)
  })

  it("AC-16 keeps the metric digits in latin order", () => {
    render(
      <div dir="rtl">
        {ui({ items: [{ id: "n", quote: "ق", author: "ليلى", metric: { value: 900, suffix: " min", label: "piezas" } }] })}
      </div>,
    )
    const metric = document.querySelector("[data-slot='testimonial-spotlight-metric']")
    expect(metric).toHaveAttribute("dir", "ltr")
    expect(metric?.querySelector(".sr-only")?.textContent).toBe("900 min")
  })

  it("keeps the space in 18 min on the live counter", () => {
    render(ui({ defaultValue: "ramiro" }))
    const counter = [...document.querySelectorAll("[data-slot='animated-counter']")].find(
      (node) => !node.closest("[data-slot='testimonial-spotlight-sizer']"),
    )
    expect(counter?.querySelector(".sr-only")?.textContent).toBe("18 min")
    expect(counter?.querySelector("[data-slot='animated-counter-value']")?.lastElementChild?.textContent).toBe(" min")
  })

  it("AC-12 renders 24 profiles without dropping a tab", () => {
    const crowd = Array.from({ length: 24 }, (_, index) => ({
      id: `n-${index}`,
      quote: "El lote salió parejo.",
      author: `Persona ${index + 1}`,
      role: "Archivo",
      organization: "Logística Naranjo",
      metric: { value: index + 1, suffix: "%", label: "trámites" },
    }))
    render(ui({ items: crowd }))
    expect(screen.getAllByRole("tab")).toHaveLength(24)
    expect(screen.getByRole("tab", { name: /Persona 24/ })).toBeInTheDocument()
  })
})
