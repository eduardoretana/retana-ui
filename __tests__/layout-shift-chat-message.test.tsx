import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { ChatMessage } from "@/registry/ui/chat-message"

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("LS-LABEL chat-message: Copy y Copied comparten celda", () => {
  it("monta las dos etiquetas y esconde la inactiva con visibility", () => {
    render(
      <ChatMessage role="assistant" copyText="Hola">
        Hola
      </ChatMessage>,
    )
    const button = screen.getByRole("button", { name: "Copy" })
    const copied = screen.getByText("Copied")
    expect(button).toContainElement(copied)
    expect(copied).toHaveAttribute("aria-hidden", "true")
    expect(copied).toHaveClass("invisible", "col-start-1", "row-start-1")
    expect(copied.parentElement).toHaveClass("inline-grid")
  })

  it("al copiar se intercambian y el nombre accesible cambia", async () => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true })
    render(
      <ChatMessage role="assistant" copyText="Hola">
        Hola
      </ChatMessage>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Copy" }))
    await waitFor(() => expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument())
    expect(screen.getByText("Copy")).toHaveClass("invisible")
    expect(screen.getByText("Copied")).not.toHaveClass("invisible")
  })
})
