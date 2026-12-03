import type { Metadata } from "next"

import { ExampleFrame } from "@/app/examples/example-frame"

import { Demo } from "./demo"

export const metadata: Metadata = {
  title: "Agenda",
  description: "Agenda por día, semana, mes, lista y año, con filtro por persona. Datos de un estudio inventado.",
}

export default function Page() {
  return (
    <ExampleFrame
      title="Agenda"
      description="Estudio Cálamo, un taller inventado. D, S, M, L y A cambian la vista; Alt y flechas mueven el evento. Sincronizar no llama a ningún proveedor."
      size="desk"
    >
      <Demo />
    </ExampleFrame>
  )
}
