import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { ContactSection } from "@/registry/blocks/contact-section"
import { CodeDrawer } from "@/registry/blocks/gauge-studio/code-drawer"
import { PageHeader } from "@/registry/blocks/page-header"

afterEach(() => {
  vi.unstubAllGlobals()
})

function clipboard() {
  Object.defineProperty(navigator, "clipboard", { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true })
}

/** Todas las etiquetas montadas en la misma celda; solo la activa se ve y da el nombre accesible. */
function expectStacked(button: HTMLElement, active: string, inactive: string[]) {
  const grid = button.querySelector(".inline-grid")
  expect(grid, "falta la celda compartida").not.toBeNull()
  const shown = within(button).getByText(active)
  expect(shown).toHaveClass("col-start-1", "row-start-1")
  expect(shown).not.toHaveClass("invisible")
  for (const label of inactive) {
    const hidden = within(button).getByText(label)
    expect(hidden).toHaveClass("invisible", "col-start-1", "row-start-1")
    expect(hidden).toHaveAttribute("aria-hidden", "true")
  }
}

describe("LS-LABEL page-header: Follow/Following y Share update/Sharing/Shared no cambian el ancho", () => {
  it("Follow monta Following y al seguir se intercambian", () => {
    render(<PageHeader />)
    const follow = screen.getAllByRole("button", { name: "Follow" })[0]
    expectStacked(follow, "Follow", ["Following"])
    fireEvent.click(follow)
    const following = screen.getAllByRole("button", { name: "Following" })[0]
    expectStacked(following, "Following", ["Follow"])
  })

  it("Share update monta Sharing y Shared", () => {
    vi.useFakeTimers()
    render(<PageHeader />)
    const share = screen.getAllByRole("button", { name: "Share update" })[0]
    expectStacked(share, "Share update", ["Sharing", "Shared"])
    act(() => {
      fireEvent.click(share)
    })
    expectStacked(screen.getAllByRole("button", { name: "Sharing" })[0], "Sharing", ["Share update", "Shared"])
    vi.useRealTimers()
  })
})

describe("LS-LABEL contact-section: Copy email → Copied", () => {
  it("monta las dos etiquetas y al copiar se intercambian", async () => {
    clipboard()
    render(<ContactSection />)
    const button = screen.getAllByRole("button", { name: "Copy email" })[0]
    expectStacked(button, "Copy email", ["Copied"])
    fireEvent.click(button)
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Copied" }).length).toBeGreaterThan(0))
  })
})

describe("LS-LABEL gauge-studio code-drawer: Copy → Copied", () => {
  it("monta las dos etiquetas y al copiar se intercambian", async () => {
    clipboard()
    render(<CodeDrawer code="const a = 1" open onOpenChange={() => {}} />)
    const button = screen.getByRole("button", { name: "Copy" })
    expectStacked(button, "Copy", ["Copied"])
    fireEvent.click(button)
    await waitFor(() => expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument())
    expectStacked(screen.getByRole("button", { name: "Copied" }), "Copied", ["Copy"])
  })
})
