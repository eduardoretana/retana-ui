"use client"

import { formatSceneCall, type Scene, type SceneFrame, type SceneRenderProps } from "@/app/catalog/scene-types"
import { ImageCropper } from "@/registry/ui/image-cropper"

import { avatar, empty, error, filled, loading, panoramaExtrema, type CropFixture } from "./fixtures"

const frame: SceneFrame = { size: "lg", surface: "canvas", padding: "md" }

function CropScene({ locale, log, fixture }: SceneRenderProps & { fixture: CropFixture }) {
  return (
    <ImageCropper
      src={fixture.src}
      alt={fixture.alt[locale]}
      locale={locale}
      status={fixture.status}
      defaultAspect={fixture.aspect}
      defaultMask={fixture.mask}
      defaultPortraitRatio={fixture.portraitRatio}
      download
      onRetry={() => log(formatSceneCall("onRetry"))}
      onCrop={(result) => log(formatSceneCall("onCrop", [{ type: result.type, width: result.width, height: result.height }]))}
      onExport={(result) =>
        log(formatSceneCall("onExport", [{ type: result.type, width: result.width, height: result.height }]))
      }
    />
  )
}

function scene(fixture: CropFixture) {
  return function Render(props: SceneRenderProps) {
    return <CropScene {...props} fixture={fixture} />
  }
}

export const scenes: Scene[] = [
  { id: "filled", label: "Lleno", labelEn: "Filled", render: scene(filled), frame },
  { id: "empty", label: "Vacío", labelEn: "Empty", render: scene(empty), frame },
  { id: "loading", label: "Cargando", labelEn: "Loading", render: scene(loading), frame },
  { id: "error", label: "Error", labelEn: "Error", render: scene(error), frame },
  { id: "avatar", label: "Avatar circular", labelEn: "Circular avatar", render: scene(avatar), frame },
  {
    id: "panorama",
    label: "Panorámica extrema",
    labelEn: "Extreme panorama",
    render: scene(panoramaExtrema),
    frame,
  },
]
