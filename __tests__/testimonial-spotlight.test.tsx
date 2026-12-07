import { readFileSync } from "node:fs"

import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import {
  ANNOUNCE_MS,
  QUOTE_COLLAPSE_AT,
  QUOTE_ENTER_CSS,
  QUOTE_ENTER_MS,
  SPOTLIGHT_NARROW_PX,
  TestimonialSpotlight,
  collapsedQuote,
  formatMetric,
  spotlightAnnouncement,
  testimonialSpotlightLabelsEn,
  type TestimonialSpotlightItem,
} from "@/registry/blocks/testimonial-spotlight"
import { setMotionPreference } from "@/registry/ui/motion-preference"

const ALLOWED_SOURCE =
  "idea/interacción inspirada en Ship (shadcn/studio, licencia comercial), implementación propia"

const items: TestimonialSpotlightItem[] = [
  {
    id: "marina",
    quote: "El horno norte volvió a encender y las tazas salieron sin grieta.",
    author: "Marina Solís",
    role: "Jefa de taller",
    org: "Taller Bruma",
    metric: { value: 12840, label: "Piezas al año" },
  },
  {
    id: "leo",
    quote: "El horno 2 volvió a encender.",
    author: "Leo Ibarra",
    role: "Horno",
    org: "Costa Atelier",
    metric: { value: 96, suffix: "%", label: "Lotes a tiempo" },
  },
  {
    id: "nadia",
    quote: "La espera de la clínica bajó cuando separamos el horno de las consultas.",
    author: "Nadia Cruz",
    role: "Coordinación",
    org: "Clínica del Barro",
    metric: { value: 18, suffix: " min", label: "Espera media" },
  },
]

