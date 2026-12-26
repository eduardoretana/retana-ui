/**
 * QR matrix helpers and SVG/PNG drawing.
 *
 * The matrix comes from uqr (MIT). Copyright (c) Project Nayuki.
 * Copyright (c) 2023 Anthony Fu. https://github.com/unjs/uqr
 *
 * Module shapes, finder eyes, token colors, and export are original.
 * uqr's own SVG renderer is not used: it paints named black and white.
 */

import { encode, QrCodeDataType, type QrCodeGenerateResult } from "uqr"

export type QrErrorCorrection = "L" | "M" | "Q" | "H"
export type QrModuleStyle = "square" | "dots" | "fluid" | "diamond"
export type QrEyeStyle = "sharp" | "soft" | "round"
export type QrStatus = "ready" | "loading" | "error"
export type QrExportFormat = "svg" | "png"

export type QrMatrix = {
  size: number
  version: number
  data: boolean[][]
  types: number[][]
}

export type QrPaint = {
  foreground: string
  background: string
  eye: string
}

export type QrDrawOptions = {
  moduleStyle?: QrModuleStyle
  eyeStyle?: QrEyeStyle
  /** Quiet zone in modules. Spec minimum is 4. */
  quietZone?: number
  paint: QrPaint
  pixelSize?: number
  title?: string
}

export type QrCodeLabels = {
  image: (value: string) => string
  empty: string
  loading: string
  error: string
  retry: string
  downloadSvg: string
  downloadPng: string
  downloadFailed: string
}

export const qrCodeLabels: QrCodeLabels = {
  image: (value) => `Código QR: ${value}`,
  empty: "Sin contenido para el código",
  loading: "Generando el código QR",
  error: "No se pudo generar el código QR",
  retry: "Reintentar",
  downloadSvg: "Descargar SVG",
  downloadPng: "Descargar PNG",
  downloadFailed: "No se pudo exportar el código",
}

export const qrCodeLabelsEn: QrCodeLabels = {
  image: (value) => `QR code: ${value}`,
  empty: "Nothing to encode",
  loading: "Generating the QR code",
  error: "The QR code could not be generated",
  retry: "Retry",
  downloadSvg: "Download SVG",
  downloadPng: "Download PNG",
  downloadFailed: "The code could not be exported",
}

export function resolveQrCodeLabels(labels?: Partial<QrCodeLabels>): QrCodeLabels {
  return { ...qrCodeLabels, ...labels }
}

const FINDER = 7
const TOKEN_FOREGROUND = "var(--foreground)"
const TOKEN_BACKGROUND = "var(--background)"
const TOKEN_EYE = "var(--primary)"

export const qrTokenPaint: QrPaint = {
  foreground: TOKEN_FOREGROUND,
  background: TOKEN_BACKGROUND,
  eye: TOKEN_EYE,
}

export function encodeQrMatrix(value: string, ecc: QrErrorCorrection = "M"): QrMatrix {
  const result: QrCodeGenerateResult = encode(value, { ecc, border: 0, boostEcc: false })
  return {
    size: result.size,
    version: result.version,
    data: result.data,
    types: result.types,
  }
}

export function matrixSignature(matrix: QrMatrix): string {
  let bits = `${matrix.version}:${matrix.size}:`
  for (const row of matrix.data) {
    for (const cell of row) bits += cell ? "1" : "0"
  }
  return bits
}

function isFinderCell(types: number[][], row: number, col: number) {
  return types[row]?.[col] === QrCodeDataType.Position
}

function finderOrigins(size: number): Array<{ row: number; col: number }> {
  return [
    { row: 0, col: 0 },
    { row: 0, col: size - FINDER },
    { row: size - FINDER, col: 0 },
  ]
}

