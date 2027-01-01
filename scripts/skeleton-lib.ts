/** Reglas puras de la paridad skeleton/contenido. Las usa scripts/measure-skeletons.ts y las prueba __tests__/skeleton-lib.test.ts. */

export type ParityConfig = {
  tolerance: number
  widths: number[]
  pieces: { id: string; veil: boolean; resolves?: boolean }[]
}

/** Alto del marco de escena: L0 al primer pintado de ?scene=loading, L1 tres segundos después, F en ?scene=filled. */
export type ParityRow = { piece: string; width: number; L0?: number; L1?: number; F?: number; error?: string }

export type ParityResult = ParityRow & { resolves: boolean; content: number | null; delta: number | null; ok: boolean }

/**
 * Si la escena de carga se resuelve sola, el contenido que la reemplaza es L1; si no, es la escena llena.
 * `resolves` lo declara la configuración; sin declararlo se infiere de que L0 y L1 difieran.
 */
export function judgeParity(row: ParityRow, tolerance: number, declared?: boolean): ParityResult {
  if (row.error || row.L0 == null || row.L1 == null || row.F == null) {
    return { ...row, resolves: false, content: null, delta: null, ok: false }
  }
  const resolves = declared ?? Math.abs(row.L0 - row.L1) > 0.5
  const content = resolves ? row.L1 : row.F
  const delta = Math.round((row.L0 - content) * 10) / 10
  return { ...row, resolves, content, delta, ok: Math.abs(delta) <= tolerance }
}

/** Reparte una lista en n partes estables: la parte i (1..n) toma los elementos i-1, i-1+n, … */
export function shard<T>(items: readonly T[], spec: string | undefined): T[] {
  if (!spec) return [...items]
  const match = /^(\d+)\/(\d+)$/.exec(spec)
  if (!match) throw new Error(`--shard espera i/n, recibí ${spec}`)
  const index = Number(match[1])
  const total = Number(match[2])
  if (total < 1 || index < 1 || index > total) throw new Error(`--shard fuera de rango: ${spec}`)
  return items.filter((_, position) => position % total === index - 1)
}