afterEach(() => {
  setMotionPreference("system")
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function spotlight(extra?: Partial<React.ComponentProps<typeof TestimonialSpotlight>>) {
  return <TestimonialSpotlight label="Voces del taller" items={items} {...extra} />
}

describe("testimonial spotlight", () => {
  it("names the tablist, selects the first profile, and shows the final metric", () => {
    render(spotlight())
    expect(screen.getByRole("tablist", { name: "Voces del taller" })).toBeInTheDocument()
    expect(screen.getAllByRole("tab")).toHaveLength(3)
    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName("Marina Solís")
    expect(screen.getByRole("tabpanel")).toHaveTextContent("El horno norte volvió a encender")
    const liveValue = document.querySelector("[data-slot='testimonial-spotlight-stage'] .sr-only")
    expect(liveValue).toHaveTextContent("12,840")
    expect(liveValue).not.toHaveTextContent(/^0/)
    expect(document.querySelectorAll("[data-slot='animated-counter']")).toHaveLength(1)
    expect(document.querySelector("[data-slot='testimonial-spotlight-metric']")).toHaveAttribute("dir", "ltr")
  })

  it("moves focus and selection with arrows, Home, and End, and does not scroll the page", async () => {
    const user = userEvent.setup()
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView")
    render(spotlight())
    const tabs = screen.getAllByRole("tab")
    tabs[0]!.focus()
    await user.keyboard("{ArrowDown}")
    expect(tabs[1]).toHaveFocus()
    expect(tabs[1]).toHaveAttribute("aria-selected", "true")
    await user.keyboard("{End}")
    expect(tabs[2]).toHaveFocus()
    expect(tabs[2]).toHaveAttribute("aria-selected", "true")
    await user.keyboard("{Home}")
    expect(tabs[0]).toHaveFocus()
    expect(tabs[0]).toHaveAttribute("aria-selected", "true")
    await user.keyboard("{ArrowRight}")
    expect(tabs[1]).toHaveFocus()
    expect(scroll).not.toHaveBeenCalled()
    expect(document.activeElement).toHaveAttribute("role", "tab")
  })

  it("does not move focus when the controlled value changes", () => {
    const ui = (value: string) => (
      <>
        <button type="button">Fuera</button>
        {spotlight({ value })}
      </>
    )
    const { rerender } = render(ui("marina"))
    screen.getByRole("button", { name: "Fuera" }).focus()
    rerender(ui("leo"))
    expect(document.activeElement).toHaveTextContent("Fuera")
    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName("Leo Ibarra")
  })

  it("keeps a controlled value until the parent updates it", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { rerender } = render(spotlight({ value: "marina", onValueChange }))
    await user.click(screen.getByRole("tab", { name: "Leo Ibarra" }))
    expect(onValueChange).toHaveBeenCalledWith("leo")
    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName("Marina Solís")
    rerender(spotlight({ value: "leo", onValueChange }))
    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName("Leo Ibarra")
    expect(screen.getByRole("tabpanel")).toHaveTextContent("El horno 2 volvió a encender.")
  })

  it("updates an uncontrolled selection from defaultValue", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(spotlight({ defaultValue: "leo", onValueChange }))
    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName("Leo Ibarra")
    await user.click(screen.getByRole("tab", { name: "Nadia Cruz" }))
    expect(onValueChange).toHaveBeenCalledWith("nadia")
    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName("Nadia Cruz")
  })

  it("announces the next profile in a separate polite region after 300 ms", () => {
    vi.useFakeTimers()
    render(spotlight())
    const live = document.querySelector("[data-slot='testimonial-spotlight-live']")
    expect(live).toHaveAttribute("aria-live", "polite")
    expect(live).not.toHaveAttribute("role", "tabpanel")
    expect(live).toHaveTextContent("")
    fireEvent.pointerDown(screen.getByRole("tab", { name: "Leo Ibarra" }))
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Leo Ibarra" }))
    expect(live).toHaveTextContent("")
    act(() => {
      vi.advanceTimersByTime(ANNOUNCE_MS - 1)
    })
    expect(live).toHaveTextContent("")
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(live).toHaveTextContent("Leo Ibarra, Horno, Costa Atelier. El horno 2 volvió a encender. Lotes a tiempo: 96%.")
    expect(ANNOUNCE_MS).toBe(300)
  })

  it("enters the quote on pointer and keeps it still on the keyboard", async () => {
    const user = userEvent.setup()
    render(spotlight())
    const quote = () => document.querySelector("[data-slot='testimonial-spotlight-stage'] [data-slot='testimonial-spotlight-quote']")
    expect(quote()).toHaveAttribute("data-motion", "none")
    await user.click(screen.getByRole("tab", { name: "Leo Ibarra" }))
    expect(quote()).toHaveAttribute("data-motion", "enter")
    expect(quote()).toHaveTextContent("El horno 2 volvió a encender.")
    screen.getByRole("tab", { name: "Leo Ibarra" }).focus()
    await user.keyboard("{ArrowDown}")
    expect(quote()).toHaveAttribute("data-motion", "none")
    expect(QUOTE_ENTER_MS).toBe(220)
    expect(QUOTE_ENTER_CSS).toContain("220ms")
    expect(QUOTE_ENTER_CSS).toContain("transform")
    expect(QUOTE_ENTER_CSS).toContain("opacity")
    expect(QUOTE_ENTER_CSS).not.toMatch(/filter|width|height|margin|box-shadow|will-change|transition-all/)
  })

  it("skips the quote entrance and marks the counter when motion is reduced", async () => {
    const user = userEvent.setup()
    setMotionPreference("reduce")
    render(spotlight())
    await user.click(screen.getByRole("tab", { name: "Nadia Cruz" }))
    const quote = document.querySelector("[data-slot='testimonial-spotlight-stage'] [data-slot='testimonial-spotlight-quote']")
    expect(quote).toHaveAttribute("data-motion", "none")
    expect(document.querySelector("[data-slot='animated-counter']")).toHaveAttribute("data-motion", "reduce")
  })

  it("keeps metric digits left to right inside an RTL page", async () => {
    const user = userEvent.setup()
    render(
      <div dir="rtl">
        {spotlight({
          items: [
            items[0]!,
            {
              id: "layla",
              quote: "عاد الفرن للعمل وصار التسليم أوضح للجميع.",
              author: "ليلى قاسم",
              role: "مسؤولة الورشة",
              org: "مشغل النور",
              metric: { value: 86, suffix: "%", label: "دفعات في وقتها" },
            },
          ],
        })}
      </div>,
    )
    const first = screen.getByRole("tab", { name: "Marina Solís" })
    const layla = screen.getByRole("tab", { name: "ليلى قاسم" })
    first.focus()
    await user.keyboard("{ArrowLeft}")
    expect(layla).toHaveFocus()
    expect(layla).toHaveAttribute("aria-selected", "true")
    const metrics = document.querySelectorAll("[data-slot='testimonial-spotlight-metric']")
    expect(metrics.length).toBeGreaterThan(0)
    for (const metric of metrics) expect(metric).toHaveAttribute("dir", "ltr")
    expect(document.querySelector("[data-slot='tabs']")).toHaveAttribute("dir", "rtl")
    expect(document.querySelector("[data-slot='testimonial-spotlight-stage'] .sr-only")).toHaveTextContent("86%")
  })

  it("reserves every scenario in the layout and hides the copies", () => {
    render(spotlight())
    const ghosts = document.querySelectorAll("[data-slot='testimonial-spotlight-ghost']")
    expect(ghosts).toHaveLength(items.length)
    for (const ghost of ghosts) {
      expect(ghost).toHaveAttribute("aria-hidden", "true")
      expect(ghost).toHaveAttribute("inert")
    }
    expect(document.querySelectorAll("[data-slot='testimonial-spotlight-quote']").length).toBe(items.length + 1)
  })

  it("offers Leer más for a long quote and keeps targets at least 44 px", async () => {
    const user = userEvent.setup()
    const quote = "a".repeat(QUOTE_COLLAPSE_AT + 40)
    render(spotlight({ items: [{ id: "largo", quote, author: "Ada" }] }))
    const more = screen.getByRole("button", { name: "Leer más" })
    expect(more.style.minWidth).toBe("2.75rem")
    expect(more.style.minHeight).toBe("2.75rem")
    const tab = screen.getByRole("tab", { name: "Ada" })
    expect(tab.style.minWidth).toBe("2.75rem")
    expect(tab.style.minHeight).toBe("2.75rem")
    expect(screen.getByRole("tabpanel")).not.toHaveTextContent(quote)
    await user.click(more)
    expect(screen.getByRole("tabpanel")).toHaveTextContent(quote)
    expect(screen.getByRole("button", { name: "Leer menos" })).toBeInTheDocument()
  })

  it("uses English labels when asked", () => {
    const quote = "b".repeat(QUOTE_COLLAPSE_AT + 8)
    render(
      spotlight({
        items: [{ id: "en", quote, author: "Ada" }],
        labels: testimonialSpotlightLabelsEn,
      }),
    )
    expect(screen.getByRole("button", { name: "Read more" })).toBeInTheDocument()
  })

  it("renders empty, loading, and error without a tablist", () => {
    const { rerender } = render(spotlight({ items: [] }))
    expect(screen.getByText("Aún no hay testimonios")).toBeInTheDocument()
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument()
    expect(document.querySelector("[data-slot='empty-state']")).toBeTruthy()

    rerender(spotlight({ loading: true }))
    expect(screen.getByRole("status")).toHaveTextContent("Cargando testimonios")
    expect(document.querySelector("[data-slot='testimonial-spotlight']")).toHaveAttribute("aria-busy", "true")
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument()

    rerender(spotlight({ error: "No se pudieron leer las voces.", onRetry: () => {} }))
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudieron leer las voces.")
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument()
  })

  it("calls retry and survives incomplete profiles", async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender } = render(spotlight({ error: "Fallo de lectura.", onRetry }))
    await user.click(screen.getByRole("button", { name: "Reintentar" }))
    expect(onRetry).toHaveBeenCalledOnce()
    rerender(
      spotlight({
        items: [{ id: "roto", quote: "", author: "", avatar: null }],
      }),
    )
    expect(screen.getByRole("tab", { name: "Perfil 1" })).toBeInTheDocument()
    expect(document.querySelector("[data-slot='testimonial-spotlight-avatar']")).toBeNull()
    expect(document.querySelector("[data-slot='animated-counter']")).toBeNull()
  })

  it("hides the avatar when it is null and omits the metric when it is absent", () => {
    render(
      spotlight({
        items: [{ id: "sin", quote: "Una frase.", author: "Teo", avatar: null }],
      }),
    )
    expect(document.querySelector("[data-slot='testimonial-spotlight-avatar']")).toBeNull()
    expect(document.querySelector("[data-slot='animated-counter']")).toBeNull()
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Teo")
  })

  it("does not rotate on its own", () => {
    vi.useFakeTimers()
    render(spotlight())
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName("Marina Solís")
  })

  it("gives the wide and narrow arrangements a stable breakpoint", () => {
    expect(SPOTLIGHT_NARROW_PX).toBe(390)
    const source = readFileSync("registry/blocks/testimonial-spotlight.tsx", "utf8")
    expect(source).toContain(`@min-[${SPOTLIGHT_NARROW_PX + 1}px]`)
    expect(source).toContain("grid-cols-1")
    expect(source).not.toMatch(/transition-all/)
    expect(source).not.toMatch(/<motion\./)
    expect(source).not.toMatch(/\bwill-change\b/)
    expect(source).toContain(ALLOWED_SOURCE)
    expect(source.split(ALLOWED_SOURCE).join("")).not.toMatch(/ship/i)
    expect(source).not.toContain("shadcnstudio.com")
    expect(source).not.toContain("animateOnView={true}")
  })
})

