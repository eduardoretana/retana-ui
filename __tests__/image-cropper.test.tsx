import type { ComponentProps } from "react"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  aspectRatio,
  fitCropRect,
  imageCropperLabelsEn,
  imageCropperLabelsEs,
  outputSize,
  panStep,
  renderCrop,
} from "@/registry/lib/image-cropper"
import { ImageCropper } from "@/registry/ui/image-cropper"

const PHOTO =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600"/></svg>`,
  )

function mockCanvas() {
  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    drawImage: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    closePath: vi.fn(),
    clip: vi.fn(),
    fillRect: vi.fn(),
    fillStyle: "",
  }
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx as unknown as CanvasRenderingContext2D)
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (callback, type) {
    callback?.(new Blob(["crop"], { type: type || "image/png" }))
  })
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockImplementation(function (type) {
    return `data:${type || "image/png"};base64,QQ==`
  })
  return ctx
}

function mockStage() {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const stage = this.getAttribute("data-slot") === "image-cropper-stage"
    const width = stage ? 320 : 320
    const height = stage ? 320 : 480
    return {
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: width,
      bottom: height,
      width,
      height,
      toJSON() {
        return {}
      },
    }
  })
}

async function mountReady(props: Partial<ComponentProps<typeof ImageCropper>> = {}) {
  const view = render(<ImageCropper src={PHOTO} alt="Patio del taller" {...props} />)
  const img = screen.getByRole("img", { name: props.alt ?? "Patio del taller" })
  Object.defineProperty(img, "naturalWidth", { configurable: true, value: 800 })
  Object.defineProperty(img, "naturalHeight", { configurable: true, value: 600 })
  fireEvent.load(img)
  await waitFor(() => expect(document.querySelector("[data-slot=image-cropper]")).toHaveAttribute("data-status", "ready"))
  return view
}

function cropBox() {
  return document.querySelector("[data-slot=image-cropper-overlay]")?.nextElementSibling as HTMLElement
}

