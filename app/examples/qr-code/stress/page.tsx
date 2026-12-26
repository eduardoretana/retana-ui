"use client"

import { StressCase } from "@/app/examples/stress-case"
import { QrCode, qrCodeLabelsEn } from "@/registry/ui/qr-code"

const token = "G".repeat(60)
const dense = `https://taller-ladrillo.example/${"visita-".repeat(12)}horno`

export default function StressPage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8">
      <h1 className="text-2xl font-semibold">Estrés · Código QR</h1>
      <StressCase label="320px" width={320}>
        <QrCode value={token} />
      </StressCase>
      <StressCase label="390px" width={390}>
        <QrCode value="https://taller-ladrillo.example/visita/horno-3" />
      </StressCase>
      <StressCase label="Ancho">
        <div className="w-[960px] max-w-none">
          <QrCode value="https://taller-ladrillo.example/visita/horno-3" size={280} />
        </div>
      </StressCase>
      <StressCase label="Apretado por un hermano">
        <div className="flex min-w-0 gap-2">
          <div className="min-w-0 flex-1">
            <QrCode value="https://taller-ladrillo.example/pago/lote-12" />
          </div>
          <div className="w-40 shrink-0 rounded-lg border border-border p-2 text-sm">Hermano</div>
        </div>
      </StressCase>
      <StressCase label="RTL" width={320}>
        <div dir="rtl">
          <QrCode value="https://taller-ladrillo.example/زيارة" labels={qrCodeLabelsEn} />
        </div>
      </StressCase>
      <StressCase label="Vacío, una palabra y 60 caracteres">
        <QrCode value="" />
        <QrCode value="Horno" />
        <QrCode value={token} />
      </StressCase>
      <StressCase label="URL densa y corrección H">
        <QrCode value={dense} errorCorrection="H" moduleStyle="diamond" eyeStyle="round" />
      </StressCase>
      <StressCase label="Carga, error y emoji">
        <QrCode value="https://taller-ladrillo.example" status="loading" />
        <QrCode value="https://taller-ladrillo.example" status="error" onRetry={() => undefined} />
        <QrCode value="Visita 🧱 horno 3" moduleStyle="fluid" eyeStyle="soft" />
      </StressCase>
    </main>
  )
}
