import fs from "node:fs"
import path from "node:path"
import zlib from "node:zlib"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const previewMapPath = path.join(root, "lib", "generated", "preview-map.tsx")
const statsPath = path.join(root, ".next", "diagnostics", "route-bundle-stats.json")

const RAW_BUDGET = 1_300_000
const GZIP_BUDGET = 450_000

describe("catalog bundle budget", () => {
  it("loads catalog previews through static import() loaders", () => {
    const source = fs.readFileSync(previewMapPath, "utf8")
    expect(source).not.toMatch(/^import Preview\d+ from /m)
    expect(source).toMatch(/previewLoaders/)
    const loaders = [...source.matchAll(/"([^"]+)": \(\) => import\("@\/app\/examples\/[^"]+"\)/g)]
    expect(loaders.length).toBeGreaterThanOrEqual(423)
  })

  it("keeps First Load JS of / within 1300 kB raw and 450 kB gzip when a production build exists", () => {
    if (!fs.existsSync(statsPath)) return

    const stats = JSON.parse(fs.readFileSync(statsPath, "utf8")) as {
      route: string
      firstLoadUncompressedJsBytes: number
      firstLoadChunkPaths: string[]
    }[]
    const home = stats.find((entry) => entry.route === "/")
    expect(home).toBeTruthy()
    expect(home!.firstLoadUncompressedJsBytes).toBeLessThanOrEqual(RAW_BUDGET)

    let gzip = 0
    for (const relative of home!.firstLoadChunkPaths) {
      const file = path.join(root, relative)
      gzip += zlib.gzipSync(fs.readFileSync(file), { level: 9 }).length
    }
    expect(gzip).toBeLessThanOrEqual(GZIP_BUDGET)
  })
})
