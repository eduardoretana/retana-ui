/**
 * image-cropper helpers. Geometry, labels, and canvas export.
 * Clean-room: no crop library. Canvas drawing uses host tokens at runtime.
 */

export type CropAspect = "free" | "square" | "portrait" | "wide"
export type CropMask = "rect" | "circle"
export type CropFormat = "image/png" | "image/jpeg" | "image/webp"
export type CropPortraitRatio = "4:5" | "3:4"
export type CropStatus = "ready" | "loading" | "error" | "empty"
export type CropLocale = "es" | "en"

export type Size = { width: number; height: number }
export type Point = { x: number; y: number }
export type Rect = { x: number; y: number; width: number; height: number }

export type CropView = {
  zoom: number
  panX: number
  panY: number
  rotation: number
  flipX: boolean
  flipY: boolean
}

export type CropResult = {
  blob: Blob
  dataUrl: string
  width: number
  height: number
  type: CropFormat
  mask: CropMask
}

export type ImageCropperLabels = {
  root: string
  stage: string
  emptyTitle: string
  emptyDescription: string
  loading: string
  errorTitle: string
  errorDescription: string
  retry: string
  aspect: string
  free: string
  square: string
  portrait: string
  wide: string
  portraitRatio: string
  mask: string
  maskRect: string
  maskCircle: string
  zoom: string
  zoomValue: (percent: number) => string
  rotation: string
  rotateLeft: string
  rotateRight: string
  flipH: string
  flipV: string
  reset: string
  apply: string
  export: string
  download: string
  format: string
  png: string
  jpeg: string
  webp: string
  size: (width: number, height: number) => string
  panHint: string
  grid: string
}

export const imageCropperLabelsEs: ImageCropperLabels = {
  root: "Recorte de imagen",
  stage: "Lienzo de recorte. Arrastra para encuadrar. Flechas para mover, Mayús para paso grande, Alt para paso fino.",
  emptyTitle: "Sin imagen",
  emptyDescription: "Elige una foto para recortarla.",
  loading: "Cargando la imagen…",
  errorTitle: "No se pudo cargar",
  errorDescription: "Revisa el archivo o la dirección e inténtalo de nuevo.",
  retry: "Reintentar",
  aspect: "Proporción",
  free: "Libre",
  square: "Cuadrado",
  portrait: "Retrato",
  wide: "Ancho",
  portraitRatio: "Proporción de retrato",
  mask: "Máscara",
  maskRect: "Rectangular",
  maskCircle: "Circular",
  zoom: "Zoom",
  zoomValue: (percent) => `${percent} %`,
  rotation: "Rotación",
  rotateLeft: "Rotar 90° a la izquierda",
  rotateRight: "Rotar 90° a la derecha",
  flipH: "Voltear horizontal",
  flipV: "Voltear vertical",
  reset: "Restablecer",
  apply: "Aplicar recorte",
  export: "Exportar",
  download: "Descargar",
  format: "Formato",
  png: "PNG",
  jpeg: "JPEG",
  webp: "WebP",
  size: (width, height) => `${width} × ${height}`,
  panHint: "Usa las flechas para mover la imagen dentro del encuadre.",
  grid: "Cuadrícula de tercios",
}

export const imageCropperLabelsEn: ImageCropperLabels = {
  root: "Image crop",
  stage: "Crop canvas. Drag to frame. Arrow keys pan, Shift for a large step, Alt for a fine step.",
  emptyTitle: "No image",
  emptyDescription: "Choose a photo to crop.",
  loading: "Loading the image…",
  errorTitle: "Could not load",
  errorDescription: "Check the file or address and try again.",
  retry: "Retry",
  aspect: "Aspect",
  free: "Free",
  square: "Square",
  portrait: "Portrait",
  wide: "Wide",
  portraitRatio: "Portrait ratio",
  mask: "Mask",
  maskRect: "Rectangle",
  maskCircle: "Circle",
  zoom: "Zoom",
  zoomValue: (percent) => `${percent}%`,
  rotation: "Rotation",
  rotateLeft: "Rotate 90° left",
  rotateRight: "Rotate 90° right",
  flipH: "Flip horizontal",
  flipV: "Flip vertical",
  reset: "Reset",
  apply: "Apply crop",
  export: "Export",
  download: "Download",
  format: "Format",
  png: "PNG",
  jpeg: "JPEG",
  webp: "WebP",
  size: (width, height) => `${width} × ${height}`,
  panHint: "Use the arrow keys to move the image inside the frame.",
  grid: "Rule of thirds",
}

