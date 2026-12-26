"use client"

import { StressCase } from "@/app/examples/stress-case"
import { EmojiPicker, EmojiReactionBar } from "@/registry/ui/emoji-picker"

const token = "G".repeat(60)

export default function StressPage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8">
      <h1 className="text-2xl font-semibold">Estrés · Selector de emojis</h1>
      <StressCase label="320px" width={320}>
        <EmojiPicker />
      </StressCase>
      <StressCase label="390px" width={390}>
        <EmojiPicker locale="en" />
      </StressCase>
      <StressCase label="Vacío, carga y error">
        <EmojiPicker status="empty" />
        <EmojiPicker status="loading" />
        <EmojiPicker status="error" onRetry={() => undefined} />
      </StressCase>
      <StressCase label="Búsqueda sin resultados y recientes vacíos">
        <EmojiPicker defaultQuery={token} />
        <EmojiPicker defaultCategory="recents" defaultRecents={[]} />
      </StressCase>
      <StressCase label="RTL" width={320}>
        <div dir="rtl">
          <EmojiPicker locale="es-MX" />
        </div>
      </StressCase>
      <StressCase label="Barra de reacciones">
        <EmojiReactionBar />
      </StressCase>
      <StressCase label="Ancho">
        <div className="w-[960px] max-w-none">
          <EmojiPicker className="max-w-md" />
        </div>
      </StressCase>
    </main>
  )
}
