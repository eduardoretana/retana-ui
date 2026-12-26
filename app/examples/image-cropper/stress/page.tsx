"use client"

import { StressCase } from "@/app/examples/stress-case"
import { ImageCropper, imageCropperLabelsEn } from "@/registry/ui/image-cropper"

import { panorama, patio, retrato } from "../fixtures"

const token = "N".repeat(60)

export default function StressPage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8">
      <h1 className="text-2xl font-semibold">Estrés · Recorte de imagen</h1>
      <StressCase label="Vacío">
        <ImageCropper />
      </StressCase>
      <StressCase label="Una foto · 320px" width={320}>
        <ImageCropper src={patio} alt="Patio" />
      </StressCase>
      <StressCase label="390px · asas y barra" width={390}>
        <ImageCropper src={retrato} alt="Retrato" defaultMask="circle" />
      </StressCase>
      <StressCase label="Panorámica extrema">
        <ImageCropper src={panorama} alt="Nave larga" defaultAspect="wide" />
      </StressCase>
      <StressCase label="Texto de 60 caracteres">
        <ImageCropper src={patio} alt={token} />
      </StressCase>
      <StressCase label="English · RTL" width={390}>
        <div dir="rtl">
          <ImageCropper src={patio} alt="Workshop patio" locale="en" labels={imageCropperLabelsEn} />
        </div>
      </StressCase>
      <StressCase label="Carga y error">
        <div className="grid gap-4 md:grid-cols-2">
          <ImageCropper src={patio} status="loading" />
          <ImageCropper src={patio} status="error" onRetry={() => {}} />
        </div>
      </StressCase>
    </main>
  )
}
