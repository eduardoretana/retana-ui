import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Demo } from "@/app/examples/adaptive-table/demo"

// Hallazgo con JS apagado en 390 px: la pieza ya pliega por CSS, pero el demo arranca la tabla en 720 px fijos
// y su ResizeObserver la achica al ancho real después de hidratar (las filas pasan de 41 a 37 px y la tabla de 5 a 2 columnas).
describe("LS-DEMO adaptive-table: el marco redimensionable arranca al ancho disponible", () => {
  it("el HTML del servidor no fija 720 px; usa el 100 % hasta que el usuario arrastra", () => {
    const html = renderToString(<Demo />)
    // las muestras fijas de 320/480/720/1100 px van aparte; aquí solo cuenta el marco que se arrastra
    expect(html).not.toContain('class="relative" style="width:720px"')
    expect(html).toContain('class="relative" style="width:100%"')
  })
})