function darkAt(matrix: QrMatrix, row: number, col: number) {
  if (row < 0 || col < 0 || row >= matrix.size || col >= matrix.size) return false
  if (isFinderCell(matrix.types, row, col)) return false
  return Boolean(matrix.data[row]?.[col])
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function round(value: number) {
  return Math.round(value * 1000) / 1000
}

function moduleSquare(x: number, y: number, paint: string) {
  return `<rect class="qr-mod" x="${round(x)}" y="${round(y)}" width="1" height="1" fill="${paint}"/>`
}

function moduleDot(x: number, y: number, paint: string) {
  return `<circle class="qr-mod" cx="${round(x + 0.5)}" cy="${round(y + 0.5)}" r="0.42" fill="${paint}"/>`
}

function moduleDiamond(x: number, y: number, paint: string) {
  const cx = x + 0.5
  const cy = y + 0.5
  return `<polygon class="qr-mod" points="${round(cx)},${round(y + 0.06)} ${round(x + 0.94)},${round(cy)} ${round(cx)},${round(y + 0.94)} ${round(x + 0.06)},${round(cy)}" fill="${paint}"/>`
}

function moduleFluid(
  x: number,
  y: number,
  paint: string,
  neighbors: { n: boolean; e: boolean; s: boolean; w: boolean },
) {
  const r = 0.46
  const tl = !neighbors.n && !neighbors.w ? r : 0
  const tr = !neighbors.n && !neighbors.e ? r : 0
  const br = !neighbors.s && !neighbors.e ? r : 0
  const bl = !neighbors.s && !neighbors.w ? r : 0
  const x1 = x + 1
  const y1 = y + 1
  const d = [
    `M${round(x + tl)} ${round(y)}`,
    `H${round(x1 - tr)}`,
    tr ? `Q${round(x1)} ${round(y)} ${round(x1)} ${round(y + tr)}` : `L${round(x1)} ${round(y)}`,
    `V${round(y1 - br)}`,
    br ? `Q${round(x1)} ${round(y1)} ${round(x1 - br)} ${round(y1)}` : `L${round(x1)} ${round(y1)}`,
    `H${round(x + bl)}`,
    bl ? `Q${round(x)} ${round(y1)} ${round(x)} ${round(y1 - bl)}` : `L${round(x)} ${round(y1)}`,
    `V${round(y + tl)}`,
    tl ? `Q${round(x)} ${round(y)} ${round(x + tl)} ${round(y)}` : `L${round(x)} ${round(y)}`,
    "Z",
  ].join("")
  return `<path class="qr-mod" d="${d}" fill="${paint}"/>`
}

function eyeSharp(x: number, y: number, eye: string, background: string) {
  return [
    `<rect class="qr-eye" x="${round(x)}" y="${round(y)}" width="7" height="7" fill="${eye}"/>`,
    `<rect class="qr-plate" x="${round(x + 1)}" y="${round(y + 1)}" width="5" height="5" fill="${background}"/>`,
    `<rect class="qr-eye" x="${round(x + 2)}" y="${round(y + 2)}" width="3" height="3" fill="${eye}"/>`,
  ].join("")
}

function eyeSoft(x: number, y: number, eye: string, background: string) {
  return [
    `<rect class="qr-eye" x="${round(x)}" y="${round(y)}" width="7" height="7" rx="1.6" fill="${eye}"/>`,
    `<rect class="qr-plate" x="${round(x + 1)}" y="${round(y + 1)}" width="5" height="5" rx="1.1" fill="${background}"/>`,
    `<rect class="qr-eye" x="${round(x + 2)}" y="${round(y + 2)}" width="3" height="3" rx="0.7" fill="${eye}"/>`,
  ].join("")
}

function eyeRound(x: number, y: number, eye: string, background: string) {
  const cx = x + 3.5
  const cy = y + 3.5
  return [
    `<circle class="qr-eye" cx="${round(cx)}" cy="${round(cy)}" r="3.5" fill="${eye}"/>`,
    `<circle class="qr-plate" cx="${round(cx)}" cy="${round(cy)}" r="2.5" fill="${background}"/>`,
    `<circle class="qr-eye" cx="${round(cx)}" cy="${round(cy)}" r="1.5" fill="${eye}"/>`,
  ].join("")
}

function drawEye(style: QrEyeStyle, x: number, y: number, paint: QrPaint) {
  if (style === "soft") return eyeSoft(x, y, paint.eye, paint.background)
  if (style === "round") return eyeRound(x, y, paint.eye, paint.background)
  return eyeSharp(x, y, paint.eye, paint.background)
}

function drawModule(
  style: QrModuleStyle,
  x: number,
  y: number,
  paint: string,
  neighbors: { n: boolean; e: boolean; s: boolean; w: boolean },
) {
  if (style === "dots") return moduleDot(x, y, paint)
  if (style === "diamond") return moduleDiamond(x, y, paint)
  if (style === "fluid") return moduleFluid(x, y, paint, neighbors)
  return moduleSquare(x, y, paint)
}

export function buildQrSvg(matrix: QrMatrix, options: QrDrawOptions): string {
  const moduleStyle = options.moduleStyle ?? "square"
  const eyeStyle = options.eyeStyle ?? "sharp"
  const quiet = options.quietZone ?? 4
  const paint = options.paint
  const dim = matrix.size + quiet * 2
  const pixel = options.pixelSize ?? dim
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${pixel}" height="${pixel}" shape-rendering="geometricPrecision" role="img"${options.title ? ` aria-label="${escapeXml(options.title)}"` : ""}>`,
  ]
  if (options.title) parts.push(`<title>${escapeXml(options.title)}</title>`)
  parts.push(`<rect class="qr-plate" width="${dim}" height="${dim}" fill="${paint.background}"/>`)

  for (let row = 0; row < matrix.size; row++) {
    for (let col = 0; col < matrix.size; col++) {
      if (isFinderCell(matrix.types, row, col)) continue
      if (!matrix.data[row]?.[col]) continue
      const x = col + quiet
      const y = row + quiet
      parts.push(
        drawModule(moduleStyle, x, y, paint.foreground, {
          n: darkAt(matrix, row - 1, col),
          e: darkAt(matrix, row, col + 1),
          s: darkAt(matrix, row + 1, col),
          w: darkAt(matrix, row, col - 1),
        }),
      )
    }
  }

  for (const origin of finderOrigins(matrix.size)) {
    parts.push(drawEye(eyeStyle, origin.col + quiet, origin.row + quiet, paint))
  }

  parts.push("</svg>")
  return parts.join("")
}

