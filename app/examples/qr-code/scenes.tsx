"use client"

import { useEffect, useState } from "react"

import { SceneStatus } from "@/app/catalog/scene-frame"
import { formatSceneCall, sceneText, type Scene, type SceneFrame, type SceneLocale, type SceneRenderProps } from "@/app/catalog/scene-types"
import { useSceneSim } from "@/app/catalog/use-scene-sim"
import { Button } from "@/components/ui/button"
import { QrCode, qrCodeLabels, qrCodeLabelsEn } from "@/registry/ui/qr-code"

import { dense, empty, error, filled, high, loading, nextVisit, type QrFixture } from "./fixtures"

const frame: SceneFrame = { size: "md", surface: "card", padding: "md" }

function labelsOf(locale: SceneLocale) {
  return locale === "en" ? qrCodeLabelsEn : qrCodeLabels
}

function Code({
  fixture,
  locale,
  status,
  onRetry,
}: {
  fixture: QrFixture
  locale: SceneLocale
  status?: "ready" | "loading" | "error"
  onRetry?: () => void
}) {
  return (
    <QrCode
      className="mx-auto w-full max-w-xs"
      value={fixture.value}
      errorCorrection={fixture.errorCorrection}
      moduleStyle={fixture.moduleStyle}
      eyeStyle={fixture.eyeStyle}
      caption={fixture.caption[locale]}
      labels={labelsOf(locale)}
      status={status}
      onRetry={onRetry}
    />
  )
}

function FilledScene({ locale, log }: SceneRenderProps) {
  const sim = useSceneSim(filled, log)
  const [value, setValue] = useState(sim.state.value)
  return (
    <div className="flex flex-col gap-3">
      <Code fixture={{ ...sim.state, value }} locale={locale} />
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          type="button"
          size="sm"
          onClick={() => {
            const next = value === filled.value ? nextVisit : filled.value
            setValue(next)
            log(formatSceneCall("value", [next]))
          }}
        >
          {sceneText(locale, "Cambiar visita", "Change visit")}
        </Button>
      </div>
    </div>
  )
}

function EmptyScene({ locale }: SceneRenderProps) {
  return <Code fixture={empty} locale={locale} />
}

function LoadingScene({ locale, log }: SceneRenderProps) {
  const sim = useSceneSim({ phase: "loading" as "loading" | "ready" }, log)
  const call = sim.call
  useEffect(() => {
    void call("load", (current) => current, () => ({ phase: "ready" }), { silent: true, delay: 900 })
  }, [call])
  return (
    <div className="flex flex-col gap-3">
      {sim.state.phase === "loading" ? (
        <SceneStatus tone="loading">{sceneText(locale, loading.caption.es, loading.caption.en)}</SceneStatus>
      ) : null}
      <Code fixture={filled} locale={locale} status={sim.state.phase === "loading" ? "loading" : "ready"} />
    </div>
  )
}

function ErrorScene({ locale, log }: SceneRenderProps) {
  const sim = useSceneSim({ phase: "error" as "error" | "ready" }, log)
  return (
    <div className="flex flex-col gap-3">
      {sim.state.phase === "error" ? (
        <SceneStatus tone="error">{sceneText(locale, error.caption.es, error.caption.en)}</SceneStatus>
      ) : null}
      <Code
        fixture={filled}
        locale={locale}
        status={sim.state.phase === "error" ? "error" : "ready"}
        onRetry={() => {
          void sim.call(formatSceneCall("onRetry"), () => ({ phase: "ready" }))
        }}
      />
    </div>
  )
}

function DenseScene({ locale }: SceneRenderProps) {
  return <Code fixture={dense} locale={locale} />
}

function HighScene({ locale }: SceneRenderProps) {
  return <Code fixture={high} locale={locale} />
}

export const scenes: Scene[] = [
  { id: "filled", label: "Lleno", labelEn: "Filled", render: FilledScene, frame },
  { id: "empty", label: "Vacío", labelEn: "Empty", render: EmptyScene, frame },
  { id: "loading", label: "Cargando", labelEn: "Loading", render: LoadingScene, frame },
  { id: "error", label: "Error", labelEn: "Error", render: ErrorScene, frame },
  { id: "dense", label: "URL densa", labelEn: "Dense URL", render: DenseScene, frame },
  { id: "high", label: "Corrección H", labelEn: "Correction H", render: HighScene, frame },
]