describe("spotlight helpers", () => {
  it("formats a metric with latin digits and collapses a long quote", () => {
    expect(formatMetric({ value: 12840, label: "Piezas" }, "es-MX")).toBe("12,840")
    expect(formatMetric({ value: 96, suffix: "%", label: "Lotes" })).toBe("96%")
    expect(formatMetric({ value: 4.5, decimals: 1, label: "Horas" }, "en-US")).toBe("4.5")
    const quote = "c".repeat(QUOTE_COLLAPSE_AT + 5)
    expect(collapsedQuote(quote, false).length).toBeLessThan(quote.length)
    expect(collapsedQuote(quote, true)).toBe(quote)
    expect(
      spotlightAnnouncement(items[1]!, "96%"),
    ).toBe("Leo Ibarra, Horno, Costa Atelier. El horno 2 volvió a encender. Lotes a tiempo: 96%.")
  })
})

describe("clean-room data", () => {
  it("keeps Ship copy out of the fixtures and records the allowed attribution", () => {
    const files = [
      "registry/blocks/testimonial-spotlight.tsx",
      "app/examples/testimonial-spotlight/fixtures.ts",
      "app/examples/testimonial-spotlight/scenes.tsx",
      "app/examples/testimonial-spotlight/stress/page.tsx",
      "NOTICE",
    ]
    for (const file of files) {
      const text = readFileSync(file, "utf8").split(ALLOWED_SOURCE).join("")
      expect(text, file).not.toMatch(/\bShip\b/)
      expect(text, file).not.toContain("shadcnstudio.com")
    }
    const registry = JSON.parse(readFileSync("registry.json", "utf8")) as {
      items: { name: string; docs?: string }[]
    }
    const item = registry.items.find((entry) => entry.name === "testimonial-spotlight")
    expect(item?.docs).toContain(ALLOWED_SOURCE)
    expect(item?.docs?.split(ALLOWED_SOURCE).join("")).not.toMatch(/\bShip\b/)
    const fixtures = readFileSync("app/examples/testimonial-spotlight/fixtures.ts", "utf8")
    expect(fixtures).not.toMatch(/\b(deploy|vercel|kubernetes|uptime|devops)\b/i)
    expect(fixtures).not.toMatch(/@\w+\.\w+/)
  })
})
