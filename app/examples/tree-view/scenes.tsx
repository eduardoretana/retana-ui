"use client"

import { useState } from "react"
import { FileCode2, FileJson, FileText, Palette } from "lucide-react"

import { SceneStatus } from "@/app/catalog/scene-frame"
import { formatSceneCall, sceneText, type Scene, type SceneFrame, type SceneRenderProps } from "@/app/catalog/scene-types"
import { TreeView, type TreeFileIconMap } from "@/registry/ui/tree-view"

import {
  deep,
  disabled,
  empty,
  error as broken,
  filled,
  indeterminate,
  keyboard,
  keyHints,
  loading,
  org,
  plusMinus,
  treeLabels,
  treeNodes,
  type TreeFixture,
} from "./fixtures"

const frame: SceneFrame = { size: "sm", surface: "card", padding: "md" }

/** Host icons by extension, tinted with theme tokens only. */
const fileIcons: TreeFileIconMap = {
  tsx: <FileCode2 size={16} strokeWidth={1.7} className="text-primary" />,
  ts: <FileCode2 size={16} strokeWidth={1.7} className="text-primary" />,
  css: <Palette size={16} strokeWidth={1.7} className="text-chart-2" />,
  md: <FileText size={16} strokeWidth={1.7} className="text-chart-3" />,
  json: <FileJson size={16} strokeWidth={1.7} className="text-chart-4" />,
}

function TreeScene({ locale, log, fixture, hints = false }: SceneRenderProps & { fixture: TreeFixture; hints?: boolean }) {
  const nodes = treeNodes(fixture.seeds, locale)
  const [checked, setChecked] = useState(fixture.checked ?? [])
  const [state, setState] = useState(fixture.state ?? "ready")

  return (
    <div className="flex flex-col gap-3">
      <TreeView
        nodes={nodes}
        aria-label={fixture.name[locale]}
        defaultExpandedIds={fixture.expanded}
        toggle={fixture.toggle}
        fileIcons={fixture.checkable ? undefined : fileIcons}
        renderIcon={fixture.checkable ? () => null : undefined}
        checkable={fixture.checkable}
        checkedIds={fixture.checkable ? checked : undefined}
        onCheckedChange={(ids, change) => {
          setChecked(ids)
          log(formatSceneCall("onCheckedChange", [ids, { id: change.id, checked: change.checked }]))
        }}
        onSelect={(node) => log(formatSceneCall("onSelect", [node.id]))}
        onExpandedChange={(ids) => log(formatSceneCall("onExpandedChange", [ids]))}
        state={state}
        onRetry={() => {
          log(formatSceneCall("onRetry"))
          setState("ready")
        }}
        labels={treeLabels(locale)}
      />
      {fixture.note ? <SceneStatus tone="loading">{fixture.note[locale]}</SceneStatus> : null}
      {hints ? (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          {keyHints.map((hint) => (
            <div key={hint.es} className="flex min-w-0 items-center gap-2">
              <dt>
                <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">{hint.keys[locale]}</kbd>
              </dt>
              <dd className="min-w-0 truncate">{sceneText(locale, hint.es, hint.en)}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  )
}

function scene(fixture: TreeFixture, hints = false) {
  return function Render(props: SceneRenderProps) {
    return <TreeScene {...props} fixture={fixture} hints={hints} />
  }
}

export const scenes: Scene[] = [
  { id: "filled", label: "Lleno", labelEn: "Filled", render: scene(filled), frame },
  { id: "empty", label: "Vacío", labelEn: "Empty", render: scene(empty), frame },
  { id: "loading", label: "Cargando", labelEn: "Loading", render: scene(loading), frame },
  { id: "error", label: "Error", labelEn: "Error", render: scene(broken), frame },
  { id: "deep", label: "Profundo", labelEn: "Deep", render: scene(deep), frame },
  { id: "indeterminate", label: "Indeterminado", labelEn: "Indeterminate", render: scene(indeterminate), frame },
  { id: "disabled", label: "Deshabilitado", labelEn: "Disabled", render: scene(disabled), frame },
  { id: "keyboard", label: "Teclado", labelEn: "Keyboard", render: scene(keyboard, true), frame },
  { id: "org", label: "Organigrama", labelEn: "Org chart", render: scene(org), frame },
  { id: "plus-minus", label: "Más y menos", labelEn: "Plus and minus", render: scene(plusMinus), frame },
]
