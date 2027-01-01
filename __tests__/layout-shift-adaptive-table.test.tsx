import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import * as Adaptive from "@/registry/ui/adaptive-table"
import { AdaptiveTable, resolveAdaptiveLayout, type AdaptiveColumn } from "@/registry/ui/adaptive-table"

type Row = { id: string; name: string; amount: number }

const columns: AdaptiveColumn<Row>[] = [
  { id: "name", priority: 10, minWidth: 220, header: { icon: <span>N</span>, label: "Name" }, render: (row) => row.name, textValue: (row) => row.name },
  {
    id: "amount",
    priority: 4,
    minWidth: 110,
    mergeInto: "name",
    align: "end",
    header: { icon: <span>A</span>, label: "Amount" },
    render: (row) => `$${row.amount}`,
    compactRender: (row) => `$${row.amount / 1000}K`,
  },
  { id: "note", priority: 1, minWidth: 130, header: { icon: <span>P</span>, label: "Participants" }, render: () => "people" },
]
const groups = [
  { id: "intro", label: "Intro", rows: [{ id: "pebble", name: "Pebble Co", amount: 1800 }] },
  { id: "scope", label: "Scope", rows: [{ id: "otter", name: "Otter Lane", amount: 3300 }] },
]

type Layouts = (columns: readonly AdaptiveColumn<Row>[]) => { below: number | null; visibility: Adaptive.AdaptiveVisibility[] }[]

describe("LS-CQ adaptive-table: el primer pintado lo deciden container queries", () => {
  it("adaptiveLayouts da los mismos cortes que resolveAdaptiveLayout en cualquier ancho", () => {
    const layouts = (Adaptive as unknown as { adaptiveLayouts?: Layouts }).adaptiveLayouts
    expect(typeof layouts).toBe("function")
    const list = layouts!(columns)
    for (let width = 0; width <= 900; width += 0.5) {
      // la última entrada cuyo corte supera el ancho gana, como en CSS
      let pick = list[0]
      for (const entry of list) if (entry.below !== null && width < entry.below) pick = entry
      expect(pick.visibility, `ancho ${width}`).toEqual(resolveAdaptiveLayout(columns, width))
    }
  })

  it("el HTML del servidor trae el contenedor, las reglas por ancho y todas las columnas", () => {
    const html = renderToString(<AdaptiveTable title="Pipeline" columns={columns} groups={groups} getRowId={(row) => row.id} />)
    expect(html).toMatch(/container-type:\s*inline-size/)
    expect(html).toMatch(/@container [\w-]+ \(width < 460px\)/)
    expect(html).toMatch(/@container [\w-]+ \(width < 330px\)/)
    expect(html).toContain("Participants")
    expect(html).toContain("$1.8K")
  })
})
