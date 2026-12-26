import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { empty, error, filled, loading, recentsEmpty, searchMiss } from "@/app/examples/emoji-picker/fixtures"
import { EMOJI_DATA } from "@/registry/lib/emoji-data"
import { applySkinTone, searchEmojis } from "@/registry/lib/emoji-picker"
import { EmojiPicker, EmojiPickerPopover, EmojiReactionBar } from "@/registry/ui/emoji-picker"

describe("emoji catalog search", () => {
  it("finds the party popper from fiesta in es-MX and from party in EN", () => {
    const es = searchEmojis("fiesta", "es-MX")
    const en = searchEmojis("party", "en")
    expect(es.some((item) => item.emoji === "🎉")).toBe(true)
    expect(en.some((item) => item.emoji === "🎉" || item.label.en.includes("party"))).toBe(true)
    expect(searchEmojis("zzzz-sin-resultado", "es-MX")).toHaveLength(0)
  })

  it("applies a Fitzpatrick tone to a compatible emoji", () => {
    const wave = EMOJI_DATA.find((item) => item.emoji === "👋")
    expect(wave).toBeTruthy()
    expect(applySkinTone(wave!, 0)).toBe("👋")
    expect(applySkinTone(wave!, 3)).toBe("👋🏽")
  })
})

describe("EmojiPicker", () => {
  it("searches in es-MX and selects with onSelect", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<EmojiPicker locale="es-MX" onSelect={onSelect} />)
    await user.type(screen.getByRole("textbox", { name: "Buscar emojis" }), "fiesta")
    const popper = await screen.findByRole("gridcell", { name: "lanzador de serpentina" })
    await user.click(popper)
    expect(onSelect).toHaveBeenCalledWith("🎉", expect.objectContaining({ emoji: "🎉" }))
  })

  it("searches in English", async () => {
    const user = userEvent.setup()
    render(<EmojiPicker locale="en" />)
    await user.type(screen.getByRole("textbox", { name: "Search emojis" }), "party popper")
    expect(await screen.findByRole("gridcell", { name: "party popper" })).toBeInTheDocument()
  })

  it("changes category and shows that group", async () => {
    const user = userEvent.setup()
    render(<EmojiPicker locale="es-MX" />)
    expect(screen.getByRole("gridcell", { name: "cara sonriendo" })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Banderas" }))
    expect(screen.queryByRole("gridcell", { name: "cara sonriendo" })).not.toBeInTheDocument()
    expect(screen.getByRole("grid")).toBeInTheDocument()
    expect(screen.getAllByRole("gridcell").length).toBeGreaterThan(4)
  })

  it("records recents and shows the empty recents state", async () => {
    const user = userEvent.setup()
    const onRecentsChange = vi.fn()
    const { rerender } = render(
      <EmojiPicker locale="es-MX" recents={filled.recents} onRecentsChange={onRecentsChange} onSelect={() => undefined} />,
    )
    await user.click(screen.getByRole("gridcell", { name: "cara sonriendo" }))
    expect(onRecentsChange).toHaveBeenCalled()
    expect(onRecentsChange.mock.calls[0]?.[0]?.[0]).toBe("😀")

    rerender(<EmojiPicker locale="es-MX" recents={recentsEmpty.recents} category="recents" />)
    expect(screen.getByText("Aún no hay emojis recientes.")).toBeInTheDocument()
  })

  it("changes skin tone and inserts the toned emoji", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<EmojiPicker locale="es-MX" defaultCategory="people" onSelect={onSelect} />)
    await user.click(screen.getByRole("radio", { name: "Tono medio" }))
    await user.click(screen.getByRole("gridcell", { name: "mano saludando" }))
    expect(onSelect).toHaveBeenCalledWith("👋🏽", expect.objectContaining({ emoji: "👋🏽", skinTone: 3 }))
  })

  it("moves the APG grid with arrows, Home, End, and selects with Enter", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<EmojiPicker locale="en" defaultCategory="smileys" columns={8} onSelect={onSelect} />)
    const first = screen.getAllByRole("gridcell")[0]!
    first.focus()
    expect(first).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    const second = screen.getAllByRole("gridcell")[1]!
    expect(second).toHaveFocus()
    await user.keyboard("{ArrowDown}")
    const below = screen.getAllByRole("gridcell")[9]!
    expect(below).toHaveFocus()
    await user.keyboard("{Home}")
    expect(screen.getAllByRole("gridcell")[8]!).toHaveFocus()
    await user.keyboard("{End}")
    expect(screen.getAllByRole("gridcell")[15]!).toHaveFocus()
    await user.keyboard("{Enter}")
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(typeof onSelect.mock.calls[0]?.[0]).toBe("string")
  })

  it("shows empty, loading, error, filled, and search-miss states", async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender } = render(<EmojiPicker locale="es-MX" status={filled.status} recents={filled.recents} />)
    expect(screen.getByRole("grid")).toBeInTheDocument()

    rerender(<EmojiPicker locale="es-MX" status={empty.status} />)
    expect(screen.getByText("No hay emojis para mostrar.")).toBeInTheDocument()

    rerender(<EmojiPicker locale="es-MX" status={loading.status} />)
    expect(screen.getByText("Cargando emojis…")).toBeInTheDocument()

    rerender(<EmojiPicker locale="es-MX" status={error.status} onRetry={onRetry} />)
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudieron cargar los emojis.")
    await user.click(screen.getByRole("button", { name: "Reintentar" }))
    expect(onRetry).toHaveBeenCalled()

    rerender(<EmojiPicker locale="es-MX" status="ready" query={searchMiss.query} />)
    expect(screen.getByText("Ningún emoji coincide con la búsqueda.")).toBeInTheDocument()
  })
})

describe("EmojiPickerPopover and EmojiReactionBar", () => {
  it("opens from the trigger and returns the emoji", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<EmojiPickerPopover locale="es-MX" onSelect={onSelect} />)
    await user.click(screen.getByRole("button", { name: "Abrir selector de emojis" }))
    await user.click(await screen.findByRole("gridcell", { name: "cara sonriendo" }))
    expect(onSelect).toHaveBeenCalledWith("😀", expect.objectContaining({ emoji: "😀" }))
  })

  it("fires a quick reaction and opens the full picker from +", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<EmojiReactionBar locale="es-MX" onSelect={onSelect} />)
    const bar = screen.getByRole("toolbar", { name: "Reacciones rápidas" })
    await user.click(within(bar).getByRole("button", { name: "pulgar hacia arriba" }))
    expect(onSelect).toHaveBeenCalledWith("👍", expect.objectContaining({ emoji: "👍" }))
    await user.click(within(bar).getByRole("button", { name: "Agregar reacción" }))
    expect(await screen.findByRole("textbox", { name: "Buscar emojis" })).toBeInTheDocument()
  })
})
