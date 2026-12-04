import type { SceneLocale } from "@/app/catalog/scene-types"
import type { TreeNode, TreeViewLabels } from "@/registry/ui/tree-view"

/** Copy per locale. File names stay as they are in the repo. */
type Copy = { es: string; en: string }

export type TreeSeed = {
  id: string
  label: string | Copy
  description?: Copy
  avatar?: boolean
  disabled?: boolean
  children?: TreeSeed[]
}

export type TreeFixture = {
  seeds: TreeSeed[]
  name: Copy
  expanded?: string[]
  checked?: string[]
  checkable?: boolean
  toggle?: "chevron" | "plus-minus"
  state?: "ready" | "loading" | "error"
  note?: Copy
}

const file = (id: string, label: string): TreeSeed => ({ id, label })
const folder = (id: string, label: string, children: TreeSeed[]): TreeSeed => ({ id, label, children })

const repo: TreeSeed[] = [
  folder("app", "app", [
    folder("app/cotizaciones", "cotizaciones", [file("app/cotizaciones/page", "page.tsx"), file("app/cotizaciones/loading", "loading.tsx")]),
    file("app/layout", "layout.tsx"),
    file("app/globals", "globals.css"),
  ]),
  folder("components", "components", [file("components/quote-card", "quote-card.tsx"), file("components/rfc-input", "rfc-input.tsx")]),
  folder("docs", "docs", [file("docs/readme", "README.md"), file("docs/cfdi", "guia-de-facturacion-cfdi-4.0-para-clientes-nuevos.md")]),
  file("package", "package.json"),
]

export const filled: TreeFixture = {
  seeds: repo,
  name: { es: "Archivos del cotizador", en: "Quote app files" },
  expanded: ["app", "app/cotizaciones", "docs"],
}

export const empty: TreeFixture = {
  seeds: [],
  name: { es: "Archivos del cotizador", en: "Quote app files" },
}

export const loading: TreeFixture = { ...filled, state: "loading" }

export const error: TreeFixture = { ...filled, state: "error" }

const levels = ["src", "modules", "clientes", "components", "forms", "fields"]
const deepSeed = levels.reduceRight<TreeSeed[]>(
  (children, name, index) => [folder(levels.slice(0, index + 1).join("/"), name, children)],
  [file("rfc", "rfc-con-homoclave-validacion.tsx"), file("curp", "curp-input.tsx")],
)

export const deep: TreeFixture = {
  seeds: deepSeed,
  name: { es: "Ruta de siete niveles", en: "Seven-level path" },
  expanded: levels.map((_, index) => levels.slice(0, index + 1).join("/")),
}

const roles: TreeSeed[] = [
  {
    id: "ventas",
    label: { es: "Ventas", en: "Sales" },
    children: [
      { id: "ventas.ver", label: { es: "Ver cotizaciones", en: "View quotes" } },
      { id: "ventas.crear", label: { es: "Crear cotizaciones", en: "Create quotes" } },
      { id: "ventas.descuentos", label: { es: "Aprobar descuentos de más de 15\u00a0%", en: "Approve discounts over 15%" } },
    ],
  },
  {
    id: "cobranza",
    label: { es: "Cobranza", en: "Collections" },
    children: [
      { id: "cobranza.ver", label: { es: "Ver saldos", en: "View balances" } },
      { id: "cobranza.recordatorios", label: { es: "Mandar recordatorios por WhatsApp", en: "Send WhatsApp reminders" } },
    ],
  },
  {
    id: "reportes",
    label: { es: "Reportes", en: "Reports" },
    children: [{ id: "reportes.exportar", label: { es: "Exportar a Excel", en: "Export to Excel" } }],
  },
]

export const indeterminate: TreeFixture = {
  seeds: roles,
  name: { es: "Permisos del rol Asesor", en: "Advisor role permissions" },
  expanded: ["ventas", "cobranza"],
  checked: ["ventas.ver", "ventas.crear", "cobranza"],
  checkable: true,
  note: { es: "Ventas queda a medias: falta aprobar descuentos.", en: "Sales is partly on: approving discounts is off." },
}

