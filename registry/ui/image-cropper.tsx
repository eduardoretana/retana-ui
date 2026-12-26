"use client"

/**
 * Clean-room image cropper. Own canvas export, no crop library.
 * Behavior notes live in docs/image-cropper.md and NOTICE.
 */

import * as React from "react"
import {
  Crop,
  Download,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
  Undo2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { cn } from "@/lib/utils"
import {
  DEFAULT_STAGE,
  INITIAL_VIEW,
  aspectRatio,
  constrainPan,
  displayScale,
  downloadCrop,
  fitCropRect,
  imageCropperLabelsEn,
  imageCropperLabelsEs,
  mimeExtension,
  panStep,
  renderCrop,
  resizeFreeCrop,
  tokenPaint,
  type CropAspect,
  type CropFormat,
  type CropLocale,
  type CropMask,
  type CropPortraitRatio,
  type CropResult,
  type CropStatus,
  type CropView,
  type ImageCropperLabels,
  type Point,
  type Rect,
  type Size,
} from "@/registry/retana/lib/image-cropper"

export type {
  CropAspect,
  CropFormat,
  CropLocale,
  CropMask,
  CropPortraitRatio,
  CropResult,
  CropStatus,
  ImageCropperLabels,
}

export { imageCropperLabelsEn, imageCropperLabelsEs }

export type ImageCropperClassNames = {
  root?: string
  stage?: string
  toolbar?: string
  actions?: string
}

export type ImageCropperProps = {
  src?: string | File | null
  alt?: string
  aspect?: CropAspect
  defaultAspect?: CropAspect
  onAspectChange?: (aspect: CropAspect) => void
  portraitRatio?: CropPortraitRatio
  defaultPortraitRatio?: CropPortraitRatio
  mask?: CropMask
  defaultMask?: CropMask
  onMaskChange?: (mask: CropMask) => void
  format?: CropFormat
  defaultFormat?: CropFormat
  quality?: number
  locale?: CropLocale
  labels?: Partial<ImageCropperLabels>
  status?: CropStatus
  errorMessage?: string
  onRetry?: () => void
  onCrop?: (result: CropResult) => void
  onExport?: (result: CropResult) => void
  download?: boolean
  fileName?: string
  minZoom?: number
  maxZoom?: number
  allowFreeRotation?: boolean
  disabled?: boolean
  className?: string
  classNames?: ImageCropperClassNames
}

const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const

function labelsFor(locale: CropLocale, override?: Partial<ImageCropperLabels>): ImageCropperLabels {
  const base = locale === "en" ? imageCropperLabelsEn : imageCropperLabelsEs
  return override ? { ...base, ...override } : base
}

function readStage(node: HTMLElement | null): Size {
  if (!node) return DEFAULT_STAGE
  const rect = node.getBoundingClientRect()
  return {
    width: rect.width || DEFAULT_STAGE.width,
    height: rect.height || DEFAULT_STAGE.height,
  }
}

function cropHolePath(stage: Size, crop: Rect, circle: boolean) {
  const outer = `M0 0H${stage.width}V${stage.height}H0Z`
  if (!circle) {
    return `path(evenodd, "${outer} M${crop.x} ${crop.y}h${crop.width}v${crop.height}h${-crop.width}Z")`
  }
  const cx = crop.x + crop.width / 2
  const cy = crop.y + crop.height / 2
  const r = Math.min(crop.width, crop.height) / 2
  return `path(evenodd, "${outer} M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0")`
}

export function ImageCropper({
  src = null,
  alt,
  aspect,
  defaultAspect = "free",
  onAspectChange,
  portraitRatio,
  defaultPortraitRatio = "4:5",
  mask,
  defaultMask = "rect",
  onMaskChange,
  format,
  defaultFormat = "image/png",
  quality = 0.92,
  locale = "es",
  labels: labelsProp,
  status,
  errorMessage,
  onRetry,
  onCrop,
  onExport,
  download = false,
  fileName,
  minZoom = 1,
  maxZoom = 4,
  allowFreeRotation = true,
  disabled = false,
  className,
  classNames,
}: ImageCropperProps) {
  const labels = labelsFor(locale, labelsProp)
  const stageRef = React.useRef<HTMLDivElement>(null)
  const imageRef = React.useRef<HTMLImageElement>(null)
  const dragRef = React.useRef<{
    pointer: number
    x: number
    y: number
    panX: number
    panY: number
    handle?: string
    crop?: Rect
  } | null>(null)
  const pinchRef = React.useRef<{ distance: number; zoom: number } | null>(null)
  const pointersRef = React.useRef(new Map<number, Point>())

  const [stage, setStage] = React.useState<Size>(DEFAULT_STAGE)
  const [bitmap, setBitmap] = React.useState<{ src: string; size: Size } | null>(null)
  const [brokenSrc, setBrokenSrc] = React.useState<string | null>(null)
  const [innerAspect, setInnerAspect] = React.useState<CropAspect>(defaultAspect)
  const [innerPortrait, setInnerPortrait] = React.useState<CropPortraitRatio>(defaultPortraitRatio)
  const [innerMask, setInnerMask] = React.useState<CropMask>(defaultMask)
  const [innerFormat, setInnerFormat] = React.useState<CropFormat>(defaultFormat)
  const [view, setView] = React.useState<CropView>(INITIAL_VIEW)
  const [freeCrop, setFreeCrop] = React.useState<Rect | null>(null)
  const [interacting, setInteracting] = React.useState(false)
  const [announce, setAnnounce] = React.useState("")
  const [busy, setBusy] = React.useState(false)

  const currentAspect = aspect ?? innerAspect
  const currentPortrait = portraitRatio ?? innerPortrait
  const currentMask = mask ?? innerMask
  const currentFormat = format ?? innerFormat
  const lockedRatio = currentMask === "circle" ? 1 : aspectRatio(currentAspect, currentPortrait)

  const objectUrl = React.useMemo(() => (src instanceof File ? URL.createObjectURL(src) : null), [src])
  React.useEffect(() => {
    if (!objectUrl) return
    return () => URL.revokeObjectURL(objectUrl)
  }, [objectUrl])

  const resolvedSrc = typeof src === "string" ? src : objectUrl
  const natural = bitmap && resolvedSrc && bitmap.src === resolvedSrc ? bitmap.size : null
  const loadState = !resolvedSrc ? "idle" : brokenSrc === resolvedSrc ? "error" : natural ? "ready" : "loading"

  function rememberBitmap(node: HTMLImageElement | null, src: string | null) {
    if (!node || !src || !node.complete || node.naturalWidth <= 0) return
    setBrokenSrc((current) => (current === src ? null : current))
    setBitmap((current) => {
      if (current?.src === src && current.size.width === node.naturalWidth && current.size.height === (node.naturalHeight || 1)) {
        return current
      }
      return { src, size: { width: node.naturalWidth, height: node.naturalHeight || 1 } }
    })
  }

  React.useLayoutEffect(() => {
    rememberBitmap(imageRef.current, resolvedSrc)
    // Cached data-URI images can finish before onLoad is attached.
  }, [resolvedSrc])

  React.useLayoutEffect(() => {
    const node = stageRef.current
    if (!node) return
    const measure = () => setStage(readStage(node))
    measure()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [resolvedSrc, loadState])

  const crop = lockedRatio == null ? (freeCrop ?? fitCropRect(stage, null)) : fitCropRect(stage, lockedRatio)
  const scale = natural ? displayScale(natural, crop, view) : 1
  const pan = natural
    ? constrainPan({ x: view.panX, y: view.panY }, natural, crop, scale, view.rotation)
    : { x: view.panX, y: view.panY }

  function setConstrained(next: CropView) {
    if (!natural) {
      setView(next)
      return
    }
    const nextScale = displayScale(natural, crop, next)
    const nextPan = constrainPan({ x: next.panX, y: next.panY }, natural, crop, nextScale, next.rotation)
    setView({ ...next, panX: nextPan.x, panY: nextPan.y, zoom: next.zoom })
  }

  const derivedStatus: CropStatus = (() => {
    if (status) return status
    if (!src) return "empty"
    if (loadState === "error") return "error"
    if (loadState !== "ready") return "loading"
    return "ready"
  })()

  const markInteract = React.useCallback(() => {
    setInteracting(true)
  }, [])

  const endInteract = React.useCallback(() => {
    window.setTimeout(() => setInteracting(false), 180)
  }, [])

  function changeAspect(next: CropAspect) {
    if (aspect == null) setInnerAspect(next)
    onAspectChange?.(next)
    setView(INITIAL_VIEW)
    setFreeCrop(next === "free" && currentMask !== "circle" ? fitCropRect(stage, null) : null)
    setAnnounce(labels[next])
  }

  function changeMask(next: CropMask) {
    if (mask == null) setInnerMask(next)
    onMaskChange?.(next)
    setView((current) => ({ ...current, panX: 0, panY: 0 }))
  }

  function reset() {
    setView(INITIAL_VIEW)
    setFreeCrop(lockedRatio == null ? fitCropRect(stage, null) : null)
    setAnnounce(labels.reset)
  }

  function rotateBy(delta: number) {
    markInteract()
    setConstrained({ ...view, rotation: view.rotation + delta })
    setAnnounce(`${labels.rotation} ${Math.round(view.rotation + delta)}°`)
    endInteract()
  }

  async function exportNow(kind: "crop" | "export") {
    const image = imageRef.current
    if (!image || !natural || derivedStatus !== "ready" || disabled) return
    setBusy(true)
    try {
      const result = await renderCrop({
        image,
        natural,
        crop,
        view: { ...view, panX: pan.x, panY: pan.y },
        mask: currentMask,
        format: currentFormat,
        quality,
        background: tokenPaint(stageRef.current, "--background"),
      })
      if (kind === "crop") onCrop?.(result)
      else onExport?.(result)
      if (download && kind === "export") {
        downloadCrop(result, fileName ?? `crop.${mimeExtension(currentFormat)}`)
      }
      setAnnounce(kind === "crop" ? labels.apply : labels.export)
    } finally {
      setBusy(false)
    }
  }

  function onStageKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (disabled || derivedStatus !== "ready") return
    const step = panStep(event.shiftKey, event.altKey)
    let dx = 0
    let dy = 0
    if (event.key === "ArrowLeft") dx = step
    else if (event.key === "ArrowRight") dx = -step
    else if (event.key === "ArrowUp") dy = step
    else if (event.key === "ArrowDown") dy = -step
    else if (event.key === "+" || event.key === "=") {
      event.preventDefault()
      markInteract()
      setConstrained({ ...view, zoom: Math.min(maxZoom, view.zoom + 0.1) })
      endInteract()
      return
    } else if (event.key === "-" || event.key === "_") {
      event.preventDefault()
      markInteract()
      setConstrained({ ...view, zoom: Math.max(minZoom, view.zoom - 0.1) })
      endInteract()
      return
    } else if (event.key === "Home") {
      event.preventDefault()
      reset()
      return
    } else {
      return
    }
    event.preventDefault()
    markInteract()
    setConstrained({ ...view, panX: view.panX + dx, panY: view.panY + dy })
    endInteract()
  }

  function pointerList() {
    return [...pointersRef.current.values()]
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (disabled || derivedStatus !== "ready") return
    const target = event.target as HTMLElement
    const handle = target.dataset.handle
    event.currentTarget.setPointerCapture(event.pointerId)
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    markInteract()
    if (pointersRef.current.size === 2) {
      const [a, b] = pointerList()
      if (a && b) {
        pinchRef.current = { distance: Math.hypot(a.x - b.x, a.y - b.y), zoom: view.zoom }
      }
      dragRef.current = null
      return
    }
    dragRef.current = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      panX: view.panX,
      panY: view.panY,
      handle,
      crop,
    }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!pointersRef.current.has(event.pointerId)) return
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointersRef.current.size === 2 && pinchRef.current) {
      const [a, b] = pointerList()
      if (!a || !b) return
      const distance = Math.hypot(a.x - b.x, a.y - b.y)
      const nextZoom = Math.min(maxZoom, Math.max(minZoom, pinchRef.current.zoom * (distance / pinchRef.current.distance)))
      setConstrained({ ...view, zoom: nextZoom })
      return
    }
    const drag = dragRef.current
    if (!drag || drag.pointer !== event.pointerId) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    if (drag.handle && drag.crop && lockedRatio == null) {
      setFreeCrop(resizeFreeCrop(drag.crop, drag.handle, dx, dy, stage))
      return
    }
    setConstrained({ ...view, panX: drag.panX + dx, panY: drag.panY + dy })
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    pointersRef.current.delete(event.pointerId)
    if (pointersRef.current.size < 2) pinchRef.current = null
    if (dragRef.current?.pointer === event.pointerId) dragRef.current = null
    endInteract()
  }

  const imageStyle: React.CSSProperties | undefined = natural
    ? {
        width: natural.width,
        height: natural.height,
        transform: `translate(-50%, -50%) translate(${pan.x}px, ${pan.y}px) rotate(${view.rotation}deg) scale(${(view.flipX ? -1 : 1) * scale}, ${(view.flipY ? -1 : 1) * scale})`,
      }
    : undefined

  const cropPercent = {
    x: (crop.x / stage.width) * 100,
    y: (crop.y / stage.height) * 100,
    w: (crop.width / stage.width) * 100,
    h: (crop.height / stage.height) * 100,
  }

  const showGrid = interacting && derivedStatus === "ready"
  const output = natural ? { width: Math.round(crop.width / scale), height: Math.round(crop.height / scale) } : null

  return (
    <section
      data-slot="image-cropper"
      data-status={derivedStatus}
      data-aspect={currentMask === "circle" ? "square" : currentAspect}
      data-mask={currentMask}
      data-zoom={view.zoom.toFixed(2)}
      data-rotation={String(Math.round(view.rotation))}
      data-flip-x={view.flipX ? "true" : "false"}
      data-flip-y={view.flipY ? "true" : "false"}
      data-pan-x={pan.x.toFixed(1)}
      data-pan-y={pan.y.toFixed(1)}
      aria-label={labels.root}
      className={cn("flex w-full min-w-0 flex-col gap-3 text-foreground", className, classNames?.root)}
    >
      <div
        ref={stageRef}
        data-slot="image-cropper-stage"
        role="application"
        tabIndex={disabled || derivedStatus !== "ready" ? -1 : 0}
        aria-label={labels.stage}
        aria-describedby={undefined}
        onKeyDown={onStageKey}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={cn(
          "relative isolate h-72 w-full touch-none overflow-hidden rounded-xl border border-border bg-muted outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:h-80",
          classNames?.stage,
        )}
        style={{ touchAction: "none" }}
      >
        {derivedStatus === "ready" || derivedStatus === "loading" ? (
          resolvedSrc ? (
            // Host supplies the bitmap. A native img keeps canvas export CORS-simple.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              ref={imageRef}
              src={resolvedSrc}
              alt={alt ?? labels.root}
              draggable={false}
              onLoad={(event) => {
                const node = event.currentTarget
                if (!resolvedSrc) return
                setBrokenSrc(null)
                setBitmap({
                  src: resolvedSrc,
                  size: { width: node.naturalWidth || 1, height: node.naturalHeight || 1 },
                })
              }}
              onError={() => {
                if (resolvedSrc) setBrokenSrc(resolvedSrc)
              }}
              className={cn(
                "pointer-events-none absolute top-1/2 left-1/2 max-w-none origin-center",
                "transition-[transform,opacity] duration-150 motion-reduce:transition-none",
                derivedStatus === "loading" ? "opacity-0" : "opacity-100",
              )}
              style={imageStyle}
            />
          ) : null
        ) : null}

        {derivedStatus === "ready" ? (
          <>
            <div
              data-slot="image-cropper-overlay"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-foreground/45"
              style={{ clipPath: cropHolePath(stage, crop, currentMask === "circle") }}
            />
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute border-2 border-background",
                currentMask === "circle" ? "rounded-full" : "rounded-sm",
              )}
              style={{
                left: crop.x,
                top: crop.y,
                width: crop.width,
                height: crop.height,
              }}
            >
              {showGrid ? (
                <div data-slot="image-cropper-grid" className="absolute inset-0">
                  <span className="absolute inset-y-0 left-1/3 w-px bg-background/80" />
                  <span className="absolute inset-y-0 left-2/3 w-px bg-background/80" />
                  <span className="absolute inset-x-0 top-1/3 h-px bg-background/80" />
                  <span className="absolute inset-x-0 top-2/3 h-px bg-background/80" />
                </div>
              ) : null}
            </div>
          </>
        ) : null}

        {derivedStatus === "ready" && lockedRatio == null
          ? HANDLES.map((handle) => (
              <button
                key={handle}
                type="button"
                data-handle={handle}
                aria-label={`${labels.free} ${handle}`}
                className="absolute z-10 size-3 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-border bg-background shadow-sm focus-visible:ring-3 focus-visible:ring-ring/50"
                style={{
                  left: `${cropPercent.x + (handle.includes("w") ? 0 : handle.includes("e") ? cropPercent.w : cropPercent.w / 2)}%`,
                  top: `${cropPercent.y + (handle.includes("n") ? 0 : handle.includes("s") ? cropPercent.h : cropPercent.h / 2)}%`,
                }}
              />
            ))
          : null}

        {derivedStatus === "loading" ? (
          <div className="absolute inset-0 flex items-center justify-center bg-muted" role="status">
            <p className="text-sm text-muted-foreground">{labels.loading}</p>
          </div>
        ) : null}

        {derivedStatus === "empty" ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center">
            <Crop className="size-6 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">{labels.emptyTitle}</p>
            <p className="text-sm text-muted-foreground">{labels.emptyDescription}</p>
          </div>
        ) : null}

        {derivedStatus === "error" ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center" role="alert">
            <p className="text-sm font-medium">{labels.errorTitle}</p>
            <p className="text-sm text-muted-foreground">{errorMessage ?? labels.errorDescription}</p>
            {onRetry ? (
              <Button type="button" size="sm" variant="outline" onClick={onRetry}>
                {labels.retry}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
      <p className="text-xs text-muted-foreground">{labels.panHint}</p>

      <div className={cn("flex flex-wrap items-center gap-2", classNames?.toolbar)} role="group" aria-label={labels.aspect}>
        {(["free", "square", "portrait", "wide"] as const).map((id) => (
          <Button
            key={id}
            type="button"
            size="sm"
            variant={currentAspect === id && currentMask !== "circle" ? "default" : "outline"}
            aria-pressed={currentAspect === id && currentMask !== "circle"}
            disabled={disabled || derivedStatus !== "ready"}
            onClick={() => changeAspect(id)}
          >
            {labels[id]}
          </Button>
        ))}
        {currentAspect === "portrait" && currentMask !== "circle" ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled || derivedStatus !== "ready"}
            aria-label={labels.portraitRatio}
            onClick={() => setInnerPortrait(currentPortrait === "4:5" ? "3:4" : "4:5")}
          >
            {currentPortrait}
          </Button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={labels.mask}>
        <Button
          type="button"
          size="sm"
          variant={currentMask === "rect" ? "default" : "outline"}
          aria-pressed={currentMask === "rect"}
          disabled={disabled || derivedStatus !== "ready"}
          onClick={() => changeMask("rect")}
        >
          {labels.maskRect}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={currentMask === "circle" ? "default" : "outline"}
          aria-pressed={currentMask === "circle"}
          disabled={disabled || derivedStatus !== "ready"}
          onClick={() => changeMask("circle")}
        >
          {labels.maskCircle}
        </Button>
        {output ? (
          <span data-slot="image-cropper-size" className="text-xs text-muted-foreground">
            {labels.size(output.width, output.height)}
          </span>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex min-w-0 flex-col gap-1 text-xs font-medium">
          {labels.zoom}
          <Slider
            min={minZoom}
            max={maxZoom}
            step={0.05}
            value={[view.zoom]}
            disabled={disabled || derivedStatus !== "ready"}
            aria-label={labels.zoom}
            onValueChange={(value) => {
              const next = value[0]
              if (next == null) return
              markInteract()
              setConstrained({ ...view, zoom: next })
              endInteract()
            }}
          />
        </label>
        {allowFreeRotation ? (
          <label className="flex min-w-0 flex-col gap-1 text-xs font-medium">
            {labels.rotation}
            <Slider
              min={-180}
              max={180}
              step={1}
              value={[view.rotation]}
              disabled={disabled || derivedStatus !== "ready"}
              aria-label={labels.rotation}
              onValueChange={(value) => {
                const next = value[0]
                if (next == null) return
                markInteract()
                setConstrained({ ...view, rotation: next })
                endInteract()
              }}
            />
          </label>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          aria-label={labels.rotateLeft}
          disabled={disabled || derivedStatus !== "ready"}
          onClick={() => rotateBy(-90)}
        >
          <RotateCcw />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          aria-label={labels.rotateRight}
          disabled={disabled || derivedStatus !== "ready"}
          onClick={() => rotateBy(90)}
        >
          <RotateCw />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          aria-label={labels.flipH}
          aria-pressed={view.flipX}
          disabled={disabled || derivedStatus !== "ready"}
          onClick={() => {
            markInteract()
            setView({ ...view, flipX: !view.flipX })
            endInteract()
          }}
        >
          <FlipHorizontal2 />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          aria-label={labels.flipV}
          aria-pressed={view.flipY}
          disabled={disabled || derivedStatus !== "ready"}
          onClick={() => {
            markInteract()
            setView({ ...view, flipY: !view.flipY })
            endInteract()
          }}
        >
          <FlipVertical2 />
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={disabled || derivedStatus !== "ready"}
          onClick={reset}
        >
          <Undo2 />
          {labels.reset}
        </Button>
      </div>

      <div className={cn("flex flex-wrap items-center gap-2", classNames?.actions)}>
        <label className="flex items-center gap-2 text-xs font-medium">
          {labels.format}
          <select
            className="h-8 rounded-lg border border-border bg-background px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            value={currentFormat}
            disabled={disabled || derivedStatus !== "ready"}
            aria-label={labels.format}
            onChange={(event) => setInnerFormat(event.target.value as CropFormat)}
          >
            <option value="image/png">{labels.png}</option>
            <option value="image/jpeg">{labels.jpeg}</option>
            <option value="image/webp">{labels.webp}</option>
          </select>
        </label>
        <Button
          type="button"
          size="sm"
          disabled={disabled || busy || derivedStatus !== "ready"}
          onClick={() => void exportNow("crop")}
        >
          {labels.apply}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={disabled || busy || derivedStatus !== "ready"}
          onClick={() => void exportNow("export")}
        >
          {download ? <Download /> : null}
          {download ? labels.download : labels.export}
        </Button>
      </div>
    </section>
  )
}