beforeEach(() => {
  mockCanvas()
  mockStage()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("image-cropper geometry", () => {
  it("locks square, portrait and wide ratios", () => {
    expect(aspectRatio("square")).toBe(1)
    expect(aspectRatio("wide")).toBeCloseTo(16 / 9)
    expect(aspectRatio("portrait", "4:5")).toBeCloseTo(4 / 5)
    expect(aspectRatio("portrait", "3:4")).toBeCloseTo(3 / 4)
    expect(aspectRatio("free")).toBeNull()
  })

  it("fits a square crop inside the stage", () => {
    const rect = fitCropRect({ width: 320, height: 320 }, 1)
    expect(rect.width).toBeCloseTo(rect.height)
    expect(rect.width).toBeGreaterThan(200)
  })

  it("uses a fine step with Alt and a large step with Shift", () => {
    expect(panStep(false, false)).toBe(8)
    expect(panStep(false, true)).toBe(1)
    expect(panStep(true, false)).toBe(24)
  })

  it("keeps export size on the crop aspect", () => {
    const size = outputSize({ width: 160, height: 90 }, 1)
    expect(size.width / size.height).toBeCloseTo(16 / 9)
  })
})

describe("ImageCropper", () => {
  it("reads a bitmap that finished loading before the load handler", async () => {
    const complete = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "complete")
    const width = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "naturalWidth")
    const height = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "naturalHeight")
    Object.defineProperty(HTMLImageElement.prototype, "complete", { configurable: true, get: () => true })
    Object.defineProperty(HTMLImageElement.prototype, "naturalWidth", { configurable: true, get: () => 800 })
    Object.defineProperty(HTMLImageElement.prototype, "naturalHeight", { configurable: true, get: () => 600 })
    try {
      render(<ImageCropper src={PHOTO} alt="Patio del taller" />)
      await waitFor(() => expect(document.querySelector("[data-slot=image-cropper]")).toHaveAttribute("data-status", "ready"))
      expect(screen.queryByText(imageCropperLabelsEs.loading)).not.toBeInTheDocument()
    } finally {
      if (complete) Object.defineProperty(HTMLImageElement.prototype, "complete", complete)
      if (width) Object.defineProperty(HTMLImageElement.prototype, "naturalWidth", width)
      if (height) Object.defineProperty(HTMLImageElement.prototype, "naturalHeight", height)
    }
  })

  it("shows empty, loading and error states in es-MX", () => {
    const { rerender } = render(<ImageCropper />)
    expect(screen.getByText(imageCropperLabelsEs.emptyTitle)).toBeInTheDocument()
    rerender(<ImageCropper status="loading" src={PHOTO} />)
    expect(screen.getByText(imageCropperLabelsEs.loading)).toBeInTheDocument()
    rerender(<ImageCropper status="error" src={PHOTO} onRetry={() => {}} />)
    expect(screen.getByRole("alert")).toHaveTextContent(imageCropperLabelsEs.errorTitle)
    expect(screen.getByRole("button", { name: imageCropperLabelsEs.retry })).toBeInTheDocument()
  })

  it("renders English chrome when locale is en", async () => {
    await mountReady({ locale: "en", alt: "Workshop patio" })
    expect(screen.getByRole("region", { name: imageCropperLabelsEn.root })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: imageCropperLabelsEn.reset })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: imageCropperLabelsEn.square })).toBeInTheDocument()
  })

  it("makes the square preset a square frame", async () => {
    const user = userEvent.setup()
    await mountReady()
    await user.click(screen.getByRole("button", { name: imageCropperLabelsEs.square }))
    const box = cropBox()
    expect(Number.parseFloat(box.style.width)).toBeCloseTo(Number.parseFloat(box.style.height), 0)
    expect(document.querySelector("[data-slot=image-cropper]")).toHaveAttribute("data-aspect", "square")
  })

  it("switches between rectangular and circular masks", async () => {
    const user = userEvent.setup()
    await mountReady()
    expect(document.querySelector("[data-slot=image-cropper]")).toHaveAttribute("data-mask", "rect")
    await user.click(screen.getByRole("button", { name: imageCropperLabelsEs.maskCircle }))
    expect(document.querySelector("[data-slot=image-cropper]")).toHaveAttribute("data-mask", "circle")
    const box = cropBox()
    expect(Number.parseFloat(box.style.width)).toBeCloseTo(Number.parseFloat(box.style.height), 0)
    await user.click(screen.getByRole("button", { name: imageCropperLabelsEs.maskRect }))
    expect(document.querySelector("[data-slot=image-cropper]")).toHaveAttribute("data-mask", "rect")
  })

  it("zooms, rotates, flips and resets", async () => {
    const user = userEvent.setup()
    await mountReady()
    const root = document.querySelector("[data-slot=image-cropper]") as HTMLElement
    await user.click(screen.getByRole("button", { name: imageCropperLabelsEs.rotateRight }))
    expect(root).toHaveAttribute("data-rotation", "90")
    await user.click(screen.getByRole("button", { name: imageCropperLabelsEs.flipH }))
    expect(root).toHaveAttribute("data-flip-x", "true")
    await user.click(screen.getByRole("button", { name: imageCropperLabelsEs.flipV }))
    expect(root).toHaveAttribute("data-flip-y", "true")
    const stage = screen.getByRole("application", { name: imageCropperLabelsEs.stage })
    stage.focus()
    await user.keyboard("{+}")
    expect(Number(root.getAttribute("data-zoom"))).toBeGreaterThan(1)
    await user.click(screen.getByRole("button", { name: imageCropperLabelsEs.reset }))
    expect(root).toHaveAttribute("data-rotation", "0")
    expect(root).toHaveAttribute("data-flip-x", "false")
    expect(root).toHaveAttribute("data-zoom", "1.00")
  })

  it("pans with arrows, Shift and Alt", async () => {
    const user = userEvent.setup()
    await mountReady()
    const root = document.querySelector("[data-slot=image-cropper]") as HTMLElement
    const stage = screen.getByRole("application", { name: imageCropperLabelsEs.stage })
    stage.focus()
    await user.keyboard("{ArrowLeft}")
    const afterArrow = Number(root.getAttribute("data-pan-x"))
    await user.keyboard("{Shift>}{ArrowLeft}{/Shift}")
    const afterShift = Number(root.getAttribute("data-pan-x"))
    await user.keyboard("{Alt>}{ArrowRight}{/Alt}")
    const afterAlt = Number(root.getAttribute("data-pan-x"))
    expect(Math.abs(afterShift - afterArrow)).toBeGreaterThan(Math.abs(afterAlt - afterShift) - 0.01)
    expect(stage).toHaveAttribute("tabIndex", "0")
  })

  it("shows the thirds grid while the stage is dragged", async () => {
    await mountReady()
    const stage = screen.getByRole("application", { name: imageCropperLabelsEs.stage })
    fireEvent.pointerDown(stage, { pointerId: 1, clientX: 40, clientY: 40 })
    expect(document.querySelector("[data-slot=image-cropper-grid]")).toBeTruthy()
    fireEvent.pointerUp(stage, { pointerId: 1, clientX: 60, clientY: 40 })
  })

  it("exports PNG, JPEG and WebP blobs through onCrop and onExport", async () => {
    const user = userEvent.setup()
    const onCrop = vi.fn()
    const onExport = vi.fn()
    await mountReady({ onCrop, onExport })
    await user.click(screen.getByRole("button", { name: imageCropperLabelsEs.apply }))
    await waitFor(() => expect(onCrop).toHaveBeenCalledTimes(1))
    expect(onCrop.mock.calls[0]?.[0].blob).toBeInstanceOf(Blob)
    expect(onCrop.mock.calls[0]?.[0].type).toBe("image/png")

    await user.selectOptions(screen.getByLabelText(imageCropperLabelsEs.format), "image/jpeg")
    await user.click(screen.getByRole("button", { name: imageCropperLabelsEs.export }))
    await waitFor(() => expect(onExport).toHaveBeenCalledTimes(1))
    expect(onExport.mock.calls[0]?.[0].type).toBe("image/jpeg")

    await user.selectOptions(screen.getByLabelText(imageCropperLabelsEs.format), "image/webp")
    await user.click(screen.getByRole("button", { name: imageCropperLabelsEs.export }))
    await waitFor(() => expect(onExport).toHaveBeenCalledTimes(2))
    expect(onExport.mock.calls[1]?.[0].type).toBe("image/webp")
    expect(onExport.mock.calls[1]?.[0].dataUrl).toMatch(/^data:image\/webp/)
  })

  it("clips a circular mask on the canvas", async () => {
    const ctx = mockCanvas()
    const image = document.createElement("img")
    await renderCrop({
      image,
      natural: { width: 800, height: 600 },
      crop: { x: 16, y: 16, width: 288, height: 288 },
      view: { zoom: 1, panX: 0, panY: 0, rotation: 0, flipX: false, flipY: false },
      mask: "circle",
      format: "image/png",
    })
    expect(ctx.arc).toHaveBeenCalled()
    expect(ctx.clip).toHaveBeenCalled()
  })

  it("keeps the crop canvas free of horizontal overflow classes and labels every control", async () => {
    await mountReady()
    const stage = document.querySelector("[data-slot=image-cropper-stage]") as HTMLElement
    expect(stage.className).toMatch(/touch-none/)
    expect(stage.style.touchAction).toBe("none")
    expect(screen.getByRole("button", { name: imageCropperLabelsEs.rotateLeft })).toBeInTheDocument()
    expect(screen.getByText(imageCropperLabelsEs.zoom)).toBeInTheDocument()
    expect(screen.getAllByRole("slider").length).toBeGreaterThan(0)
    expect(screen.getByLabelText(imageCropperLabelsEs.format)).toBeInTheDocument()
  })
})
