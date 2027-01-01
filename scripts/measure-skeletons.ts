/**
 * Compara el alto del skeleton con el del contenido que lo reemplaza, pieza por pieza, contra un build de producción.
 *
 *   pnpm build && pnpm start -p 3000 &
 *   pnpm skeletons -- --base http://127.0.0.1:3000 --check
 *
 * Opciones: --base <url> · --config <ui-tests/skeleton-parity.json> · --pieces a,b · --widths 390,1440
 *           --workers 4 · --shard i/n · --out <archivo.json> · --check (sale con 1 si alguna pieza queda fuera de la tolerancia)
 * Mide el marco de la escena ([data-slot="scene-frame"]) en ?scene=loading al primer pintado (L0), tres segundos después (L1)
 * y en ?scene=filled (F). Tolerancia en ui-tests/skeleton-parity.json (±2 px).
 */
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

import { judgeParity, shard, type ParityConfig, type ParityRow } from "./skeleton-lib.ts"

const args: Record<string, string | boolean> = {}
const argv = process.argv.slice(2).filter((a) => a !== "--")
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]
  if (!a.startsWith("--")) continue
  const next = argv[i + 1]
  if (next === undefined || next.startsWith("--")) args[a.slice(2)] = true
  else {
    args[a.slice(2)] = next
    i++
  }
}
const str = (key: string, fallback: string) => (typeof args[key] === "string" ? (args[key] as string) : fallback)

const base = str("base", "http://127.0.0.1:3000").replace(/\/$/, "")
const config = JSON.parse(fs.readFileSync(str("config", "ui-tests/skeleton-parity.json"), "utf8")) as ParityConfig
const widths = typeof args.widths === "string" ? (args.widths as string).split(",").map(Number) : config.widths
const workers = Number(str("workers", "4"))
const listed = typeof args.pieces === "string" ? (args.pieces as string).split(",") : config.pieces.map((piece) => piece.id)
const pieces = shard(listed, typeof args.shard === "string" ? (args.shard as string) : undefined)

function loadPlaywright() {
  const roots = [process.env.CLS_PLAYWRIGHT, process.cwd()].filter(Boolean) as string[]
  for (const root of roots) {
    for (const name of ["playwright", "playwright-core"]) {
      try {
        return createRequire(path.join(path.resolve(root), "package.json"))(name)
      } catch {
        /* siguiente */
      }
    }
  }
  throw new Error("No encuentro Playwright. Instala las devDependencies o define CLS_PLAYWRIGHT.")
}

const frameHeight = () => {
  const frame = document.querySelector('[data-slot="scene-frame"]')
  return frame ? Math.round(frame.getBoundingClientRect().height * 10) / 10 : null
}

const { chromium } = loadPlaywright()
const browser = await chromium.launch({ headless: true })

async function measure(piece: string, width: number): Promise<ParityRow> {
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" })
  const page = await context.newPage()
  const row: ParityRow = { piece, width }
  try {
    await page.goto(`${base}/examples/${piece}?scene=loading`, { waitUntil: "load", timeout: 60_000 })
    await page.waitForSelector('[data-slot="scene-frame"]', { timeout: 30_000 })
    row.L0 = (await page.evaluate(frameHeight)) ?? undefined
    await page.waitForTimeout(3000)
    row.L1 = (await page.evaluate(frameHeight)) ?? undefined
    await page.goto(`${base}/examples/${piece}?scene=filled`, { waitUntil: "networkidle", timeout: 60_000 })
    await page.waitForTimeout(1200)
    row.F = (await page.evaluate(frameHeight)) ?? undefined
  } catch (error) {
    row.error = String(error).slice(0, 200)
  }
  await context.close()
  return row
}

const jobs = pieces.flatMap((piece) => widths.map((width) => [piece, width] as const))
const rows: ParityRow[] = []
let next = 0
await Promise.all(
  Array.from({ length: Math.max(1, workers) }, async () => {
    while (next < jobs.length) {
      const [piece, width] = jobs[next++]
      rows.push(await measure(piece, width))
    }
  }),
)
await browser.close()

const declared = new Map(config.pieces.map((piece) => [piece.id, piece.resolves]))
const results = rows.map((row) => judgeParity(row, config.tolerance, declared.get(row.piece))).sort((a, b) => a.piece.localeCompare(b.piece) || a.width - b.width)
if (typeof args.out === "string") fs.writeFileSync(args.out as string, `${JSON.stringify(results, null, 1)}\n`)
for (const r of results) {
  const tail = r.error ? ` ERROR ${r.error}` : ` L0=${r.L0} L1=${r.L1} F=${r.F} Δ=${r.delta}${r.resolves ? " (se resuelve)" : ""}`
  console.log(`${r.ok ? "ok  " : "FAIL"} ${String(r.width).padStart(4)} ${r.piece.padEnd(22)}${tail}`)
}
const failed = results.filter((r) => !r.ok)
console.log(`skeletons: ${results.length} medidas · ${failed.length} fuera de ±${config.tolerance} px`)
if (args.check && failed.length > 0) process.exit(1)
