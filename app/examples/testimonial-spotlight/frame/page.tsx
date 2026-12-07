"use client"

import { Suspense, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { useTheme } from "next-themes"

import { scenes } from "../scenes"

function Frame() {
  const params = useSearchParams()
  const { setTheme } = useTheme()
  const id = params.get("scene") ?? "filled"
  const scene = scenes.find((item) => item.id === id) ?? scenes[0]
  const theme = params.get("theme")
  const width = params.get("width")
  const dark = theme === "dark" || scene?.id === "dark"
  useEffect(() => {
    setTheme(dark ? "dark" : "light")
  }, [dark, setTheme])
  if (!scene) return null
  const Render = scene.render
  return (
    <main className={dark ? "dark bg-background text-foreground" : "bg-background text-foreground"}>
      <div style={width ? { width: `${Number(width)}px`, maxWidth: "100%" } : undefined}>
        <Render locale={params.get("lang") === "en" ? "en" : "es"} log={() => {}} />
      </div>
    </main>
  )
}

export default function Page() {
  return (
    <Suspense>
      <Frame />
    </Suspense>
  )
}
