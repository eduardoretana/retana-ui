import type { SceneLocale } from "@/app/catalog/scene-types"

/** Invented workshop notes. No reference copy, data, or assets. */
export type EditorFixture = Record<SceneLocale, string>

export const filled: EditorFixture = {
  es: [
    "# Bitácora del horno",
    "",
    "Quema de **gres** a cono 6 el jueves. Revisa `esmalte-celadon` antes de cargar.",
    "",
    "- [x] Bizcocho de las tazas",
    "- [ ] Esmaltar platos hondos",
    "  - [ ] Probar el borde en tres piezas",
    "- [ ] Avisar a Mariana del horario",
    "",
    "```ts",
    "const curva = { rampa: 150, meseta: 1222, enfriado: \"lento\" }",
    "```",
  ].join("\n"),
  en: [
    "# Kiln log",
    "",
    "**Stoneware** firing to cone 6 on Thursday. Check `celadon-glaze` before loading.",
    "",
    "- [x] Bisque the mugs",
    "- [ ] Glaze the deep plates",
    "  - [ ] Test the rim on three pieces",
    "- [ ] Tell Mariana the schedule",
    "",
    "```ts",
    "const curve = { ramp: 150, hold: 1222, cooling: \"slow\" }",
    "```",
  ].join("\n"),
}

/** The host is still fetching the note: the editor waits read only and empty. */
export const empty: EditorFixture = { es: "", en: "" }

export const loading = {
  status: { es: "Cargando la nota…", en: "Loading the note…" },
} satisfies Record<string, EditorFixture>

/** Saving failed on the host. The text stays in the editor so nothing is lost. */
export const error = {
  status: { es: "No se pudo guardar la nota. Tus cambios siguen aquí.", en: "The note could not be saved. Your changes are still here." },
  body: {
    es: "Pedido de Cerámica del Bajío:\n\n- [x] 24 tazas azules\n- [ ] 12 platos hondos",
    en: "Cerámica del Bajío order:\n\n- [x] 24 blue mugs\n- [ ] 12 deep plates",
  },
} satisfies Record<string, EditorFixture>

export const tasks: EditorFixture = {
  es: [
    "## Antes de abrir el taller",
    "",
    "- [x] Barrer la zona de tornos",
    "- [x] Revisar el nivel de agua",
    "- [ ] Preparar arcilla para la clase",
    "  - [x] Amasar 6 kg",
    "  - [ ] Envolver en plástico",
    "- [ ] Encender el extractor",
  ].join("\n"),
  en: [
    "## Before opening the studio",
    "",
    "- [x] Sweep the wheel area",
    "- [x] Check the water level",
    "- [ ] Prep clay for the class",
    "  - [x] Wedge 6 kg",
    "  - [ ] Wrap it in plastic",
    "- [ ] Turn on the extractor",
  ].join("\n"),
}

export const code: EditorFixture = {
  es: [
    "La curva de quema vive en el controlador:",
    "",
    "```ts",
    "export const quema = [",
    "  { hasta: 600, grados_hora: 80 },",
    "  { hasta: 1222, grados_hora: 150 },",
    "]",
    "```",
    "",
    "Y la etiqueta de cada repisa:",
    "",
    "```css",
    ".repisa { inline-size: 100%; }",
    "```",
  ].join("\n"),
  en: [
    "The firing curve lives in the controller:",
    "",
    "```ts",
    "export const firing = [",
    "  { until: 600, degreesPerHour: 80 },",
    "  { until: 1222, degreesPerHour: 150 },",
    "]",
    "```",
    "",
    "And the label for each shelf:",
    "",
    "```css",
    ".shelf { inline-size: 100%; }",
    "```",
  ].join("\n"),
}

export const counted: EditorFixture = {
  es: "Las tazas salieron con un azul más profundo de lo esperado. Guardamos dos para la feria y el resto va a la tienda el sábado por la mañana.",
  en: "The mugs came out a deeper blue than expected. We kept two for the fair and the rest go to the shop on Saturday morning.",
}

export const over: EditorFixture = {
  es: "Nota para el pedido de Cerámica del Bajío: confirmar colores, tamaños y fecha de entrega antes del viernes, porque el horno grande está apartado.",
  en: "Note for the Cerámica del Bajío order: confirm colors, sizes, and the delivery date before Friday, because the big kiln is booked.",
}

export const reply: EditorFixture = {
  es: "Listo, cargo el horno a las **9:00**. ¿Me pasas la lista de piezas?",
  en: "Done, I load the kiln at **9:00**. Can you send me the list of pieces?",
}

export const readonly: EditorFixture = {
  es: "## Receta de esmalte\n\n- [x] Feldespato 40%\n- [x] Sílice 30%\n- [ ] Caolín 20%\n- [ ] Óxido de cobalto 1%",
  en: "## Glaze recipe\n\n- [x] Feldspar 40%\n- [x] Silica 30%\n- [ ] Kaolin 20%\n- [ ] Cobalt oxide 1%",
}

export const copy = {
  placeholder: { es: "Escribe una nota", en: "Write a note" },
  blockHint: { es: "Escribe / para bloques", en: "Type / for blocks" },
  replyPlaceholder: { es: "Responde al hilo", en: "Reply to the thread" },
  submitHint: { es: "⌘↵ para enviar", en: "⌘↵ to send" },
  editor: { es: "Nota del taller", en: "Studio note" },
  reply: { es: "Respuesta", en: "Reply" },
} satisfies Record<string, EditorFixture>

export const OVER_MAX = 120
export const COUNT_MAX = 160