export const INITIAL_VIEW: CropView = {
  zoom: 1,
  panX: 0,
  panY: 0,
  rotation: 0,
  flipX: false,
  flipY: false,
}

export const MIN_CROP = 48
export const STAGE_INSET = 16
export const DEFAULT_STAGE: Size = { width: 320, height: 320 }

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function aspectRatio(aspect: CropAspect, portraitRatio: CropPortraitRatio = "4:5"): number | null {
  if (aspect === "free") return null
  if (aspect === "square") return 1
  if (aspect === "wide") return 16 / 9
  return portraitRatio === "3:4" ? 3 / 4 : 4 / 5
}

export function fitCropRect(stage: Size, ratio: number | null, inset = STAGE_INSET): Rect {
  const maxW = Math.max(MIN_CROP, stage.width - inset * 2)
  const maxH = Math.max(MIN_CROP, stage.height - inset * 2)
  if (ratio == null) {
    const width = Math.max(MIN_CROP, maxW * 0.86)
    const height = Math.max(MIN_CROP, maxH * 0.86)
    return {
      x: (stage.width - width) / 2,
      y: (stage.height - height) / 2,
      width,
      height,
    }
  }
  let width = maxW
  let height = width / ratio
  if (height > maxH) {
    height = maxH
    width = height * ratio
  }
  return {
    x: (stage.width - width) / 2,
    y: (stage.height - height) / 2,
    width,
    height,
  }
}

export function rotatedSize(natural: Size, rotationDeg: number): Size {
  const rad = (rotationDeg * Math.PI) / 180
  const c = Math.abs(Math.cos(rad))
  const s = Math.abs(Math.sin(rad))
  return {
    width: natural.width * c + natural.height * s,
    height: natural.width * s + natural.height * c,
  }
}

export function coverScale(image: Size, crop: Size, rotation: number) {
  const box = rotatedSize(image, rotation)
  if (box.width <= 0 || box.height <= 0) return 1
  return Math.max(crop.width / box.width, crop.height / box.height)
}

export function displayScale(image: Size, crop: Size, view: CropView) {
  return coverScale(image, crop, view.rotation) * view.zoom
}

export function constrainPan(pan: Point, image: Size, crop: Size, scale: number, rotation: number): Point {
  const box = rotatedSize(image, rotation)
  const dispW = box.width * scale
  const dispH = box.height * scale
  const maxX = Math.max(0, (dispW - crop.width) / 2)
  const maxY = Math.max(0, (dispH - crop.height) / 2)
  return {
    x: clamp(pan.x, -maxX, maxX),
    y: clamp(pan.y, -maxY, maxY),
  }
}

/** Arrow step in CSS pixels. Alt is fine, Shift is large. */
export function panStep(shift: boolean, alt: boolean) {
  if (alt) return 1
  if (shift) return 24
  return 8
}

export function outputSize(crop: Size, scale: number, maxEdge = 1600): Size {
  const srcW = Math.max(1, crop.width / Math.max(scale, 0.0001))
  const srcH = Math.max(1, crop.height / Math.max(scale, 0.0001))
  const edge = Math.max(srcW, srcH)
  const factor = edge > maxEdge ? maxEdge / edge : 1
  return {
    width: Math.max(1, Math.round(srcW * factor)),
    height: Math.max(1, Math.round(srcH * factor)),
  }
}

