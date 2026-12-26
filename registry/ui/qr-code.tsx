"use client"

/**
 * QR code. Clean-room implementation of a styled, exportable code.
 *
 * Functional idea only (payload, error correction, module and eye shapes,
 * SVG and PNG export). No shadcn/studio source, sample data, icons, or
 * assets were copied. shadcn/studio is MIT + Commons Clause.
 *
 * Matrix: uqr (MIT). Copyright (c) Project Nayuki. Copyright (c) 2023 Anthony Fu.
 * https://github.com/unjs/uqr
 *
 * Colors come from host tokens: --foreground, --background, --primary.
 * two-factor-card is unchanged; this piece does not plug into it.
 */

import * as React from "react"
import { Download } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import {
  buildQrSvg,
  downloadQrPng,
  downloadQrSvg,
  encodeQrMatrix,
  qrTokenPaint,
  readQrPaint,
  resolveQrCodeLabels,
  slugQrFilename,
  type QrCodeLabels,
  type QrErrorCorrection,
  type QrEyeStyle,
  type QrExportFormat,
  type QrMatrix,
  type QrModuleStyle,
  type QrStatus,
} from "@/registry/retana/lib/qr-code"

export type {
  QrCodeLabels,
  QrErrorCorrection,
  QrEyeStyle,
  QrExportFormat,
  QrModuleStyle,
  QrStatus,
}
export { qrCodeLabels, qrCodeLabelsEn } from "@/registry/retana/lib/qr-code"

export type QrCodeClassNames = {
  root?: string
  frame?: string
  svg?: string
  status?: string
  actions?: string
  caption?: string
}

export type QrCodeExportDetail = {
  format: QrExportFormat
  blob: Blob
  filename: string
  svg: string
}

export type QrCodeProps = {
  value?: string
  errorCorrection?: QrErrorCorrection
  moduleStyle?: QrModuleStyle
  eyeStyle?: QrEyeStyle
  size?: number
  status?: QrStatus
  showDownload?: boolean
  filename?: string
  caption?: string
  labels?: Partial<QrCodeLabels>
  onRetry?: () => void
  onExport?: (detail: QrCodeExportDetail) => void
  className?: string
  classNames?: QrCodeClassNames
}

export function QrCode({
  value = "",
  errorCorrection = "M",
  moduleStyle = "square",
  eyeStyle = "sharp",
  size = 192,
  status = "ready",
  showDownload = true,
  filename,
  caption,
  labels,
  onRetry,
  onExport,
  className,
  classNames,
}: QrCodeProps) {
  const copy = resolveQrCodeLabels(labels)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [exportError, setExportError] = React.useState<string | null>(null)
  const trimmed = value.trim()

  const encoded = React.useMemo(() => {
    if (!trimmed || status !== "ready") return { matrix: null as QrMatrix | null, failed: false }
    try {
      return { matrix: encodeQrMatrix(trimmed, errorCorrection), failed: false }
    } catch {
      return { matrix: null as QrMatrix | null, failed: true }
    }
  }, [trimmed, errorCorrection, status])

  const view =
    status === "loading" ? "loading" : status === "error" || encoded.failed ? "error" : !trimmed ? "empty" : "filled"

  const title = trimmed ? copy.image(trimmed) : copy.empty
  const svg = encoded.matrix
    ? buildQrSvg(encoded.matrix, {
        moduleStyle,
        eyeStyle,
        paint: qrTokenPaint,
        pixelSize: size,
        title,
      })
    : ""

  async function exportAs(format: QrExportFormat) {
    if (!encoded.matrix || !svg) return
    setExportError(null)
    const paint = readQrPaint(rootRef.current)
    const exportSvg = buildQrSvg(encoded.matrix, {
      moduleStyle,
      eyeStyle,
      paint,
      pixelSize: Math.max(size, 256),
      title,
    })
    const name = filename ?? slugQrFilename(trimmed, format)
    try {
      const blob =
        format === "svg"
          ? downloadQrSvg(exportSvg, name.endsWith(".svg") ? name : `${name}.svg`)
          : await downloadQrPng(encoded.matrix, {
              moduleStyle,
              eyeStyle,
              paint,
              canvasSize: 512,
              filename: name.endsWith(".png") ? name : `${name}.png`,
            })
      onExport?.({
        format,
        blob,
        filename: format === "svg" ? (name.endsWith(".svg") ? name : `${name}.svg`) : name.endsWith(".png") ? name : `${name}.png`,
        svg: exportSvg,
      })
    } catch {
      setExportError(copy.downloadFailed)
    }
  }

  return (
    <div
      ref={rootRef}
      data-slot="qr-code"
      data-state={view}
      data-ecc={errorCorrection}
      data-module-style={moduleStyle}
      data-eye-style={eyeStyle}
      data-value={trimmed}
      className={cn("flex w-full max-w-full min-w-0 flex-col items-stretch gap-3 text-foreground", className, classNames?.root)}
    >
      <style>{`
        [data-slot="qr-code"] .qr-mod { fill: var(--foreground); }
        [data-slot="qr-code"] .qr-plate { fill: var(--background); }
        [data-slot="qr-code"] .qr-eye { fill: var(--primary); }
        .dark [data-slot="qr-code"] .qr-mod { fill: var(--background); }
        .dark [data-slot="qr-code"] .qr-plate { fill: var(--foreground); }
        .dark [data-slot="qr-code"] .qr-eye { fill: var(--primary-foreground); }
      `}</style>
      <div
        className={cn(
          "relative mx-auto flex aspect-square w-full max-w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-background dark:bg-foreground",
          classNames?.frame,
        )}
        style={{ width: size, maxWidth: "100%" }}
      >
        {view === "loading" ? (
          <div className={cn("flex size-full flex-col items-center justify-center gap-2 p-4", classNames?.status)} role="status">
            <Skeleton className="size-3/4 rounded-md motion-reduce:animate-none" />
            <span className="sr-only">{copy.loading}</span>
          </div>
        ) : null}

        {view === "empty" ? (
          <p className={cn("px-4 text-center text-sm text-muted-foreground", classNames?.status)}>{copy.empty}</p>
        ) : null}

        {view === "error" ? (
          <div className={cn("flex flex-col items-center gap-2 px-4 text-center", classNames?.status)} role="alert">
            <p className="text-sm text-destructive">{copy.error}</p>
            {onRetry ? (
              <Button type="button" size="sm" variant="outline" onClick={onRetry}>
                {copy.retry}
              </Button>
            ) : null}
          </div>
        ) : null}

        {view === "filled" && svg ? (
          <div
            className={cn("size-full [&>svg]:size-full", classNames?.svg)}
            // SVG is built from the encoded matrix and token paints; values are escaped.
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : null}
      </div>

      {caption ? <p className={cn("text-center text-sm text-muted-foreground", classNames?.caption)}>{caption}</p> : null}

      {showDownload && view === "filled" ? (
        <div className={cn("flex flex-wrap items-center justify-center gap-2", classNames?.actions)}>
          <Button type="button" size="sm" variant="outline" onClick={() => void exportAs("svg")}>
            <Download data-icon="inline-start" />
            {copy.downloadSvg}
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => void exportAs("png")}>
            <Download data-icon="inline-start" />
            {copy.downloadPng}
          </Button>
        </div>
      ) : null}

      {exportError ? (
        <p className="text-center text-sm text-destructive" role="alert">
          {exportError}
        </p>
      ) : null}
    </div>
  )
}
