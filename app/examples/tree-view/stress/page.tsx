"use client"

import { StressCase } from "@/app/examples/stress-case"
import { TreeView, type TreeNode } from "@/registry/ui/tree-view"

import { deep, disabled, indeterminate, org, treeNodes } from "../fixtures"

const worstFiles: TreeNode[] = [
  {
    id: "w-docs",
    label: "Contratos y anexos firmados del cliente Grupo Industrial Northwind de Occidente",
    children: [
      { id: "w-1", label: "contrato-marco-de-servicios-version-final-v12-revisado-por-juridico.pdf" },
      { id: "w-2", label: "contrato-marco-de-servicios-version-final-v13-revisado-por-juridico.pdf" },
      { id: "w-3", label: "bartholomew.fitzgerald@northwind-industries-holdings.example.com.eml" },
      { id: "w-4", label: "a.md" },
      { id: "w-5", label: "NorthPacificClayBodySpecificationWithoutSpacesOrBreaks.json" },
    ],
  },
  { id: "w-emoji", label: "🌮 Equipo taquero", children: [{ id: "w-6", label: "menú-de-temporada.md" }] },
]

const worstOrg: TreeNode[] = [
  {
    id: "o-1",
    label: "Aleksandra Wiśniewska-Kowalczyk",
    description: "Vicepresidenta regional de operaciones comerciales para Latinoamérica y el Caribe",
    avatar: {},
    children: [
      { id: "o-2", label: "Jo", description: "Becario", avatar: {} },
      { id: "o-3", label: "Carlos Ibarra Montgomery III", description: "Gerente", avatar: { src: "/nope-broken-image.png" } },
      { id: "o-4", label: "🌮 Taquero Mayor", avatar: {} },
    ],
  },
]

const thousand: TreeNode[] = [
  {
    id: "mil",
    label: "facturas-2026",
    children: Array.from({ length: 1000 }, (_, index) => ({
      id: `cfdi-${index + 1}`,
      label: `CFDI-${String(index + 1).padStart(4, "0")}-RUEM850101AB1.xml`,
    })),
  },
]

const rtl: TreeNode[] = [
  { id: "r-1", label: "مستندات", children: [{ id: "r-2", label: "تقرير-الربع-الثالث.pdf" }, { id: "r-3", label: "README.md" }] },
]

export default function StressPage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8">
      <h1 className="text-2xl font-semibold">Estrés · Árbol</h1>
      <StressCase label="320 px · nombres largos, correo y emoji" width={320}>
        <TreeView nodes={worstFiles} defaultExpandedIds={["w-docs", "w-emoji"]} aria-label="Peor caso de archivos" />
      </StressCase>
      <StressCase label="320 px · organigrama con nombres largos, uno corto e imagen rota" width={320}>
        <TreeView nodes={worstOrg} defaultExpandedIds={["o-1"]} aria-label="Peor caso de organigrama" />
      </StressCase>
      <StressCase label="320 px · siete niveles con más y menos" width={320}>
        <TreeView nodes={treeNodes(deep.seeds, "es")} defaultExpandedIds={deep.expanded} toggle="plus-minus" aria-label="Profundo" />
      </StressCase>
      <StressCase label="320 px · permisos a medias y con candado" width={320}>
        <div className="flex flex-col gap-4">
          <TreeView
            nodes={treeNodes(indeterminate.seeds, "es")}
            defaultExpandedIds={indeterminate.expanded}
            defaultCheckedIds={indeterminate.checked}
            checkable
            aria-label="Permisos"
          />
          <TreeView
            nodes={treeNodes(disabled.seeds, "en")}
            defaultExpandedIds={disabled.expanded}
            defaultCheckedIds={disabled.checked}
            checkable
            aria-label="Locked permissions"
          />
        </div>
      </StressCase>
      <StressCase label="RTL · 320 px" width={320}>
        <div dir="rtl" className="flex flex-col gap-4">
          <TreeView nodes={rtl} defaultExpandedIds={["r-1"]} checkable defaultCheckedIds={["r-2"]} aria-label="شجرة" />
          <TreeView nodes={treeNodes(org.seeds, "es")} defaultExpandedIds={org.expanded} toggle="plus-minus" aria-label="Organigrama RTL" />
        </div>
      </StressCase>
      <StressCase label="Un archivo y vacío">
        <div className="flex flex-col gap-4">
          <TreeView nodes={[{ id: "uno", label: "a.md" }]} aria-label="Uno" />
          <TreeView nodes={[]} aria-label="Vacío" labels={{ empty: "Todavía no hay archivos." }} />
        </div>
      </StressCase>
      <StressCase label="Mil CFDI en una carpeta (ábrela)" width={390}>
        <div className="max-h-96 overflow-y-auto overscroll-contain">
          <TreeView nodes={thousand} aria-label="Mil archivos" />
        </div>
      </StressCase>
      <StressCase label="Ancho">
        <div className="w-[960px] max-w-none">
          <TreeView nodes={worstFiles} defaultExpandedIds={["w-docs"]} aria-label="Ancho" />
        </div>
      </StressCase>
    </main>
  )
}