export function resizeFreeCrop(
  crop: Rect,
  handle: string,
  dx: number,
  dy: number,
  stage: Size,
): Rect {
  let { x, y, width, height } = crop
  if (handle.includes("e")) width += dx
  if (handle.includes("s")) height += dy
  if (handle.includes("w")) {
    x += dx
    width -= dx
  }
  if (handle.includes("n")) {
    y += dy
    height -= dy
  }
  width = Math.max(MIN_CROP, width)
  height = Math.max(MIN_CROP, height)
  x = clamp(x, 0, Math.max(0, stage.width - width))
  y = clamp(y, 0, Math.max(0, stage.height - height))
  width = Math.min(width, stage.width - x)
  height = Math.min(height, stage.height - y)
  return { x, y, width, height }
}

export function mimeExtension(format: CropFormat) {
  if (format === "image/jpeg") return "jpg"
  if (format === "image/webp") return "webp"
  return "png"
}

export function tokenPaint(element: Element | null, token: string, fallbackToken = "CanvasText") {
  if (typeof window === "undefined") return fallbackToken
  const target = element ?? document.documentElement
  const value = getComputedStyle(target).getPropertyValue(token).trim()
  if (value) return value
  const color = getComputedStyle(target).color
  return color || fallbackToken
}

export type RenderCropInput = {
  image: CanvasImageSource
  natural: Size
  crop: Rect
  view: CropView
  mask: CropMask
  format: CropFormat
  quality?: number
  background?: string
  maxEdge?: number
}

function canvasToBlob(canvas: HTMLCanvasElement, format: CropFormat, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    if (typeof canvas.toBlob === "function") {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob)
          else reject(new Error("export-failed"))
        },
        format,
        quality,
      )
      return
    }
    try {
      const dataUrl = canvas.toDataURL(format, quality)
      const comma = dataUrl.indexOf(",")
      const binary = atob(dataUrl.slice(comma + 1))
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
      resolve(new Blob([bytes], { type: format }))
    } catch (error) {
      reject(error)
    }
  })
}

/** Draw the framed region onto a canvas the caller owns. */
export async function renderCrop(input: RenderCropInput): Promise<CropResult> {
  const quality = input.quality ?? 0.92
  const scale = displayScale(input.natural, input.crop, input.view)
  const size = outputSize(input.crop, scale, input.maxEdge)
  const canvas = document.createElement("canvas")
  canvas.width = size.width
  canvas.height = size.height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("canvas-unavailable")

  if (input.format !== "image/png" || input.mask === "circle") {
    ctx.fillStyle = input.background || tokenPaint(null, "--background")
    ctx.fillRect(0, 0, size.width, size.height)
  }

  ctx.save()
  if (input.mask === "circle") {
    ctx.beginPath()
    ctx.arc(size.width / 2, size.height / 2, Math.min(size.width, size.height) / 2, 0, Math.PI * 2)
    ctx.closePath()
    ctx.clip()
  }

  const sx = size.width / input.crop.width
  const sy = size.height / input.crop.height
  ctx.translate(size.width / 2 + input.view.panX * sx, size.height / 2 + input.view.panY * sy)
  ctx.rotate((input.view.rotation * Math.PI) / 180)
  ctx.scale((input.view.flipX ? -1 : 1) * scale * sx, (input.view.flipY ? -1 : 1) * scale * sy)
  ctx.drawImage(input.image, -input.natural.width / 2, -input.natural.height / 2)
  ctx.restore()

  const blob = await canvasToBlob(canvas, input.format, quality)
  const dataUrl = canvas.toDataURL(input.format, quality)
  return {
    blob,
    dataUrl,
    width: size.width,
    height: size.height,
    type: input.format,
    mask: input.mask,
  }
}

export function downloadCrop(result: CropResult, fileName: string) {
  const link = document.createElement("a")
  link.href = result.dataUrl
  link.download = fileName
  link.rel = "noopener"
  document.body.append(link)
  link.click()
  link.remove()
}
