import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { CodeBlock } from "@/registry/ui/code-block"

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("LS-LABEL code-block: el botón de copiar mide lo mismo antes y después de copiar", () => {
  it("monta las dos etiquetas en la misma celda y esconde la inactiva con visibility", () => {
    render(<CodeBlock code="const a = 1" filename="nota.ts" />)
    const button = screen.getByRole("button", { name: "Copy" })
    const copied = screen.getByText("Copied")
    expect(button).toContainElement(copied)
    expect(copied).toHaveAttribute("aria-hidden", "true")
    expect(copied).toHaveClass("invisible")
    expect(copied.parentElement).toHaveClass("inline-grid")
    expect(screen.getByText("Copy")).toHaveClass("col-start-1", "row-start-1")
    expect(copied).toHaveClass("col-start-1", "row-start-1")
  })

  it("al copiar se intercambian: la etiqueta nueva se ve y el nombre accesible cambia", async () => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true })
    render(<CodeBlock code="x" />)
    fireEvent.click(screen.getByRole("button", { name: "Copy" }))
    await waitFor(() => expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument())
    expect(screen.getByText("Copy")).toHaveAttribute("aria-hidden", "true")
    expect(screen.getByText("Copy")).toHaveClass("invisible")
    expect(screen.getByText("Copied")).not.toHaveClass("invisible")
  })

  it("con etiquetas propias (es-MX) también monta las dos", () => {
    render(<CodeBlock code="x" copyLabel="Copiar" copiedLabel="Copiado" />)
    expect(screen.getByRole("button", { name: "Copiar" })).toContainElement(screen.getByText("Copiado"))
    expect(screen.getByText("Copiado")).toHaveClass("invisible")
  })
})