function tokenOn(node: Element | null, token: string, fallback: string) {
  if (!node || typeof getComputedStyle !== "function") return fallback
  const host = node instanceof HTMLElement ? node : node.parentElement
  if (!host) return fallback
  const fromVar = getComputedStyle(host).getPropertyValue(token).trim()
  return fromVar || fallback
}

function documentIsDark() {
  if (typeof document === "undefined") return false
  return document.documentElement.classList.contains("dark")
}

/** Keep dark modules on a light plate so the code stays scannable in dark theme. */
export function readQrPaint(node: Element | null): QrPaint {
  const foreground = tokenOn(node, "--foreground", TOKEN_FOREGROUND)
  const background = tokenOn(node, "--background", TOKEN_BACKGROUND)
  const eye = tokenOn(node, "--primary", TOKEN_EYE)
  const eyeOnLight = tokenOn(node, "--primary-foreground", TOKEN_FOREGROUND)
  if (documentIsDark()) {
    return { foreground: background, background: foreground, eye: eyeOnLight }
  }
  return { foreground, background, eye }
}

function triggerDownload(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = href
  anchor.download = filename
  anchor.rel = "noopener"
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(href)
}

export function downloadQrSvg(svg: string, filename: string) {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" })
  triggerDownload(blob, filename)
  return blob
}

function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radii: { tl: number; tr: number; br: number; bl: number },
) {
  const tl = Math.min(radii.tl, w / 2, h / 2)
  const tr = Math.min(radii.tr, w / 2, h / 2)
  const br = Math.min(radii.br, w / 2, h / 2)
  const bl = Math.min(radii.bl, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + tl, y)
  ctx.lineTo(x + w - tr, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr)
  ctx.lineTo(x + w, y + h - br)
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h)
  ctx.lineTo(x + bl, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - bl)
  ctx.lineTo(x, y + tl)
  ctx.quadraticCurveTo(x, y, x + tl, y)
  ctx.closePath()
  ctx.fill()
}

