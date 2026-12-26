export type QrCopy = { es: string; en: string }

export type QrFixture = {
  value: string
  caption: QrCopy
  errorCorrection: "L" | "M" | "Q" | "H"
  moduleStyle: "square" | "dots" | "fluid" | "diamond"
  eyeStyle: "sharp" | "soft" | "round"
}

/** Check-in link for a fictional clay workshop in Guanajuato. */
export const filled: QrFixture = {
  value: "https://taller-ladrillo.example/visita/horno-3",
  caption: { es: "Check-in · Horno 3, Taller Ladrillo", en: "Check-in · Kiln 3, Taller Ladrillo" },
  errorCorrection: "M",
  moduleStyle: "square",
  eyeStyle: "sharp",
}

/** The host has not chosen a payload yet. */
export const empty: QrFixture = {
  ...filled,
  value: "",
  caption: { es: "Todavía no hay enlace", en: "No link yet" },
}

/** The visit URL is still being issued. */
export const loading: QrFixture = {
  ...filled,
  caption: { es: "Pidiendo el enlace de visita…", en: "Issuing the visit link…" },
}

/** Encoding failed after a bad payload from the host. */
export const error: QrFixture = {
  ...filled,
  caption: { es: "El enlace de visita no llegó", en: "The visit link did not arrive" },
}

/** Long payload: more modules, still a quiet zone. */
export const dense: QrFixture = {
  value:
    "https://taller-ladrillo.example/visita/horno-3?lote=barro-negro-2026-12&guia=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  caption: { es: "URL larga del lote", en: "Long batch URL" },
  errorCorrection: "M",
  moduleStyle: "dots",
  eyeStyle: "soft",
}

/** Highest correction, useful if the print might scuff. */
export const high: QrFixture = {
  ...filled,
  errorCorrection: "H",
  moduleStyle: "fluid",
  eyeStyle: "round",
  caption: { es: "Corrección H · impresión del taller", en: "Correction H · workshop print" },
}

export const nextVisit = "https://taller-ladrillo.example/visita/horno-4"
