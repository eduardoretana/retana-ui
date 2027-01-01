import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const root = path.resolve(__dirname, "..")
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8")
const exists = (file: string) => fs.existsSync(path.join(root, file))

describe("CLS-CI: la compuerta de layout shift corre en CI", () => {
  it("Playwright es devDependency y está en el lockfile", () => {
    const pkg = JSON.parse(read("package.json")) as { devDependencies?: Record<string, string> }
    expect(pkg.devDependencies?.playwright).toMatch(/^\^?1\.\d+\.\d+$/)
    expect(read("pnpm-lock.yaml")).toMatch(/\n {6}playwright:\n {8}specifier: /)
  })

  it("el workflow construye una vez y mide en shards con el presupuesto", () => {
    expect(exists(".github/workflows/cls.yml")).toBe(true)
    const workflow = read(".github/workflows/cls.yml")
    expect(workflow).toMatch(/pull_request/)
    expect(workflow).toMatch(/shard: \[1, 2, 3, 4\]/)
    expect(workflow).toMatch(/pnpm cls -- [^\n]*--check[^\n]*--shard \$\{\{ matrix\.shard \}\}\/4/)
    expect(workflow).toMatch(/pnpm skeletons -- [^\n]*--check/)
    expect(workflow).toMatch(/timeout-minutes: (?:[1-9]|1\d|20)\n/)
    expect(workflow).toMatch(/permissions:\n {2}contents: read/)
  })

  it("el workflow no usa secretos", () => {
    const workflow = read(".github/workflows/cls.yml")
    expect(workflow).not.toMatch(/secrets\./)
    expect(workflow).not.toMatch(/\btoken\b/i)
  })

  it("pnpm cls acepta --shard y reparte las rutas", () => {
    const source = read("scripts/measure-cls.ts")
    expect(source).toMatch(/--shard i\/n/)
    expect(source).toMatch(/shard\(/)
  })
})
