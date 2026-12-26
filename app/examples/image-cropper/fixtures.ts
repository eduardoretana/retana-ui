export type CropFixture = {
  src: string | null
  alt: { es: string; en: string }
  status?: "ready" | "loading" | "error" | "empty"
  aspect?: "free" | "square" | "portrait" | "wide"
  mask?: "rect" | "circle"
  portraitRatio?: "4:5" | "3:4"
}

function svgPhoto(width: number, height: number, title: string, stops: [string, string, string]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${stops[0]}"/>
        <stop offset="0.55" stop-color="${stops[1]}"/>
        <stop offset="1" stop-color="${stops[2]}"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#g)"/>
    <circle cx="${width * 0.72}" cy="${height * 0.28}" r="${Math.min(width, height) * 0.12}" fill="${stops[2]}" opacity="0.55"/>
    <rect x="${width * 0.08}" y="${height * 0.62}" width="${width * 0.5}" height="${height * 0.22}" rx="12" fill="${stops[0]}" opacity="0.35"/>
    <text x="24" y="${height - 24}" fill="${stops[0]}" font-size="28" font-family="sans-serif">${title}</text>
  </svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export const patio = svgPhoto(960, 720, "Patio Ladrillo", ["#f4efe6", "#c4b49a", "#6f5b45"])
export const retrato = svgPhoto(720, 900, "Taller Norte", ["#efe7dc", "#b08968", "#3f342c"])
export const panorama = svgPhoto(1800, 420, "Nave larga", ["#e7eef2", "#7d93a1", "#2f414c"])

export const filled: CropFixture = {
  src: patio,
  alt: { es: "Patio del taller Ladrillo", en: "Patio of Taller Ladrillo" },
  aspect: "free",
  mask: "rect",
}

export const empty: CropFixture = {
  src: null,
  alt: { es: "Sin foto", en: "No photo" },
  status: "empty",
}

export const loading: CropFixture = {
  src: patio,
  alt: { es: "Patio del taller Ladrillo", en: "Patio of Taller Ladrillo" },
  status: "loading",
}

export const error: CropFixture = {
  src: patio,
  alt: { es: "Patio del taller Ladrillo", en: "Patio of Taller Ladrillo" },
  status: "error",
}

export const avatar: CropFixture = {
  src: retrato,
  alt: { es: "Retrato para avatar circular", en: "Portrait for a circular avatar" },
  aspect: "square",
  mask: "circle",
}

export const panoramaExtrema: CropFixture = {
  src: panorama,
  alt: { es: "Nave panorámica del taller", en: "Panoramic workshop hall" },
  aspect: "wide",
  mask: "rect",
}
