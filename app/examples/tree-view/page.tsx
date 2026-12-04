import type { Metadata } from "next"

import { ExampleFrame } from "@/app/examples/example-frame"

import { Demo } from "./demo"

export const metadata: Metadata = {
  title: "Árbol de archivos",
  description: "Carpetas, permisos con casillas de tres estados y organigramas que se manejan con el teclado.",
}

export default function TreeViewPage() {
  return (
    <ExampleFrame
      title="Árbol de archivos"
      description="Las flechas abren una carpeta y mueven el foco. En permisos, Espacio marca la rama completa y el padre queda a medias cuando falta un hijo."
    >
      <Demo />
    </ExampleFrame>
  )
}
