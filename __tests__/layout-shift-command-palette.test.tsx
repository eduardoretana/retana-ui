import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { CommandPalette } from "@/registry/ui/command-palette"

const items = [
  { id: "kiln", label: "Abrir bitácora del horno", group: "Taller" },
  { id: "glaze", label: "Mezclar esmalte", group: "Taller" },
]

// Causa medida: cmdk cuenta 0 ítems en el servidor (se registran en efectos), así que el HTML trae
// "No matching commands" (68 px) encima de la lista y desaparece al hidratar.
describe("LS-SSR command-palette: el vacío no sale en el HTML del servidor si hay ítems", () => {
  it("con ítems, el servidor no pinta el mensaje de vacío", () => {
    const html = renderToString(<CommandPalette items={items} emptyLabel="Sin comandos" />)
    expect(html).toContain("Mezclar esmalte")
    expect(html).not.toContain("Sin comandos")
  })

  it("sin ítems, el servidor sí pinta el vacío", () => {
    expect(renderToString(<CommandPalette items={[]} emptyLabel="Sin comandos" />)).toContain("Sin comandos")
  })

  it("en el cliente, un filtro sin resultados muestra el vacío", async () => {
    const user = userEvent.setup()
    render(<CommandPalette items={items} emptyLabel="Sin comandos" label="Comandos" />)
    await user.type(screen.getByRole("combobox"), "zzz")
    expect(await screen.findByText("Sin comandos")).toBeInTheDocument()
  })
})
