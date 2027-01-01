// @vitest-environment jsdom
import { render } from "@testing-library/react"
import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

import { SceneModeProvider } from "@/app/catalog/scene-mode"
import type { Scene } from "@/app/catalog/scene-types"

type ParityConfig = { tolerance: number; widths: number[]; pieces: { id: string; veil: boolean }[] }

const config = JSON.parse(
  readFileSync(path.join(process.cwd(), "ui-tests/skeleton-parity.json"), "utf8"),
) as ParityConfig

/**
 * Layout signature of a rendered scene: tags, classes and text, in order.
 * Attributes that do not move boxes (disabled, aria-*, ids) are ignored.
 * The loading veil is unwrapped and its skeleton overlay and status label dropped,
 * so a veiled scene matches the filled one only when it renders the same content underneath.
 */
function signature(root: Element) {
  const copy = root.cloneNode(true) as Element
  copy.querySelectorAll('[data-slot="loading-veil-skeleton"], [data-slot="loading-veil-status"]').forEach((node) => node.remove())
  copy.querySelectorAll('[data-slot="loading-veil"]').forEach((veil) => veil.replaceWith(...Array.from(veil.childNodes)))
  const out: string[] = []
  const walk = (node: Node) => {
    if (node.nodeType === 3) {
      const text = node.textContent?.trim()
      if (text) out.push(`"${text}"`)
      return
    }
    if (node.nodeType !== 1) return
    const element = node as Element
    const cls = (element.getAttribute("class") ?? "").split(/\s+/).filter(Boolean).sort().join(".")
    out.push(`<${element.tagName.toLowerCase()}${cls ? `.${cls}` : ""}>`)
    element.childNodes.forEach(walk)
    out.push(`</${element.tagName.toLowerCase()}>`)
  }
  walk(copy)
  return out
}

async function renderScene(piece: string, id: string) {
  const mod = (await import(`@/app/examples/${piece}/scenes.tsx`)) as { scenes: Scene[] }
  const scene = mod.scenes.find((item) => item.id === id)
  if (!scene) throw new Error(`${piece}: no scene ${id}`)
  const Render = scene.render
  const view = render(
    <SceneModeProvider interactive={false}>
      <Render locale="es" log={() => {}} />
    </SceneModeProvider>,
  )
  const root = view.container.firstElementChild as Element
  const sig = signature(root)
  view.unmount()
  return sig
}

describe("skeleton parity config", () => {
  it("lists the 35 pieces whose loading scene had a different height from its content", () => {
    expect(config.tolerance).toBe(2)
    expect(config.widths).toEqual([390, 1440])
    expect(config.pieces).toHaveLength(35)
  })
})

describe("skeleton parity: the loading scene keeps the content's layout", () => {
  for (const piece of config.pieces.filter((item) => item.veil)) {
    it(`${piece.id}: loading renders the filled content under a veil`, async () => {
      const loading = await renderScene(piece.id, "loading")
      const filled = await renderScene(piece.id, "filled")
      expect(loading.join("\n")).toBe(filled.join("\n"))
    })
  }
})