export const disabled: TreeFixture = {
  seeds: [
    ...roles.slice(0, 2).map((seed) =>
      seed.id === "ventas"
        ? { ...seed, children: seed.children?.map((child) => (child.id === "ventas.descuentos" ? { ...child, disabled: true } : child)) }
        : seed,
    ),
    {
      id: "admin",
      label: { es: "Administración", en: "Admin" },
      description: { es: "Requiere la licencia Empresa", en: "Needs the Business license" },
      disabled: true,
      children: [
        { id: "admin.usuarios", label: { es: "Invitar usuarios", en: "Invite users" } },
        { id: "admin.facturacion", label: { es: "Cambiar datos de facturación", en: "Change billing details" } },
      ],
    },
  ],
  name: { es: "Permisos con candado", en: "Locked permissions" },
  expanded: ["ventas", "admin"],
  checked: ["ventas.ver", "ventas.descuentos"],
  checkable: true,
  note: {
    es: "Aprobar descuentos lo fija Dirección y no cambia al marcar Ventas.",
    en: "Approving discounts is set by management and does not change with Sales.",
  },
}

export const keyboard: TreeFixture = {
  ...indeterminate,
  name: { es: "Permisos con el teclado", en: "Permissions from the keyboard" },
  toggle: "plus-minus",
  note: undefined,
}

const person = (id: string, label: string, es: string, en: string, children?: TreeSeed[]): TreeSeed => ({
  id,
  label,
  description: { es, en },
  avatar: true,
  children,
})

export const org: TreeFixture = {
  seeds: [
    person("dir", "Mariana Ruiz Esparza", "Directora general", "Chief executive", [
      person("ventas-lead", "Jorge Ibarra", "Gerente de ventas", "Sales manager", [
        person("asesora-1", "Ximena Ángeles Zúñiga", "Asesora · Guadalajara", "Advisor · Guadalajara"),
        person("asesor-2", "Jo Chan", "Asesor · CDMX", "Advisor · Mexico City"),
      ]),
      person("cobranza-lead", "Ana Lucía de la Garza Montemayor", "Coordinadora de cobranza y conciliación bancaria", "Collections and bank reconciliation lead"),
    ]),
  ],
  name: { es: "Organigrama comercial", en: "Sales org chart" },
  expanded: ["dir", "ventas-lead"],
}

export const plusMinus: TreeFixture = { ...filled, toggle: "plus-minus", name: { es: "Archivos con más y menos", en: "Files with plus and minus" } }

export function treeNodes(seeds: TreeSeed[], locale: SceneLocale): TreeNode[] {
  return seeds.map((seed) => ({
    id: seed.id,
    label: typeof seed.label === "string" ? seed.label : seed.label[locale],
    description: seed.description?.[locale],
    avatar: seed.avatar ? {} : undefined,
    disabled: seed.disabled,
    children: seed.children ? treeNodes(seed.children, locale) : undefined,
  }))
}

export function treeLabels(locale: SceneLocale): Partial<TreeViewLabels> {
  if (locale === "en") return { error: "The file list could not load. Nothing changed in the repo." }
  return {
    empty: "Todavía no hay archivos. Sube el primero o conecta el repo.",
    loading: "Cargando el árbol",
    error: "No pudimos cargar la lista de archivos. No cambió nada en el repo.",
    retry: "Reintentar",
  }
}

export const keyHints: { keys: Copy; es: string; en: string }[] = [
  { keys: { es: "↑ ↓", en: "↑ ↓" }, es: "Mover", en: "Move" },
  { keys: { es: "→ ←", en: "→ ←" }, es: "Abrir o cerrar", en: "Open or close" },
  { keys: { es: "Espacio", en: "Space" }, es: "Marcar", en: "Check" },
  { keys: { es: "Enter", en: "Enter" }, es: "Elegir", en: "Select" },
  { keys: { es: "A–Z", en: "A–Z" }, es: "Saltar por nombre", en: "Jump by name" },
  { keys: { es: "*", en: "*" }, es: "Abrir hermanos", en: "Open siblings" },
]
