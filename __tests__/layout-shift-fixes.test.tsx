import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { CopyButton } from "@/app/catalog/code-block"
import { AnatomyWorkspace } from "@/registry/retana/blocks/anatomy-workspace"
import { RecordHeader } from "@/registry/retana/ui/record-header"

vi.mock("@/registry/retana/ui/organ-viewer", async () => {
  const actual = await vi.importActual<typeof import("@/registry/retana/ui/organ-viewer")>("@/registry/retana/ui/organ-viewer")
  return { ...actual, OrganViewer: () => <div data-testid="organ-viewer" /> }
})

const model = {
  name: "Corazón de prueba",
  structures: [
    { id: "ventriculo", label: "Ventrículo", group: "Cámaras", description: "Bombea." },
    { id: "atrio", label: "Atrio", group: "Cámaras" },
  ],
} as unknown as Parameters<typeof AnatomyWorkspace>[0]["model"]

/** React numera los ids con useId: se quitan para comparar solo el marcado. */
const markup = (node: Element | null | undefined) => node?.outerHTML.replace(/_r_[a-z0-9]+_/g, "_id_")

function mockViewport(wide: boolean) {
  vi.stubGlobal(
    "matchMedia",
    (query: string) => ({
      matches: query.includes("min-width") ? wide : false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      onchange: null,
      dispatchEvent: () => false,
    }),
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("LS-VIEWPORT anatomy-workspace: el layout lo decide el CSS, no matchMedia", () => {
  it("el panel lateral existe en el DOM aunque el visor sea estrecho y solo lo muestra lg", () => {
    mockViewport(false)
    const { container } = render(<AnatomyWorkspace model={model} />)
    const aside = container.querySelector('aside[aria-label="Anatomy"]')
    expect(aside).not.toBeNull()
    expect(aside).toHaveClass("hidden", "lg:flex")
  })

  it("el botón que abre el árbol existe en el DOM aunque el visor sea ancho y solo lo muestra por debajo de lg", () => {
    mockViewport(true)
    render(<AnatomyWorkspace model={model} />)
    expect(screen.getByRole("button", { name: "Open anatomy" })).toHaveClass("lg:hidden")
  })

  it("la cabecera y el panel salen con el mismo marcado con cualquier visor", () => {
    mockViewport(true)
    const wide = render(<AnatomyWorkspace model={model} />)
    const wideHeader = markup(wide.container.querySelector("header"))
    const wideAside = markup(wide.container.querySelector("aside"))
    wide.unmount()
    mockViewport(false)
    const narrow = render(<AnatomyWorkspace model={model} />)
    expect(markup(narrow.container.querySelector("header"))).toBe(wideHeader)
    expect(markup(narrow.container.querySelector("aside"))).toBe(wideAside)
  })
})

describe("LS-CONTAINER record-header: las acciones secundarias se pliegan con una container query", () => {
  const secondary = [{ id: "dup", label: "Duplicar", onSelect: () => {} }]

  it("las acciones secundarias se ocultan con @max de 400 px sin esperar al ResizeObserver", () => {
    const { container } = render(<RecordHeader title="Orden 42" secondary={secondary} />)
    const inline = screen.getByRole("button", { name: "Duplicar" }).parentElement
    expect(inline).toHaveClass("@max-[399.98px]:hidden")
    expect(container.querySelector("header")).toHaveClass("@container")
  })

  it("el menú Más acciones ya está en el DOM y solo lo muestra el ancho estrecho", () => {
    render(<RecordHeader title="Orden 42" secondary={secondary} />)
    expect(screen.getByRole("button", { name: "More actions" })).toHaveClass("@min-[400px]:hidden")
  })

  it("con collapseActions apagado no hay clases de plegado ni menú", () => {
    render(<RecordHeader title="Orden 42" secondary={secondary} collapseActions={false} />)
    expect(screen.queryByRole("button", { name: "More actions" })).toBeNull()
    expect(screen.getByRole("button", { name: "Duplicar" }).parentElement).not.toHaveClass("@max-[399.98px]:hidden")
  })

  it("si ya hay acciones de menú el botón queda siempre visible", () => {
    render(<RecordHeader title="Orden 42" secondary={secondary} menu={[{ id: "del", label: "Eliminar", onSelect: () => {} }]} />)
    expect(screen.getByRole("button", { name: "More actions" })).not.toHaveClass("@min-[400px]:hidden")
  })
})

describe("LS-LABEL catalog CopyButton: el botón mide lo mismo antes y después de copiar", () => {
  it("monta las dos etiquetas en la misma celda y esconde la inactiva con visibility", () => {
    render(<CopyButton value="pnpm dlx shadcn add x" />)
    const button = screen.getByRole("button", { name: "Copy" })
    const copied = screen.getByText("Copied")
    expect(button).toContainElement(copied)
    expect(copied).toHaveAttribute("aria-hidden", "true")
    expect(copied).toHaveClass("invisible")
  })

  it("al copiar se intercambian: la etiqueta nueva se ve y el nombre accesible cambia", async () => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true })
    render(<CopyButton value="x" />)
    fireEvent.click(screen.getByRole("button", { name: "Copy" }))
    await waitFor(() => expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument())
    expect(screen.getByText("Copy")).toHaveAttribute("aria-hidden", "true")
    expect(screen.getByText("Copy")).toHaveClass("invisible")
  })
})
