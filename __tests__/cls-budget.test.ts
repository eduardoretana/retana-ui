import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

import type { ClsBudget } from "../scripts/cls-lib.ts"

const root = path.resolve(__dirname, "..")
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8")

function loadBudget(): ClsBudget {
  return JSON.parse(read("ui-tests/cls-budget.json")) as ClsBudget
}

describe("CLS-BUDGET: el presupuesto de layout shift es coherente", () => {
  it("el tope por defecto es el umbral bueno de web.dev y la tolerancia es chica", () => {
    const budget = loadBudget()
    expect(budget.default).toBe(0.1)
    expect(budget.tolerance).toBeGreaterThan(0)
    expect(budget.tolerance).toBeLessThanOrEqual(0.01)
  })

  it("cada ruta conocida existe, trae causa y solo guarda valores que superan el tope por defecto", () => {
    const budget = loadBudget()
    const known = Object.entries(budget.known ?? {})
    for (const [route, entry] of known) {
      const slug = route.replace(/^\/examples\//, "")
      expect(route.startsWith("/examples/"), route).toBe(true)
      expect(fs.existsSync(path.join(root, "app", "examples", slug, "page.tsx")), `${route} no existe`).toBe(true)
      expect(entry.cause?.length ?? 0, `${route} sin causa`).toBeGreaterThan(20)
      const values = [entry.mobile, entry.desktop].filter((value): value is number => value !== undefined)
      expect(values.length, `${route} sin valor medido`).toBeGreaterThan(0)
      for (const value of values) expect(value, `${route} no supera el tope`).toBeGreaterThan(budget.default)
    }
  })

  it("las cuatro rutas arregladas ya no son excepción: todas caen bajo el tope por defecto", () => {
    const budget = loadBudget()
    for (const route of ["/examples/slope-chart", "/examples/pinned-steps", "/examples/adaptive-table", "/examples/command-palette"]) {
      expect(budget.known?.[route], `${route} sigue en known`).toBeUndefined()
    }
    expect(Object.keys(budget.known ?? {})).toEqual([])
  })

  it("el comando y el documento existen", () => {
    const pkg = JSON.parse(read("package.json")) as { scripts: Record<string, string> }
    expect(pkg.scripts.cls).toContain("scripts/measure-cls.ts")
    expect(fs.existsSync(path.join(root, "scripts/measure-cls.ts"))).toBe(true)
    expect(read("docs/layout-shift.md")).toContain("ui-tests/cls-budget.json")
  })
})
