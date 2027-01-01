import { act } from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { CatalogBrowser } from "@/app/catalog/catalog-browser"
import type { CatalogItem } from "@/lib/catalog"

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string
    children: React.ReactNode
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

function item(partial: Partial<CatalogItem> & Pick<CatalogItem, "name" | "kind">): CatalogItem {
  return {
    type: "registry:ui",
    title: partial.name,
    titleEs: partial.titleEs ?? partial.name,
    description: "",
    descriptionEs: partial.descriptionEs ?? "",
    categories: partial.categories ?? [],
    dependencies: [],
    registryDependencies: [],
    docs: "",
    files: [],
    examples: [],
    scenes: [],
    previewHref: "",
    api: [],
    usage: "",
    ...partial,
  }
}

const items = [
  item({
    name: "event-log",
    kind: "component",
    titleEs: "Registro de eventos",
    descriptionEs: "Bitácora con hora relativa.",
    categories: ["feedback"],
  }),
  item({
    name: "synced-transcript",
    kind: "component",
    titleEs: "Transcripción sincronizada",
    descriptionEs: "Palabras alineadas al audio.",
    categories: ["media"],
  }),
  item({
    name: "command-palette",
    kind: "component",
    titleEs: "Paleta de comandos",
    descriptionEs: "Lista filtrable de acciones.",
    categories: ["overlay"],
  }),
]

function installIntersectingObserver() {
  class ImmediateIntersectionObserver {
    callback: IntersectionObserverCallback
    constructor(callback: IntersectionObserverCallback) {
      this.callback = callback
    }
    observe(target: Element) {
      this.callback(
        [{ isIntersecting: true, target } as IntersectionObserverEntry],
        this as unknown as IntersectionObserver,
      )
    }
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
    root = null
    rootMargin = ""
    thresholds: number[] = []
  }
  vi.stubGlobal("IntersectionObserver", ImmediateIntersectionObserver)
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("catalog home stability", () => {
  it("hydrates the catalog shell without React #418 or preview markup", async () => {
    const errors: string[] = []
    const spy = vi.spyOn(console, "error").mockImplementation((...args) => {
      errors.push(args.map(String).join(" "))
    })

    const tree = (
      <CatalogBrowser items={items} categories={["feedback", "media", "overlay"]} />
    )
    const html = renderToString(tree)

    expect(html).toContain("Registro de eventos")
    expect(html).not.toContain("Hold started on shelf B")
    expect(html).not.toContain("The kiln held cone six.")

    const container = document.createElement("div")
    container.innerHTML = html
    document.body.appendChild(container)

    let root: ReturnType<typeof hydrateRoot> | undefined
    await act(async () => {
      root = hydrateRoot(container, tree)
    })

    const hydration = errors.filter(
      (message) =>
        message.includes("#418") ||
        /hydrat/i.test(message) ||
        /did not match/i.test(message) ||
        /Text content does not match/i.test(message),
    )
    expect(hydration).toEqual([])
    spy.mockRestore()
    await act(async () => {
      root?.unmount()
    })
    container.remove()
  })

  it("does not let mounted catalog previews scroll the page", async () => {
    installIntersectingObserver()
    let pageScrollY = 0
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      get: () => pageScrollY,
    })
    window.scrollTo = ((...args: unknown[]) => {
      const top = typeof args[0] === "object" && args[0] !== null ? Number((args[0] as ScrollToOptions).top ?? 0) : Number(args[1] ?? 0)
      pageScrollY = top
    }) as typeof window.scrollTo
    Element.prototype.scrollIntoView = function scrollIntoView() {
      pageScrollY = 2400
    }

    pageScrollY = 0
    render(<CatalogBrowser items={items} categories={["feedback", "media", "overlay"]} />)

    await waitFor(() => {
      expect(screen.getByText("Hold started on shelf B")).toBeInTheDocument()
    })
    await waitFor(() => {
      expect(document.querySelector("[data-word]")).toBeTruthy()
    })
    await waitFor(() => {
      expect(document.querySelector("[cmdk-item]")).toBeTruthy()
    })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })

    expect(pageScrollY).toBe(0)
  })
})
