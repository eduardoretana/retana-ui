import type { Metadata } from "next"

import { ExampleFrame } from "@/app/examples/example-frame"

import { Demo } from "./demo"

export const metadata: Metadata = {
  title: "Selector de emojis",
  description: "Busca en es-MX y EN, recorre categorías y elige un tono de piel.",
}

export default function EmojiPickerPage() {
  return (
    <ExampleFrame
      title="Selector de emojis"
      description="El panel emite onSelect(emoji). La barra compacta abre el mismo selector con el botón +."
    >
      <Demo />
    </ExampleFrame>
  )
}
