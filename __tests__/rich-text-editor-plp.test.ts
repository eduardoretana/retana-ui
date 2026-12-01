import { existsSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

type Item = { name: string; registryDependencies?: string[]; docs?: string; meta: { usage?: string; scenes?: { id: string; label: string; labelEn: string }[]; api?: { name: string; type: string }[] } }
const registry = JSON.parse(readFileSync("registry.json", "utf8")) as { items: Item[] }
const item = registry.items.find(entry => entry.name === "rich-text-editor")!

describe("rich-text-editor PLP", () => {
  it("RTE-PLP-SCENES: meta.scenes names every scene in es-MX and English, with the files in place", () => {
    const ids = (item.meta.scenes ?? []).map(scene => scene.id)
    expect(ids).toEqual(expect.arrayContaining(["filled", "empty", "tasks", "code", "count", "compact", "readonly"]))
    item.meta.scenes!.forEach(scene => { expect(scene.label).toBeTruthy(); expect(scene.labelEn).toBeTruthy(); })
    for (const file of ["fixtures.ts", "scenes.tsx", "preview.tsx", "demo.tsx"]) expect(existsSync(`app/examples/rich-text-editor/${file}`)).toBe(true)
    expect(readFileSync("app/examples/rich-text-editor/preview.tsx", "utf8")).toContain("ScenePreview")
    expect(readFileSync("app/examples/rich-text-editor/demo.tsx", "utf8")).toContain("SceneDeck")
  })

  it("RTE-PLP-META: usage names the editor with aria-label and the API types are whole", () => {
    expect(item.meta.usage).toContain("aria-label=")
    expect(item.meta.usage).not.toContain(' label="')
    const history = item.meta.api?.find(entry => entry.name === "onHistoryChange")
    expect(history?.type).toBe("(state: { canUndo: boolean; canRedo: boolean }) => void")
    for (const name of ["features", "variant", "labels", "onSubmit"]) expect(item.meta.api?.some(entry => entry.name === name)).toBe(true)
    expect(item.registryDependencies).toContain("@retana/char-limit")
  })

  it("RTE-PLP-CREDIT: Arc UI stays credited and shadcn/studio is recorded as a clean-room reference", () => {
    expect(item.docs).toContain("Arc UI (MIT)")
    expect(readFileSync("registry/ui/rich-text-editor.tsx", "utf8")).toContain("Adapted from Arc UI (MIT)")
    const notice = readFileSync("NOTICE", "utf8")
    expect(notice).toMatch(/shadcn\/studio[\s\S]*rich-text-editor/)
  })
})
