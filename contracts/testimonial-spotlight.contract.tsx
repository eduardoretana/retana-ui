// Contrato de familia: maestro-detalle de testimonios.
// Una pieza de esta familia recibe items y un label, ofrece pestañas con
// selección controlada o no, anuncia el cambio en una región aparte y
// mantiene los dígitos de la métrica en dir ltr.
import type { ReactElement } from "react"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import type { TestimonialSpotlightProps } from "@/registry/blocks/testimonial-spotlight"

const items = [
  {
    id: "a",
    quote: "La mesa larga sigue abierta los sábados.",
    author: "Ada",
    metric: { value: 12, label: "Piezas" },
  },
  {
    id: "b",
    quote: "El horno avisó antes de las seis.",
    author: "Beto",
    metric: { value: 4, suffix: "%", label: "Lotes" },
  },
]

const base: TestimonialSpotlightProps = { label: "Voces", items }

export function describeTestimonialSpotlightContract(
  name: string,
  renderPiece: (props: TestimonialSpotlightProps) => ReactElement,
) {
  describe(`${name} · contrato de familia`, () => {
    afterEach(() => cleanup())

    it("CONTRACT-API: una pestaña por perfil y la cita del elegido", () => {
      render(renderPiece(base))
      expect(screen.getAllByRole("tab")).toHaveLength(2)
      expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName("Ada")
      expect(screen.getByRole("tabpanel")).toHaveTextContent("La mesa larga sigue abierta los sábados.")
    })

    it("CONTRACT-A11Y: el tablist tiene nombre, la métrica es ltr y el anuncio es aparte", () => {
      render(renderPiece(base))
      expect(screen.getByRole("tablist", { name: "Voces" })).toBeTruthy()
      expect(document.querySelector("[data-slot='testimonial-spotlight-metric']")).toHaveAttribute("dir", "ltr")
      const live = document.querySelector("[data-slot='testimonial-spotlight-live']")
      expect(live).toHaveAttribute("aria-live", "polite")
      expect(live?.closest("[role='tabpanel']")).toBeNull()
    })

    it("CONTRACT-SELECT: elegir un perfil informa el id", () => {
      const picked: string[] = []
      render(renderPiece({ ...base, onValueChange: (id) => picked.push(id) }))
      fireEvent.mouseDown(screen.getByRole("tab", { name: "Beto" }))
      expect(picked).toEqual(["b"])
    })

    it("CONTRACT-STATES: vacío, carga y error se distinguen", () => {
      const { rerender } = render(renderPiece({ ...base, items: [] }))
      expect(screen.getAllByText(/Aún no hay testimonios/).length).toBeGreaterThan(0)
      rerender(renderPiece({ ...base, loading: true }))
      expect(screen.getByRole("status")).toHaveTextContent("Cargando testimonios")
      rerender(renderPiece({ ...base, error: "No se pudieron leer las voces." }))
      expect(screen.getByRole("alert")).toHaveTextContent("No se pudieron leer las voces.")
    })
  })
}
