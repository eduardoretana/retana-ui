import { fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import * as Tree from "@/registry/ui/tree-view"
import type { TreeNode } from "@/registry/ui/tree-view"

const { TreeView } = Tree

const permisos: TreeNode[] = [
  {
    id: "ventas",
    label: "Ventas",
    children: [
      { id: "ventas.ver", label: "Ver cotizaciones" },
      { id: "ventas.editar", label: "Editar cotizaciones" },
      { id: "ventas.borrar", label: "Borrar cotizaciones", disabled: true },
    ],
  },
  {
    id: "admin",
    label: "Administración",
    disabled: true,
    children: [{ id: "admin.usuarios", label: "Usuarios" }],
  },
  { id: "reportes", label: "Reportes" },
]

const deep: TreeNode[] = [
  {
    id: "src",
    label: "src",
    children: [
      {
        id: "app",
        label: "app",
        children: [
          { id: "page", label: "page.tsx" },
          { id: "layout", label: "layout.tsx" },
        ],
      },
      { id: "styles", label: "globals.css" },
    ],
  },
  { id: "readme", label: "README.md" },
]

function item(name: string) {
  return screen.getByRole("treeitem", { name })
}

describe("tree-view model", () => {
  it("TV-MODEL-STATE derives checked, unchecked, and mixed from the checked leaves", () => {
    const state = Tree.getTreeCheckState(permisos, ["ventas.ver"])
    expect(state.get("ventas")).toBe("mixed")
    expect(state.get("ventas.ver")).toBe("checked")
    expect(state.get("reportes")).toBe("unchecked")
    expect(Tree.getTreeCheckState(permisos, ["ventas"]).get("ventas")).toBe("checked")
  })

  it("TV-MODEL-TOGGLE fills and clears the enabled leaves and leaves disabled ones alone", () => {
    const filled = Tree.toggleTreeCheck(permisos, [], "ventas")
    expect(filled.sort()).toEqual(["ventas.editar", "ventas.ver"])
    expect(Tree.toggleTreeCheck(permisos, filled, "ventas")).toEqual([])
    const kept = Tree.toggleTreeCheck(permisos, ["ventas.borrar", "ventas.ver", "ventas.editar"], "ventas")
    expect(kept).toEqual(["ventas.borrar"])
    expect(Tree.toggleTreeCheck(permisos, [], "admin.usuarios")).toEqual([])
  })

  it("TV-INITIALS takes initials by grapheme and skips suffixes", () => {
    expect(Tree.initialsOf("Ángela Núñez")).toBe("ÁN")
    expect(Tree.initialsOf("Carlos Ibarra Montgomery III")).toBe("CM")
    expect(Tree.initialsOf("Jo")).toBe("J")
    expect(Tree.initialsOf("🌮 Taquero Mayor")).toBe("TM")
    expect(Tree.initialsOf("🌮")).toBe("")
    expect(Tree.fileExtension("page.TSX")).toBe("tsx")
    expect(Tree.fileExtension(".env")).toBe("")
  })
})

describe("TreeView guides and toggle", () => {
  it("TV-GUIDES draws elbow guides that join a row to its ancestors and none when turned off", () => {
    const { rerender } = render(<TreeView nodes={deep} defaultExpandedIds={["src", "app"]} aria-label="Repo" />)
    const row = item("page.tsx").closest("[data-slot=tree-view-row]") as HTMLElement
    expect(row.querySelectorAll("[data-slot=tree-view-guide]")).toHaveLength(2)
    rerender(<TreeView nodes={deep} defaultExpandedIds={["src", "app"]} aria-label="Repo" guides="none" />)
    expect(document.querySelectorAll("[data-slot=tree-view-guide]")).toHaveLength(0)
  })

  it("TV-PLUSMINUS shows plus and minus when asked", async () => {
    const user = userEvent.setup()
    render(<TreeView nodes={deep} aria-label="Repo" toggle="plus-minus" />)
    const toggle = item("src").querySelector("[data-slot=tree-view-toggle]") as HTMLElement
    expect(toggle).toHaveAttribute("data-variant", "plus-minus")
    expect(toggle).toHaveAttribute("data-state", "closed")
    await user.click(item("src"))
    expect(item("src").querySelector("[data-slot=tree-view-toggle]")).toHaveAttribute("data-state", "open")
  })

  it("TV-CHEVRON-LOGICAL keeps the chevron by default and uses logical padding", () => {
    render(<TreeView nodes={deep} defaultExpandedIds={["src"]} aria-label="Repo" />)
    expect(item("src").querySelector("[data-slot=tree-view-toggle]")).toHaveAttribute("data-variant", "chevron")
    expect(item("app").style.paddingInlineStart).not.toBe("")
    expect(item("app").style.paddingLeft).toBe("")
  })
})

describe("TreeView checkboxes", () => {
  it("TV-CHECK-SPACE exposes aria-checked with mixed and toggles with Space", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(
      <TreeView
        nodes={permisos}
        aria-label="Permisos"
        checkable
        defaultCheckedIds={["ventas.ver"]}
        defaultExpandedIds={["ventas"]}
        onCheckedChange={onCheckedChange}
      />,
    )
    expect(item("Ventas")).toHaveAttribute("aria-checked", "mixed")
    expect(item("Ver cotizaciones")).toHaveAttribute("aria-checked", "true")
    expect(item("Reportes")).toHaveAttribute("aria-checked", "false")
    item("Ventas").focus()
    await user.keyboard(" ")
    expect(onCheckedChange).toHaveBeenLastCalledWith(
      expect.arrayContaining(["ventas.ver", "ventas.editar"]),
      expect.objectContaining({ id: "ventas", checked: true }),
    )
    expect(item("Ventas")).toHaveAttribute("aria-checked", "mixed")
    expect(item("Editar cotizaciones")).toHaveAttribute("aria-checked", "true")
    expect(item("Borrar cotizaciones")).toHaveAttribute("aria-checked", "false")
    expect(item("Borrar cotizaciones")).toHaveAttribute("aria-disabled", "true")
  })

  it("TV-CHECK-CONTROLLED is controlled when the host passes checkedIds", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<TreeView nodes={permisos} aria-label="Permisos" checkable checkedIds={[]} onCheckedChange={onCheckedChange} />)
    const mark = item("Reportes").querySelector("[data-slot=tree-view-check]") as HTMLElement
    await user.click(mark)
    expect(onCheckedChange).toHaveBeenCalledWith(["reportes"], expect.objectContaining({ id: "reportes", checked: true }))
    expect(item("Reportes")).toHaveAttribute("aria-checked", "false")
  })

  it("TV-CHECK-HOST follows the host when it updates checkedIds", async () => {
    const user = userEvent.setup()
    function Host() {
      const [ids, setIds] = React.useState<string[]>([])
      return <TreeView nodes={permisos} aria-label="Permisos" checkable checkedIds={ids} onCheckedChange={setIds} />
    }
    render(<Host />)
    item("Reportes").focus()
    await user.keyboard(" ")
    expect(item("Reportes")).toHaveAttribute("aria-checked", "true")
  })

  it("TV-DISABLED does not check or select a disabled branch", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    const onSelect = vi.fn()
    render(
      <TreeView nodes={permisos} aria-label="Permisos" checkable onCheckedChange={onCheckedChange} onSelect={onSelect} />,
    )
    item("Administración").focus()
    await user.keyboard(" ")
    await user.keyboard("{Enter}")
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(onSelect).not.toHaveBeenCalled()
    expect(item("Administración")).toHaveAttribute("aria-disabled", "true")
  })
})

