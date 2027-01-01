import { describe, expect, it } from "vitest"

import { evaluateBudget, sessionCls, totalCls, type ClsRecord } from "../scripts/cls-lib.ts"

const shift = (t: number, v: number, input = false) => ({ t, v, input })

describe("totalCls", () => {
  it("suma los shifts sin entrada reciente del usuario", () => {
    expect(totalCls([shift(100, 0.1), shift(200, 0.05, true), shift(300, 0.02)])).toBeCloseTo(0.12, 6)
  })
})

describe("sessionCls", () => {
  it("toma la ventana de sesión más grande: huecos de menos de 1 s y máximo 5 s", () => {
    const entries = [shift(1000, 0.1), shift(1500, 0.1), shift(5000, 0.3)]
    expect(sessionCls(entries)).toBeCloseTo(0.3, 6)
    expect(sessionCls([shift(1000, 0.1), shift(1900, 0.1), shift(2700, 0.1)])).toBeCloseTo(0.3, 6)
  })

  it("corta la ventana a los 5 s aunque no haya hueco", () => {
    const entries = Array.from({ length: 8 }, (_, index) => shift(index * 800, 0.05))
    expect(sessionCls(entries)).toBeLessThan(0.4)
  })

  it("ignora lo que pasó justo después de una entrada del usuario", () => {
    expect(sessionCls([shift(100, 0.5, true)])).toBe(0)
  })
})

const record = (route: string, width: "mobile" | "desktop", cls: number, extra: Partial<ClsRecord> = {}): ClsRecord => ({
  route,
  width,
  status: 200,
  cls,
  ...extra,
})

describe("evaluateBudget", () => {
  const budget = {
    default: 0.1,
    tolerance: 0.005,
    known: { "/examples/viejo": { mobile: 0.3, cause: "layout decidido tras montar" } },
  }

  it("pasa lo que queda bajo el tope por defecto", () => {
    const result = evaluateBudget([record("/examples/a", "mobile", 0.099)], budget)
    expect(result.failures).toEqual([])
  })

  it("falla lo que supera el tope y no está en la lista conocida", () => {
    const result = evaluateBudget([record("/examples/a", "mobile", 0.12)], budget)
    expect(result.failures).toHaveLength(1)
    expect(result.failures[0]).toMatchObject({ route: "/examples/a", width: "mobile", limit: 0.1 })
  })

  it("una ruta conocida no puede empeorar: su tope es lo medido más la tolerancia", () => {
    expect(evaluateBudget([record("/examples/viejo", "mobile", 0.304)], budget).failures).toEqual([])
    expect(evaluateBudget([record("/examples/viejo", "mobile", 0.32)], budget).failures).toHaveLength(1)
  })

  it("avisa cuando una ruta conocida mejoró para que se baje el tope", () => {
    const result = evaluateBudget([record("/examples/viejo", "mobile", 0.01)], budget)
    expect(result.failures).toEqual([])
    expect(result.improved).toEqual([{ route: "/examples/viejo", width: "mobile", known: 0.3, measured: 0.01 }])
  })

  it("el ancho que la lista no menciona usa el tope por defecto", () => {
    const result = evaluateBudget([record("/examples/viejo", "desktop", 0.2)], budget)
    expect(result.failures).toHaveLength(1)
  })

  it("una respuesta que no es 200 o un error de carga falla", () => {
    expect(evaluateBudget([record("/examples/a", "mobile", 0, { status: 500 })], budget).failures).toHaveLength(1)
    expect(evaluateBudget([record("/examples/a", "mobile", 0, { error: "timeout" })], budget).failures).toHaveLength(1)
  })
})
