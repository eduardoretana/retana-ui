import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  buildQrSvg,
  encodeQrMatrix,
  matrixSignature,
  qrCodeLabels,
  qrCodeLabelsEn,
  qrTokenPaint,
  readQrPaint,
} from "@/registry/lib/qr-code"
import { QrCode } from "@/registry/ui/qr-code"

const downloads: { href: string; download: string }[] = []

beforeEach(() => {
  downloads.length = 0
  vi.stubGlobal("URL", {
    ...URL,
    createObjectURL: vi.fn(() => "blob:qr-code"),
    revokeObjectURL: vi.fn(),
  })
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
    downloads.push({ href: this.href, download: this.download })
  })
  HTMLCanvasElement.prototype.getContext = vi.fn(() => {
    const ctx = {
      setTransform: vi.fn(),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      closePath: vi.fn(),
      fillStyle: "",
    }
    return ctx as unknown as CanvasRenderingContext2D
  }) as unknown as typeof HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.toBlob = function (callback: BlobCallback) {
    callback(new Blob(["png"], { type: "image/png" }))
  }
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("qr-code matrix", () => {
  it("changes the drawing when value changes", () => {
    const first = encodeQrMatrix("https://taller-ladrillo.example/a", "M")
    const second = encodeQrMatrix("https://taller-ladrillo.example/b", "M")
    expect(matrixSignature(first)).not.toBe(matrixSignature(second))
  })

  it("swaps plate and modules in dark theme so the code stays dark-on-light", () => {
    const node = document.createElement("div")
    document.body.append(node)
    document.documentElement.classList.add("dark")
    node.style.setProperty("--foreground", "token-foreground")
    node.style.setProperty("--background", "token-background")
    node.style.setProperty("--primary", "token-primary")
    node.style.setProperty("--primary-foreground", "token-primary-foreground")
    expect(readQrPaint(node)).toEqual({
      foreground: "token-background",
      background: "token-foreground",
      eye: "token-primary-foreground",
    })
    document.documentElement.classList.remove("dark")
    node.remove()
  })

  it("encodes L, M, Q and H as distinct matrices for the same payload", () => {
    const payload = "https://taller-ladrillo.example/visita/horno-3?lote=barro-negro"
    const signatures = (["L", "M", "Q", "H"] as const).map((ecc) => matrixSignature(encodeQrMatrix(payload, ecc)))
    expect(new Set(signatures).size).toBe(4)
  })
})

describe("QrCode", () => {
  it("redraws the SVG when value changes", () => {
    const { rerender } = render(<QrCode value="https://taller-ladrillo.example/a" />)
    const first = document.querySelector("[data-slot='qr-code']")?.getAttribute("data-value")
    const firstMarkup = document.querySelector("[data-slot='qr-code'] svg")?.innerHTML
    rerender(<QrCode value="https://taller-ladrillo.example/b" />)
    expect(document.querySelector("[data-slot='qr-code']")?.getAttribute("data-value")).not.toBe(first)
    expect(document.querySelector("[data-slot='qr-code'] svg")?.innerHTML).not.toBe(firstMarkup)
  })

  it.each(["L", "M", "Q", "H"] as const)("renders error correction %s", (ecc) => {
    render(<QrCode value="https://taller-ladrillo.example/visita" errorCorrection={ecc} />)
    expect(document.querySelector("[data-slot='qr-code']")).toHaveAttribute("data-ecc", ecc)
    expect(screen.getByRole("img", { name: /Código QR:/ })).toBeInTheDocument()
  })

  it.each(["square", "dots", "fluid", "diamond"] as const)("draws module style %s", (moduleStyle) => {
    const matrix = encodeQrMatrix("HELLO", "M")
    const svg = buildQrSvg(matrix, { moduleStyle, eyeStyle: "sharp", paint: qrTokenPaint })
    if (moduleStyle === "dots") expect(svg).toContain("<circle")
    else if (moduleStyle === "diamond") expect(svg).toContain("<polygon")
    else if (moduleStyle === "fluid") expect(svg).toContain("<path")
    else expect(svg).toContain("<rect")
    render(<QrCode value="HELLO" moduleStyle={moduleStyle} />)
    expect(document.querySelector("[data-slot='qr-code']")).toHaveAttribute("data-module-style", moduleStyle)
  })

  it.each(["sharp", "soft", "round"] as const)("draws eye style %s", (eyeStyle) => {
    const matrix = encodeQrMatrix("HELLO", "M")
    const svg = buildQrSvg(matrix, { moduleStyle: "square", eyeStyle, paint: qrTokenPaint })
    if (eyeStyle === "round") expect(svg).toContain("<circle")
    if (eyeStyle === "soft") expect(svg).toContain('rx="1.6"')
    render(<QrCode value="HELLO" eyeStyle={eyeStyle} />)
    expect(document.querySelector("[data-slot='qr-code']")).toHaveAttribute("data-eye-style", eyeStyle)
  })

  it("covers empty, loading, error and filled", async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender } = render(<QrCode value="" />)
    expect(screen.getByText(qrCodeLabels.empty)).toBeInTheDocument()
    expect(screen.queryByRole("img")).not.toBeInTheDocument()

    rerender(<QrCode value="HELLO" status="loading" />)
    expect(screen.getByRole("status")).toHaveTextContent(qrCodeLabels.loading)

    rerender(<QrCode value="HELLO" status="error" onRetry={onRetry} />)
    expect(screen.getByRole("alert")).toHaveTextContent(qrCodeLabels.error)
    await user.click(screen.getByRole("button", { name: qrCodeLabels.retry }))
    expect(onRetry).toHaveBeenCalledTimes(1)

    rerender(<QrCode value="HELLO" />)
    expect(screen.getByRole("img", { name: qrCodeLabels.image("HELLO") })).toBeInTheDocument()
  })

  it("exposes a descriptive aria-label", () => {
    render(<QrCode value="https://taller-ladrillo.example/visita/horno-3" />)
    expect(
      screen.getByRole("img", { name: "Código QR: https://taller-ladrillo.example/visita/horno-3" }),
    ).toBeInTheDocument()
  })

  it("uses English labels when asked", () => {
    render(<QrCode value="HELLO" labels={qrCodeLabelsEn} />)
    expect(screen.getByRole("img", { name: "QR code: HELLO" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: qrCodeLabelsEn.downloadSvg })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: qrCodeLabelsEn.downloadPng })).toBeInTheDocument()
  })

  it("downloads SVG and PNG and notifies the host", async () => {
    const user = userEvent.setup()
    const onExport = vi.fn()
    render(<QrCode value="HELLO" onExport={onExport} />)

    await user.click(screen.getByRole("button", { name: qrCodeLabels.downloadSvg }))
    await waitFor(() => expect(onExport).toHaveBeenCalled())
    expect(onExport.mock.calls[0]?.[0]).toMatchObject({ format: "svg" })
    expect(downloads[0]?.download).toMatch(/\.svg$/)
    expect(onExport.mock.calls[0]?.[0].svg).toContain("<svg")
    expect(onExport.mock.calls[0]?.[0].svg).not.toMatch(/fill="black"|fill="white"|#/)

    await user.click(screen.getByRole("button", { name: qrCodeLabels.downloadPng }))
    await waitFor(() => expect(onExport).toHaveBeenCalledTimes(2))
    expect(onExport.mock.calls[1]?.[0]).toMatchObject({ format: "png" })
    expect(downloads[1]?.download).toMatch(/\.png$/)
  })
})
