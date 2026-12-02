/**
 * Layout shift: cuentas y presupuesto. Sin navegador ni dependencias; lo usa scripts/measure-cls.ts.
 * Fuente de la idea: la skill fix-layout-shift de Emil Kowalski (MIT, emilkowalski/skills@cbf2854).
 * Aquí solo hay código propio.
 */

export type ClsWidth = "mobile" | "desktop"

/** Una entrada de la Layout Instability API. `input` es hadRecentInput. */
export type ClsEntry = { t: number; v: number; input?: boolean }

export type ClsRecord = {
  route: string
  width: ClsWidth
  status: number | null
  cls?: number
  error?: string
}

export type ClsBudget = {
  /** Tope para toda ruta que no esté en `known`. */
  default: number
  /** Margen sobre el valor conocido para no fallar por ruido de medición. */
  tolerance?: number
  /** Rutas con un shift ya medido: su tope es lo medido más la tolerancia, así que no pueden empeorar. */
  known?: Record<string, { mobile?: number; desktop?: number; cause?: string; status?: string }>
}

export type ClsFailure = {
  route: string
  width: ClsWidth
  measured: number | null
  limit: number | null
  reason: "over-budget" | "http-status" | "load-error"
}

export type ClsImproved = { route: string; width: ClsWidth; known: number; measured: number }

const round = (value: number) => Math.round(value * 1e4) / 1e4

/** CLS total: todo shift sin entrada reciente del usuario. */
export function totalCls(entries: readonly ClsEntry[]) {
  return round(entries.filter((entry) => !entry.input).reduce((sum, entry) => sum + entry.v, 0))
}

/** CLS de web.dev: la mayor ventana de sesión (huecos de menos de 1 s, ventana de 5 s como máximo). */
export function sessionCls(entries: readonly ClsEntry[]) {
  let best = 0
  let current = 0
  let first = 0
  let last = 0
  for (const entry of entries) {
    if (entry.input) continue
    if (current > 0 && entry.t - last < 1000 && entry.t - first < 5000) {
      current += entry.v
      last = entry.t
    } else {
      current = entry.v
      first = last = entry.t
    }
    best = Math.max(best, current)
  }
  return round(best)
}

export function evaluateBudget(records: readonly ClsRecord[], budget: ClsBudget) {
  const tolerance = budget.tolerance ?? 0.005
  const failures: ClsFailure[] = []
  const improved: ClsImproved[] = []
  for (const record of records) {
    const base = { route: record.route, width: record.width }
    if (record.error) {
      failures.push({ ...base, measured: null, limit: null, reason: "load-error" })
      continue
    }
    if (record.status !== 200) {
      failures.push({ ...base, measured: null, limit: null, reason: "http-status" })
      continue
    }
    const measured = record.cls ?? 0
    const known = budget.known?.[record.route]?.[record.width]
    const limit = known === undefined ? budget.default : round(known + tolerance)
    if (measured > limit) failures.push({ ...base, measured, limit, reason: "over-budget" })
    else if (known !== undefined && measured < known - 0.05) improved.push({ ...base, known, measured })
  }
  return { failures, improved }
}
