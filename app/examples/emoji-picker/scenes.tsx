"use client"

import { useEffect, useRef, useState } from "react"

import { SceneStatus } from "@/app/catalog/scene-frame"
import { formatSceneCall, sceneText, type Scene, type SceneFrame, type SceneRenderProps } from "@/app/catalog/scene-types"
import { useSceneSim } from "@/app/catalog/use-scene-sim"
import { Button } from "@/components/ui/button"
import { EmojiPicker, EmojiPickerPopover, EmojiReactionBar } from "@/registry/ui/emoji-picker"

import { empty, error, filled, loading, reactionSeed, recentsEmpty, searchMiss, type EmojiPickerFixture } from "./fixtures"

const frame: SceneFrame = { size: "md", surface: "canvas", padding: "md" }

function pickerLocale(locale: SceneRenderProps["locale"]): EmojiPickerFixture["locale"] {
  return locale === "en" ? "en" : "es-MX"
}

function Picker({
  fixture,
  locale,
  log,
}: {
  fixture: EmojiPickerFixture
  locale: SceneRenderProps["locale"]
  log?: SceneRenderProps["log"]
}) {
  const [recents, setRecents] = useState(fixture.recents)
  const [query, setQuery] = useState(fixture.query)
  const [category, setCategory] = useState(fixture.category)
  const [skinTone, setSkinTone] = useState(fixture.skinTone)
  const resolved = pickerLocale(locale)

  return (
    <EmojiPicker
      locale={resolved}
      status={fixture.status}
      recents={recents}
      onRecentsChange={setRecents}
      query={query}
      onQueryChange={setQuery}
      category={category}
      onCategoryChange={setCategory}
      skinTone={skinTone}
      onSkinToneChange={setSkinTone}
      onSelect={(emoji) => log?.(formatSceneCall("onSelect", [emoji]))}
      onRetry={() => log?.(formatSceneCall("onRetry"))}
    />
  )
}

function FilledScene({ locale, log }: SceneRenderProps) {
  const [openNote, setOpenNote] = useState("")
  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <Picker fixture={filled} locale={locale} log={log} />
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <EmojiPickerPopover
          locale={pickerLocale(locale)}
          recents={filled.recents}
          onSelect={(emoji) => {
            setOpenNote(emoji)
            log(formatSceneCall("onSelect", [emoji]))
          }}
        />
        <EmojiReactionBar
          locale={pickerLocale(locale)}
          emojis={reactionSeed}
          onSelect={(emoji) => log(formatSceneCall("onSelect", [emoji]))}
        />
      </div>
      {openNote ? (
        <p className="text-sm text-muted-foreground">{sceneText(locale, `Elegiste ${openNote}`, `You picked ${openNote}`)}</p>
      ) : null}
    </div>
  )
}

function EmptyScene({ locale }: SceneRenderProps) {
  return <Picker fixture={empty} locale={locale} />
}

function LoadingScene({ locale, log }: SceneRenderProps) {
  const sim = useSceneSim(loading, log)
  const call = sim.call
  useEffect(() => {
    void call("load", (current) => current, () => filled, { silent: true, delay: 900 })
  }, [call])
  const waiting = sim.state.status === "loading"
  return (
    <div className="flex flex-col gap-3">
      {waiting ? <SceneStatus tone="loading">{sceneText(locale, "Leyendo el catálogo local…", "Reading the local catalog…")}</SceneStatus> : null}
      <Picker fixture={sim.state} locale={locale} log={log} />
    </div>
  )
}

function ErrorScene({ locale, log }: SceneRenderProps) {
  const sim = useSceneSim({ phase: "error" as "error" | "loading" | "ready" }, log)
  const attempt = useRef(0)
  return (
    <div className="flex flex-col gap-3">
      {sim.state.phase === "ready" ? (
        <Picker fixture={error.status === "error" ? filled : error} locale={locale} log={log} />
      ) : (
        <EmojiPicker
          locale={pickerLocale(locale)}
          status={sim.state.phase === "loading" ? "loading" : "error"}
          onRetry={() => {
            attempt.current += 1
            const fail = attempt.current === 1
            void sim.call(formatSceneCall("onRetry"), (current) => ({ ...current, phase: "loading" }), () => ({ phase: "ready" }), { fail })
          }}
        />
      )}
      {sim.state.phase === "error" ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={sim.pending != null}
          onClick={() => {
            attempt.current += 1
            const fail = attempt.current === 1
            void sim.call(formatSceneCall("onRetry"), (current) => ({ ...current, phase: "loading" }), () => ({ phase: "ready" }), { fail })
          }}
        >
          {sceneText(locale, "Reintentar", "Retry")}
        </Button>
      ) : null}
    </div>
  )
}

function SearchMissScene({ locale, log }: SceneRenderProps) {
  return <Picker fixture={searchMiss} locale={locale} log={log} />
}

function RecentsEmptyScene({ locale, log }: SceneRenderProps) {
  return <Picker fixture={recentsEmpty} locale={locale} log={log} />
}

export const scenes: Scene[] = [
  { id: "filled", label: "Lleno", labelEn: "Filled", render: FilledScene, frame },
  { id: "empty", label: "Vacío", labelEn: "Empty", render: EmptyScene, frame },
  { id: "loading", label: "Cargando", labelEn: "Loading", render: LoadingScene, frame },
  { id: "error", label: "Error", labelEn: "Error", render: ErrorScene, frame },
  { id: "search-miss", label: "Sin resultados", labelEn: "No results", render: SearchMissScene, frame },
  { id: "recents-empty", label: "Recientes vacíos", labelEn: "Empty recents", render: RecentsEmptyScene, frame },
]
