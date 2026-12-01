"use client"

import { StressCase } from "@/app/examples/stress-case"
import { RichTextEditor, richTextEditorLabelsEs } from "@/registry/ui/rich-text-editor"

const token = "N".repeat(60)
const features = { tasks: true, code: true, count: { max: 80 } } as const

export default function StressPage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8">
      <h1 className="text-2xl font-semibold">Estrés · Editor de texto</h1>
      <StressCase label="Vacío">
        <RichTextEditor aria-label="Vacío" placeholder="Sin texto" labels={richTextEditorLabelsEs} features={features} />
      </StressCase>
      <StressCase label="320px · token de 60 y código largo" width={320}>
        <RichTextEditor
          aria-label="Largo"
          labels={richTextEditorLabelsEs}
          features={features}
          defaultMarkdown={`- [ ] ${token}\n\n\`\`\`ts\nconst ${token} = "${token}"\n\`\`\`\n\n${token}`}
        />
      </StressCase>
      <StressCase label="RTL" width={320}>
        <div dir="rtl">
          <RichTextEditor aria-label="RTL" features={{ tasks: true, code: true }} defaultMarkdown={"- [x] مهمة\n- [ ] مهمة طويلة جدا\n\n```\nكود\n```"} />
        </div>
      </StressCase>
      <StressCase label="Diez tareas anidadas">
        <RichTextEditor
          aria-label="Diez"
          labels={richTextEditorLabelsEs}
          features={{ tasks: true }}
          defaultMarkdown={Array.from({ length: 10 }, (_, index) => `${"  ".repeat(index % 3)}- [${index % 2 ? "x" : " "}] Pieza ${index + 1}`).join("\n")}
        />
      </StressCase>
      <StressCase label="Compacto y sobre el límite" width={320}>
        <RichTextEditor aria-label="Respuesta" variant="compact" labels={richTextEditorLabelsEs} features={{ count: { max: 10 } }} defaultMarkdown="Una respuesta que ya pasó el límite." />
      </StressCase>
    </main>
  )
}