describe("TreeView icons and rich nodes", () => {
  it("TV-ICONS uses renderIcon, then the node icon, then the extension map", () => {
    const renderIcon = vi.fn((node: TreeNode) => (node.id === "readme" ? <span data-testid="custom" /> : undefined))
    render(
      <TreeView
        nodes={deep}
        defaultExpandedIds={["src"]}
        aria-label="Repo"
        renderIcon={renderIcon}
        fileIcons={{ css: <span data-testid="css-icon" /> }}
      />,
    )
    expect(within(item("README.md")).getByTestId("custom")).toBeInTheDocument()
    expect(within(item("globals.css")).getByTestId("css-icon")).toBeInTheDocument()
    expect(renderIcon).toHaveBeenCalledWith(expect.objectContaining({ id: "src" }), expect.objectContaining({ expanded: true, hasChildren: true }))
  })

  it("TV-ICON-NULL hides the icon when renderIcon returns null", () => {
    render(<TreeView nodes={deep} aria-label="Repo" renderIcon={() => null} />)
    expect(item("src").querySelector("[data-slot=tree-view-icon]")).toBeNull()
    expect(item("README.md").querySelector("[data-slot=tree-view-icon]")).toBeNull()
  })

  it("TV-AVATAR renders an avatar with initials and the role as a description", () => {
    render(
      <TreeView
        aria-label="Organigrama"
        nodes={[{ id: "ana", label: "Ángela Núñez", description: "Directora de ventas", avatar: {} }]}
      />,
    )
    const row = item("Ángela Núñez")
    expect(within(row).getByText("ÁN")).toBeInTheDocument()
    expect(row).toHaveAccessibleDescription("Directora de ventas")
  })
})

describe("TreeView states and keyboard", () => {
  it("TV-STATES shows empty, loading, and error states with a retry", async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender } = render(<TreeView nodes={[]} aria-label="Repo" labels={{ empty: "Sin archivos" }} />)
    expect(screen.getByText("Sin archivos")).toBeInTheDocument()
    rerender(<TreeView nodes={deep} aria-label="Repo" state="loading" />)
    expect(screen.getByRole("tree")).toHaveAttribute("aria-busy", "true")
    expect(screen.queryByRole("treeitem")).not.toBeInTheDocument()
    rerender(<TreeView nodes={deep} aria-label="Repo" state="error" onRetry={onRetry} labels={{ error: "No cargó", retry: "Reintentar" }} />)
    expect(screen.getByRole("alert")).toHaveTextContent("No cargó")
    await user.click(screen.getByRole("button", { name: "Reintentar" }))
    expect(onRetry).toHaveBeenCalled()
  })

  it("TV-KEYS jumps by typed letters and expands siblings with *", async () => {
    const user = userEvent.setup()
    render(<TreeView nodes={deep} aria-label="Repo" />)
    item("src").focus()
    await user.keyboard("r")
    expect(item("README.md")).toHaveFocus()
    await user.keyboard("{Home}*")
    expect(item("src")).toHaveAttribute("aria-expanded", "true")
  })

  it("TV-LONG-NAME keeps the label readable when a long file name truncates", () => {
    const long = "informe-trimestral-de-cobranza-version-final-v12.pdf"
    render(<TreeView nodes={[{ id: "f", label: long }]} aria-label="Docs" />)
    expect(item(long)).toBeInTheDocument()
    expect(item(long).querySelector("[data-slot=tree-view-label]")).toHaveAttribute("title", long)
    fireEvent.keyDown(item(long), { key: "ArrowDown" })
  })
})
