import type { Metadata } from "next"

import { ExampleFrame } from "@/app/examples/example-frame"

import { Demo } from "./demo"

export const metadata: Metadata = {
  title: "Testimonios en foco",
  description: "Una cita grande cambia con el perfil. La métrica rueda desde el valor anterior.",
}

export default function Page() {
  return (
    <ExampleFrame
      title="Testimonios en foco"
      description="Elige un perfil para cambiar la cita. Las flechas mueven el foco y la selección. La variante A pone la cuadrícula al lado; la B, debajo."
      size="desk"
    >
      <Demo />
    </ExampleFrame>
  )
}
