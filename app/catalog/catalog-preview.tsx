"use client"

import { useEffect, useRef, useState, type ComponentType } from "react"

import { previewLoaders } from "@/lib/generated/preview-map"

const ROOT_MARGIN = "240px"

let containCount = 0
let originalScrollIntoView: typeof Element.prototype.scrollIntoView | null = null

function previewRoot(node: Element | null) {
  return node?.closest<HTMLElement>("[data-catalog-preview]") ?? null
}

function scrollInside(container: HTMLElement, node: HTMLElement) {
  const box = container.getBoundingClientRect()
  const target = node.getBoundingClientRect()
  if (target.top < box.top) container.scrollTop -= box.top - target.top
  else if (target.bottom > box.bottom) container.scrollTop += target.bottom - box.bottom
  if (target.left < box.left) container.scrollLeft -= box.left - target.left
  else if (target.right > box.right) container.scrollLeft += target.right - box.right
}

function containedScrollIntoView(this: Element, arg?: boolean | ScrollIntoViewOptions) {
  const root = previewRoot(this)
  if (root && this instanceof HTMLElement) {
    scrollInside(root, this)
    return
  }
  originalScrollIntoView?.call(this, arg as never)
}

function installPreviewScrollContainment() {
  if (Element.prototype.scrollIntoView !== containedScrollIntoView) {
    originalScrollIntoView = Element.prototype.scrollIntoView
    Element.prototype.scrollIntoView = containedScrollIntoView
  }
  containCount += 1
}

function releasePreviewScrollContainment() {
  containCount = Math.max(0, containCount - 1)
  if (containCount === 0 && originalScrollIntoView) {
    Element.prototype.scrollIntoView = originalScrollIntoView
    originalScrollIntoView = null
  }
}

export function CatalogPreview({ name }: { name: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const [Preview, setPreview] = useState<ComponentType | null>(null)

  useEffect(() => {
    installPreviewScrollContainment()
    return () => releasePreviewScrollContainment()
  }, [])

  useEffect(() => {
    const node = ref.current
    if (!node || active) return

    const activate = () => setActive(true)
    node.addEventListener("focusin", activate)

    if (typeof IntersectionObserver === "undefined") {
      activate()
      return () => node.removeEventListener("focusin", activate)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          activate()
          observer.disconnect()
        }
      },
      { rootMargin: ROOT_MARGIN },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      node.removeEventListener("focusin", activate)
    }
  }, [active])

  useEffect(() => {
    if (!active) return
    const load = previewLoaders[name]
    if (!load) return
    let cancelled = false
    void load().then((mod) => {
      if (!cancelled) setPreview(() => mod.default)
    })
    return () => {
      cancelled = true
    }
  }, [active, name])

  return (
    <div
      ref={ref}
      className="h-full"
      data-catalog-preview={name}
      data-mounted={Preview ? "true" : "false"}
      tabIndex={-1}
    >
      {Preview ? (
        <Preview />
      ) : (
        <div className="h-full" aria-hidden="true" />
      )}
    </div>
  )
}
