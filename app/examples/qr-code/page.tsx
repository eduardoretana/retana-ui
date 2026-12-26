import type { Metadata } from "next"

import { ExampleFrame } from "@/app/examples/example-frame"

import { Demo } from "./demo"

export const metadata: Metadata = {
  title: "Código QR",
  description: "Código QR en SVG, con corrección de error, formas de módulo y descarga.",
}

export default function QrCodePage() {
  return (
    <ExampleFrame
      title="Código QR"
      description="Cambia el enlace y el SVG se regenera. Descarga SVG o PNG. El taller, el horno y las URLs son ficticios."
    >
      <Demo />
    </ExampleFrame>
  )
}
