import { mergePlpExamples, normalizePlpScenes, plpSceneExamples, type PlpScene } from "./plp.ts"

export type CatalogKind = "component" | "block" | "hook" | "lib"

export type CatalogApiRow = {
  name: string
  type: string
  description: string
}

export type CatalogExample = {
  title: string
  href: string
  description?: string
}

export type CatalogFile = {
  path: string
  type?: string
  target?: string
}

export type CatalogItem = {
  name: string
  type: string
  kind: CatalogKind
  title: string
  titleEs: string
  description: string
  descriptionEs: string
  categories: string[]
  dependencies: string[]
  registryDependencies: string[]
  docs: string
  files: CatalogFile[]
  examples: CatalogExample[]
  scenes: PlpScene[]
  previewHref: string
  api: CatalogApiRow[]
  usage: string
}

export type CatalogFilters = {
  query: string
  kind: "all" | CatalogKind
  category: string
}

/** Fields the catalog grid needs to render, search, and filter a card. */
export type CatalogCard = Pick<
  CatalogItem,
  "name" | "kind" | "title" | "titleEs" | "description" | "descriptionEs" | "categories"
>

type RegistryMeta = {
  titleEs?: string
  descriptionEs?: string
  preview?: string
  previewHref?: string
  examples?: CatalogExample[]
  scenes?: unknown
  api?: CatalogApiRow[]
  usage?: string
}

export type RegistryRecord = {
  name: string
  type: string
  title?: string
  description?: string
  categories?: string[]
  dependencies?: string[]
  registryDependencies?: string[]
  docs?: string
  files?: CatalogFile[]
  meta?: RegistryMeta
}

const KIND_FROM_TYPE: Record<string, CatalogKind> = {
  "registry:block": "block",
  "registry:hook": "hook",
  "registry:lib": "lib",
  "registry:ui": "component",
  "registry:component": "component",
}

export function catalogKind(type: string): CatalogKind {
  return KIND_FROM_TYPE[type] ?? "component"
}

export function filterCatalog<T extends CatalogCard>(items: T[], filters: CatalogFilters) {
  const query = filters.query.trim().toLowerCase()
  return items.filter((item) => {
    if (filters.kind !== "all" && item.kind !== filters.kind) return false
    if (filters.category !== "all" && !item.categories.includes(filters.category)) {
      return false
    }
    if (!query) return true
    const haystack = [
      item.name,
      item.title,
      item.titleEs,
      item.description,
      item.descriptionEs,
      item.kind,
      ...item.categories,
    ]
      .join(" ")
      .toLowerCase()
    return haystack.includes(query)
  })
}

export function catalogCategories(items: readonly Pick<CatalogItem, "categories">[]) {
  return [...new Set(items.flatMap((item) => item.categories))].sort((a, b) =>
    a.localeCompare(b),
  )
}

export function toCatalogCard(item: CatalogItem): CatalogCard {
  return {
    name: item.name,
    kind: item.kind,
    title: item.title,
    titleEs: item.titleEs,
    description: item.description,
    descriptionEs: item.descriptionEs,
    categories: item.categories,
  }
}

function asItem(raw: RegistryRecord): CatalogItem {
  const meta = raw.meta ?? {}
  return {
    name: raw.name,
    type: raw.type,
    kind: catalogKind(raw.type),
    title: raw.title ?? raw.name,
    titleEs: meta.titleEs ?? raw.title ?? raw.name,
    description: raw.description ?? "",
    descriptionEs: meta.descriptionEs ?? "",
    categories: raw.categories ?? [],
    dependencies: raw.dependencies ?? [],
    registryDependencies: raw.registryDependencies ?? [],
    docs: raw.docs ?? "",
    files: raw.files ?? [],
    examples: mergePlpExamples(meta.examples ?? [], plpSceneExamples(raw.name, normalizePlpScenes(meta.scenes))),
    scenes: normalizePlpScenes(meta.scenes),
    previewHref: meta.previewHref ?? "",
    api: meta.api ?? [],
    usage: meta.usage ?? "",
  }
}

export function projectRegistry(items: readonly RegistryRecord[]) {
  return items.map(asItem)
}