export function paintQrCanvas(
  ctx: CanvasRenderingContext2D,
  matrix: QrMatrix,
  options: QrDrawOptions & { canvasSize: number },
) {
  const moduleStyle = options.moduleStyle ?? "square"
  const eyeStyle = options.eyeStyle ?? "sharp"
  const quiet = options.quietZone ?? 4
  const paint = options.paint
  const dim = matrix.size + quiet * 2
  const scale = options.canvasSize / dim

  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.fillStyle = paint.background
  ctx.fillRect(0, 0, dim, dim)
  ctx.fillStyle = paint.foreground

  for (let row = 0; row < matrix.size; row++) {
    for (let col = 0; col < matrix.size; col++) {
      if (isFinderCell(matrix.types, row, col)) continue
      if (!matrix.data[row]?.[col]) continue
      const x = col + quiet
      const y = row + quiet
      if (moduleStyle === "dots") {
        ctx.beginPath()
        ctx.arc(x + 0.5, y + 0.5, 0.42, 0, Math.PI * 2)
        ctx.fill()
      } else if (moduleStyle === "diamond") {
        ctx.beginPath()
        ctx.moveTo(x + 0.5, y + 0.06)
        ctx.lineTo(x + 0.94, y + 0.5)
        ctx.lineTo(x + 0.5, y + 0.94)
        ctx.lineTo(x + 0.06, y + 0.5)
        ctx.closePath()
        ctx.fill()
      } else if (moduleStyle === "fluid") {
        const n = darkAt(matrix, row - 1, col)
        const e = darkAt(matrix, row, col + 1)
        const s = darkAt(matrix, row + 1, col)
        const w = darkAt(matrix, row, col - 1)
        const r = 0.46
        fillRoundRect(ctx, x, y, 1, 1, {
          tl: !n && !w ? r : 0,
          tr: !n && !e ? r : 0,
          br: !s && !e ? r : 0,
          bl: !s && !w ? r : 0,
        })
      } else {
        ctx.fillRect(x, y, 1, 1)
      }
    }
  }

  for (const origin of finderOrigins(matrix.size)) {
    const x = origin.col + quiet
    const y = origin.row + quiet
    if (eyeStyle === "round") {
      ctx.fillStyle = paint.eye
      ctx.beginPath()
      ctx.arc(x + 3.5, y + 3.5, 3.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = paint.background
      ctx.beginPath()
      ctx.arc(x + 3.5, y + 3.5, 2.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = paint.eye
      ctx.beginPath()
      ctx.arc(x + 3.5, y + 3.5, 1.5, 0, Math.PI * 2)
      ctx.fill()
    } else {
      const outer = eyeStyle === "soft" ? 1.6 : 0
      const mid = eyeStyle === "soft" ? 1.1 : 0
      const inner = eyeStyle === "soft" ? 0.7 : 0
      ctx.fillStyle = paint.eye
      fillRoundRect(ctx, x, y, 7, 7, { tl: outer, tr: outer, br: outer, bl: outer })
      ctx.fillStyle = paint.background
      fillRoundRect(ctx, x + 1, y + 1, 5, 5, { tl: mid, tr: mid, br: mid, bl: mid })
      ctx.fillStyle = paint.eye
      fillRoundRect(ctx, x + 2, y + 2, 3, 3, { tl: inner, tr: inner, br: inner, bl: inner })
    }
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0)
}

export async function renderQrPngBlob(
  matrix: QrMatrix,
  options: QrDrawOptions & { canvasSize?: number },
): Promise<Blob> {
  const canvasSize = options.canvasSize ?? 512
  const canvas = document.createElement("canvas")
  canvas.width = canvasSize
  canvas.height = canvasSize
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("canvas")
  paintQrCanvas(ctx, matrix, { ...options, canvasSize })
  const blob = await new Promise<Blob | null>((resolve) => {
    if (typeof canvas.toBlob === "function") {
      canvas.toBlob((next) => resolve(next), "image/png")
      return
    }
    resolve(null)
  })
  if (!blob) throw new Error("png")
  return blob
}

export async function downloadQrPng(
  matrix: QrMatrix,
  options: QrDrawOptions & { canvasSize?: number; filename: string },
) {
  const blob = await renderQrPngBlob(matrix, options)
  triggerDownload(blob, options.filename)
  return blob
}

export function slugQrFilename(value: string, format: QrExportFormat) {
  const base = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
  return `${base || "qr-code"}.${format}`
}
