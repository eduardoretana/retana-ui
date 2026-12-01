"use client"

import { SceneStatus } from "@/app/catalog/scene-frame"
import { formatSceneCall, type Scene, type SceneFrame, type SceneLocale, type SceneRenderProps } from "@/app/catalog/scene-types"
import { RichTextEditor, richTextEditorLabelsEs, type RichTextEditorFeatures } from "@/registry/ui/rich-text-editor"

import { code, copy, counted, COUNT_MAX, empty, error, filled, loading, over, OVER_MAX, readonly, reply, tasks, type EditorFixture } from "./fixtures"

const frame: SceneFrame = { size: "md", surface: "card", padding: "md" }
const all: RichTextEditorFeatures = { tasks: true, code: true, count: true }

const labelsFor = (locale: SceneLocale) => locale === "es" ? richTextEditorLabelsEs : undefined

function Note({ locale, fixture, features = all, readOnly = false }: { locale: SceneLocale; fixture?: EditorFixture; features?: RichTextEditorFeatures; readOnly?: boolean }) {
  return (
    <RichTextEditor
      key={locale}
      aria-label={copy.editor[locale]}
      placeholder={copy.placeholder[locale]}
      blockHint={copy.blockHint[locale]}
      labels={labelsFor(locale)}
      features={features}
      readOnly={readOnly}
      defaultMarkdown={fixture?.[locale]}
    />
  )
}

function Reply({ locale, log }: SceneRenderProps) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-input px-3 py-2 focus-within:border-ring">
      <RichTextEditor
        key={locale}
        variant="compact"
        aria-label={copy.reply[locale]}
        placeholder={copy.replyPlaceholder[locale]}
        blockHint={copy.blockHint[locale]}
        labels={labelsFor(locale)}
        features={{ tasks: true }}
        defaultMarkdown={reply[locale]}
        onSubmit={(value) => log(formatSceneCall("onSubmit", [value.markdown]))}
      />
      <p className="text-end text-xs text-muted-foreground">{copy.submitHint[locale]}</p>
    </div>
  )
}

function Loading({ locale }: SceneRenderProps) {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      <SceneStatus tone="loading">{loading.status[locale]}</SceneStatus>
      <Note locale={locale} fixture={empty} readOnly />
    </div>
  )
}

function Failed({ locale }: SceneRenderProps) {
  return (
    <div className="flex flex-col gap-3">
      <SceneStatus tone="error">{error.status[locale]}</SceneStatus>
      <Note locale={locale} fixture={error.body} />
    </div>
  )
}

function note(fixture: EditorFixture | undefined, features: RichTextEditorFeatures = all, readOnly = false) {
  return function Render({ locale }: SceneRenderProps) {
    return <Note locale={locale} fixture={fixture} features={features} readOnly={readOnly} />
  }
}

export const scenes: Scene[] = [
  { id: "filled", label: "Lleno", labelEn: "Filled", render: note(filled), frame },
  { id: "empty", label: "Vacío", labelEn: "Empty", render: note(empty), frame },
  { id: "loading", label: "Cargando", labelEn: "Loading", render: Loading, frame },
  { id: "error", label: "Error", labelEn: "Error", render: Failed, frame },
  { id: "tasks", label: "Tareas", labelEn: "Tasks", render: note(tasks, { tasks: true }), frame },
  { id: "code", label: "Código", labelEn: "Code", render: note(code, { code: true }), frame },
  { id: "count", label: "Conteo", labelEn: "Count", render: note(counted, { count: { max: COUNT_MAX } }), frame },
  { id: "over", label: "Sobre el límite", labelEn: "Over the limit", render: note(over, { count: { max: OVER_MAX } }), frame },
  { id: "compact", label: "Compacto", labelEn: "Compact", render: Reply, frame },
  { id: "readonly", label: "Solo lectura", labelEn: "Read only", render: note(readonly, { tasks: true }, true), frame },
]
