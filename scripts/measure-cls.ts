/**
 * Mide el layout shift (CLS) de las rutas de ejemplo contra un build de producción y lo compara con ui-tests/cls-budget.json.
 *
 *   pnpm build && pnpm start -p 3000 &
 *   CLS_PLAYWRIGHT=/ruta/con/playwright pnpm cls -- --base http://127.0.0.1:3000 --check
 *
 * Opciones: --base <url> · --routes <a,b,c> (por defecto "/" y app/examples/*) · --widths mobile,desktop · --workers 4 · --shard i/n
 *           --out <archivo.jsonl> · --budget <archivo.json> · --check (sale con 1 si algo supera el presupuesto)
 * Playwright es devDependency: se resuelve desde node_modules, o desde CLS_PLAYWRIGHT (carpeta con playwright instalado) si se define.
 * --shard i/n mide solo la parte i de n de las rutas (reparto estable); la usa .github/workflows/cls.yml para medir en paralelo.
 *
 * Receta: Layout Instability API con red Slow 4G, caché apagada y CPU ×4 en móvil (390 px) y 1440 px de escritorio.
 * Idea tomada de la skill fix-layout-shift de Emil Kowalski (MIT, emilkowalski/skills@cbf2854); el código es propio.
 */
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

import { evaluateBudget, sessionCls, type ClsBudget, type ClsRecord, type ClsWidth } from "./cls-lib.ts"
import { shard } from "./skeleton-lib.ts"

type Args = Record<string, string | boolean>
const args: Args = {}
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
const widths = str("widths", "mobile,desktop").split(",") as ClsWidth[]
const workers = Number(str("workers", "4"))
const settle = Number(str("settle", "2500"))
const budgetFile = str("budget", "ui-tests/cls-budget.json")
const outFile = str("out", "")

const VIEWPORT = {
  mobile: { w: 390, h: 844, cpu: 4, mobile: true },
  desktop: { w: 1440, h: 900, cpu: 1, mobile: false },
} as const
const SLOW_4G = { offline: false, latency: 562.5, downloadThroughput: (1.6 * 1024 * 1024 * 0.9) / 8, uploadThroughput: (750 * 1024 * 0.9) / 8 }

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
  throw new Error("No encuentro Playwright. Define CLS_PLAYWRIGHT con la carpeta donde está instalado.")
}

function discoverRoutes() {
  if (typeof args.routes === "string") return (args.routes as string).split(",")
  const dir = path.join(process.cwd(), "app", "examples")
  const found = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(dir, d.name, "page.tsx")))
    .map((d) => `/examples/${d.name}`)
    .sort()
  return ["/", ...found]
}

/** Corre dentro de la página. Registra cada layout-shift con los nodos que se movieron. */
function observer() {
  const w = window as unknown as { __cls: unknown[] }
  w.__cls = []
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as unknown as Array<{ value: number; startTime: number; hadRecentInput: boolean }>) {
        w.__cls.push({ v: e.value, t: Math.round(e.startTime), input: e.hadRecentInput })
      }
    }).observe({ type: "layout-shift", buffered: true })
  } catch {
    /* navegador sin Layout Instability API */
  }
}

async function measure(browser: any, route: string, key: ClsWidth): Promise<ClsRecord & { n?: number; clsSession?: number }> {
  const v = VIEWPORT[key]
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, isMobile: v.mobile, hasTouch: v.mobile })
  const page = await ctx.newPage()
  await page.addInitScript(observer)
  const cdp = await ctx.newCDPSession(page)
  await cdp.send("Network.enable")
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true })
  await cdp.send("Network.emulateNetworkConditions", SLOW_4G)
  if (v.cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: v.cpu })
  const record: ClsRecord & { n?: number; clsSession?: number } = { route, width: key, status: null }
  try {
    const res = await page.goto(base + route, { waitUntil: "load", timeout: 120000 })
    record.status = res ? res.status() : null
    await page.waitForTimeout(settle)
    const total: number = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = v.h; y < Math.min(total, v.h * 8); y += v.h) {
      await page.evaluate((yy: number) => window.scrollTo(0, yy), y)
      await page.waitForTimeout(350)
    }
    await page.waitForTimeout(900)
    const entries: Array<{ v: number; t: number; input: boolean }> = await page.evaluate(() => (window as any).__cls)
    const real = entries.filter((e) => !e.input)
    record.cls = Math.round(real.reduce((a, e) => a + e.v, 0) * 1e4) / 1e4
    record.clsSession = sessionCls(real.map((e) => ({ t: e.t, v: e.v })))
    record.n = real.length
  } catch (error) {
    record.error = String(error).slice(0, 200)
  }
  await ctx.close()
  return record
}

async function main() {
  const { chromium } = loadPlaywright()
  const routes = shard(discoverRoutes(), typeof args.shard === "string" ? (args.shard as string) : undefined)
  const jobs = routes.flatMap((route) => widths.map((width) => [route, width] as const))
  const browser = await chromium.launch({ headless: true })
  const records: ClsRecord[] = []
  let next = 0
  await Promise.all(
    Array.from({ length: workers }, async () => {
      while (next < jobs.length) {
        const [route, width] = jobs[next++]
        records.push(await measure(browser, route, width))
      }
    }),
  )
  await browser.close()
  records.sort((a, b) => a.route.localeCompare(b.route) || a.width.localeCompare(b.width))
  if (outFile) fs.writeFileSync(outFile, records.map((r) => JSON.stringify(r)).join("\n") + "\n")

  const budget = JSON.parse(fs.readFileSync(budgetFile, "utf8")) as ClsBudget
  const { failures, improved } = evaluateBudget(records, budget)
  const worst = [...records].sort((a, b) => (b.cls ?? 0) - (a.cls ?? 0)).slice(0, 10)
  console.log(`rutas ${routes.length} · mediciones ${records.length} · presupuesto ${budget.default} (+${budget.tolerance ?? 0.005} sobre lo conocido)`)
  for (const r of worst) console.log(`  ${String(r.cls ?? "-").padStart(7)}  ${r.width.padEnd(7)} ${r.route}`)
  for (const f of failures) console.log(`FALLA ${f.reason} ${f.route} ${f.width} medido=${f.measured} tope=${f.limit}`)
  for (const i of improved) console.log(`MEJORÓ ${i.route} ${i.width}: conocido ${i.known} → ${i.measured}; baja el valor en ${budgetFile}`)
  if (args.check && failures.length) process.exit(1)
}

main().catch((error) => {
  console.error(error)
  process.exit(2)
})
