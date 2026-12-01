import type { Metadata } from "next"

import { ExampleFrame } from "@/app/examples/example-frame"

import { Demo } from "./demo"

export const metadata: Metadata = {
  title: "Editor de texto",
  description: "Markdown al escribir, tareas, código con lenguaje, conteo y un modo compacto para respuestas.",
}

export default function RichTextEditorPage() {
  return (
    <ExampleFrame
      title="Editor de texto"
      description="Escribe [ ] y un espacio para una tarea, tres acentos graves y ts para código, o / para bloques. ⌘↵ marca la tarea; en Compacto, envía."
      size="wide"
    >
      <Demo />
    </ExampleFrame>
  )
}
