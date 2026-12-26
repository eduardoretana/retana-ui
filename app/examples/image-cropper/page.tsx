import type { Metadata } from "next"

import { ExampleFrame } from "@/app/examples/example-frame"

import { Demo } from "./demo"

export const metadata: Metadata = {
  title: "Recorte de imagen",
  description: "Encuadra, gira y exporta un recorte con canvas propio.",
}

export default function ImageCropperPage() {
  return (
    <ExampleFrame
      title="Recorte de imagen"
      description="Proporción libre o fija, máscara rectangular o circular, paneo, zoom, giro y exportación PNG, JPEG o WebP."
      size="wide"
    >
      <Demo />
    </ExampleFrame>
  )
}
