"use client"

import * as React from "react"
import { ChevronDown, ChevronRight, Filter } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export type AdaptiveHeader = {
  icon: React.ReactNode
  label: string
}

export type AdaptiveColumn<Row> = {
  id: string
  header: AdaptiveHeader
  /** Smaller numbers are dropped or folded first. */
  priority: number
  minWidth: number
  /** Fold this column into another column when it no longer fits. */
  mergeInto?: string
  render: (row: Row) => React.ReactNode
  /** Compact value shown inside the merge target. */
  compactRender?: (row: Row) => React.ReactNode
  /** Plain text kept in the cell when the column is folded. */
  textValue?: (row: Row) => string
  align?: "start" | "end"
}

export type AdaptiveGroup<Row> = {
  id: string
  label: string
  icon?: React.ReactNode
  rows: readonly Row[]
}

export type AdaptiveVisibility = "visible" | "merged" | "hidden"

export type AdaptiveTableProps<Row> = {
  columns: readonly AdaptiveColumn<Row>[]
  groups: readonly AdaptiveGroup<Row>[]
  getRowId: (row: Row) => string
  onRowClick?: (row: Row) => void
  collapsibleGroups?: boolean
  emptyState?: React.ReactNode
  loading?: boolean
  loadingLabel?: string
  title?: string
  count?: number
  onFilter?: () => void
  filterLabel?: string
  filter?: React.ReactNode
  locale?: string
  className?: string
  tableClassName?: string
  headerClassName?: string
  groupClassName?: string
  rowClassName?: string
  cellClassName?: string
}

export function formatAdaptiveNumber(
  value: number,
  options: { locale?: string; currency?: string; notation?: "standard" | "compact" } = {},
) {
  const notation = options.notation ?? "standard"
  if (options.currency) {
    return new Intl.NumberFormat(options.locale, {
      style: "currency",
      currency: options.currency,
      notation,
      maximumFractionDigits: notation === "compact" ? 1 : 0,
    }).format(value)
  }
  return new Intl.NumberFormat(options.locale, { notation }).format(value)
}

export function resolveAdaptiveLayout<Row>(
  columns: readonly AdaptiveColumn<Row>[],
  width: number,
): AdaptiveVisibility[] {
  const visibility = columns.map(() => "visible" as AdaptiveVisibility)
  const indexById = new Map(columns.map((column, index) => [column.id, index]))
  const used = () =>
    columns.reduce((sum, column, index) => (visibility[index] === "visible" ? sum + column.minWidth : sum), 0)

  const order = columns
    .map((column, index) => ({ column, index }))
    .sort((a, b) => a.column.priority - b.column.priority || a.index - b.index)

  for (const { column, index } of order) {
    if (used() <= width) break
    if (visibility[index] !== "visible") continue
    const visibleCount = visibility.filter((state) => state === "visible").length
    if (visibleCount <= 1) break
    const targetId = column.mergeInto
    const targetIndex = targetId == null ? undefined : indexById.get(targetId)
    const canMerge = targetIndex != null && targetIndex !== index && visibility[targetIndex] === "visible"
    visibility[index] = canMerge ? "merged" : "hidden"
  }

  for (let index = 0; index < columns.length; index += 1) {
    if (visibility[index] !== "merged") continue
    const targetId = columns[index]?.mergeInto
    const targetIndex = targetId == null ? undefined : indexById.get(targetId)
    if (targetIndex == null || visibility[targetIndex] !== "visible") visibility[index] = "hidden"
  }

  return visibility
}

export type AdaptiveLayout = {
  /** The layout applies below this container width. `null` for the widest one. */
  below: number | null
  visibility: AdaptiveVisibility[]
}

function usedWidth<Row>(columns: readonly AdaptiveColumn<Row>[], visibility: readonly AdaptiveVisibility[]) {
  return columns.reduce((sum, column, index) => (visibility[index] === "visible" ? sum + column.minWidth : sum), 0)
}

/** Every layout `resolveAdaptiveLayout` can return, widest first, with the width each one starts below. */
export function adaptiveLayouts<Row>(columns: readonly AdaptiveColumn<Row>[]): AdaptiveLayout[] {
  const list: AdaptiveLayout[] = [{ below: null, visibility: resolveAdaptiveLayout(columns, Number.POSITIVE_INFINITY) }]
  for (let guard = 0; guard <= columns.length; guard += 1) {
    const last = list[list.length - 1]
    const below = usedWidth(columns, last.visibility)
    if (below <= 0) break
    const next = resolveAdaptiveLayout(columns, below - 1e-6)
    if (next.join() === last.visibility.join()) break
    list.push({ below, visibility: next })
  }
  return list
}

/** Container-query CSS that reproduces each layout before the table is measured. */
export function adaptiveTableCss<Row>(scope: string, columns: readonly AdaptiveColumn<Row>[]) {
  const root = `[data-adaptive-table="${scope}"]`
  const name = `adaptive-${scope}`
  const rules = (visibility: readonly AdaptiveVisibility[]) => {
    const total = usedWidth(columns, visibility) || 1
    return columns
      .map((column, index) => {
        const id = column.id
        const cell = `${root} [data-ac-cell="${id}"]`
        if (visibility[index] !== "visible") return `${root} col[data-ac="${id}"],${cell}{display:none}`
        let css = `${root} col[data-ac="${id}"]{display:table-column;width:${(column.minWidth / total) * 100}%}${cell}{display:table-cell}`
        const sources = columns.filter((source) => source.mergeInto === id)
        if (sources.length === 0) return css
        const folded = sources.filter((source) => visibility[columns.indexOf(source)] === "merged")
        if (folded.length > 0) {
          css += `${root} [data-ac-plain="${id}"]{display:none}${root} [data-ac-fold="${id}"]{display:flex}${root} td[data-ac-cell="${id}"]{text-align:start}`
          for (const source of sources) css += `${root} [data-ac-src="${source.id}"]{display:${folded.includes(source) ? "inline" : "none"}}`
        } else {
          css += `${root} [data-ac-plain="${id}"]{display:block}${root} [data-ac-fold="${id}"]{display:none}`
          if (column.align === "end") css += `${root} td[data-ac-cell="${id}"]{text-align:end}`
        }
        return css
      })
      .join("")
  }
  const layouts = adaptiveLayouts(columns)
  return [
    `${root}{container-type:inline-size;container-name:${name}}`,
    rules(layouts[0].visibility),
    ...layouts.slice(1).map((layout) => `@container ${name} (width < ${layout.below}px){${rules(layout.visibility)}}`),
  ].join("")
}

function useElementWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = React.useState<number | null>(null)
  React.useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width
      if (typeof next === "number") setWidth(next)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return width
}

function useFlip(ref: React.RefObject<HTMLElement | null>, signature: string) {
  const previous = React.useRef(new Map<string, DOMRect>())
  React.useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const seen = new Set<string>()
    for (const node of root.querySelectorAll<HTMLElement>("[data-flip-id]")) {
      if (typeof node.getAnimations === "function") {
        node.getAnimations().forEach((animation) => animation.cancel())
      }
      const id = node.dataset.flipId
      if (!id) continue
      seen.add(id)
      const next = node.getBoundingClientRect()
      const last = previous.current.get(id)
      // A cell that was hidden by CSS has no box yet: nothing to animate from.
      if (last && !reduced && (last.width > 0 || last.height > 0)) {
        const dx = last.left - next.left
        const dy = last.top - next.top
        if ((Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) && typeof node.animate === "function") {
          node.animate(
            [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0px, 0px)" }],
            { duration: 200, easing: "ease-out" },
          )
        }
      }
      previous.current.set(id, next)
    }
    for (const id of previous.current.keys()) {
      if (!seen.has(id)) previous.current.delete(id)
    }
  }, [ref, signature])
}

export function AdaptiveTable<Row>({
  columns,
  groups,
  getRowId,
  onRowClick,
  collapsibleGroups = false,
  emptyState,
  loading = false,
  loadingLabel = "Loading",
  title,
  count,
  onFilter,
  filterLabel = "Filter",
  filter,
  locale,
  className,
  tableClassName,
  headerClassName,
  groupClassName,
  rowClassName,
  cellClassName,
}: AdaptiveTableProps<Row>) {
  const measureRef = React.useRef<HTMLDivElement>(null)
  const width = useElementWidth(measureRef)
  // Until the container is measured (server HTML, hydration) every column is rendered and container queries pick the layout.
  const auto = width === null
  const scope = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const layout = resolveAdaptiveLayout(columns, width ?? Number.POSITIVE_INFINITY)
  const visible = auto ? [...columns] : columns.filter((_, index) => layout[index] === "visible")
  const signature = `${layout.join(".")}:${groups.map((group) => `${group.id}:${group.rows.length}`).join("|")}`
  useFlip(measureRef, signature)
  const [closed, setClosed] = React.useState<ReadonlySet<string>>(() => new Set())
  const total = count ?? groups.reduce((sum, group) => sum + group.rows.length, 0)
  const hasRows = groups.some((group) => group.rows.length > 0)
  const totalMin = visible.reduce((sum, column) => sum + column.minWidth, 0) || 1

  function mergedInto(columnId: string) {
    if (auto) return columns.filter((column) => column.mergeInto === columnId)
    return columns.filter((column, index) => layout[index] === "merged" && column.mergeInto === columnId)
  }

  function toggleGroup(id: string) {
    setClosed((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <section className={cn("flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card", className)}>
      {title || filter || onFilter ? (
        <div className={cn("flex items-center gap-2 border-b border-border px-3 py-2", headerClassName)}>
          {title ? <h2 className="truncate text-sm font-semibold">{title}</h2> : null}
          {title ? (
            <Badge variant="secondary" className="tabular-nums">
              {total}
            </Badge>
          ) : null}
          <div className="ms-auto">
            {filter ??
              (onFilter ? (
                <Button type="button" variant="ghost" size="icon-sm" aria-label={filterLabel} onClick={onFilter}>
                  <Filter />
                </Button>
              ) : null)}
          </div>
        </div>
      ) : null}
      <div ref={measureRef} data-adaptive-table={scope} className="min-w-0">
        {auto && !loading && hasRows ? <style>{adaptiveTableCss(scope, columns)}</style> : null}
        {loading ? (
          <p className="px-3 py-6 text-sm text-muted-foreground" role="status">
            {loadingLabel}
          </p>
        ) : !hasRows ? (
          <div className="px-3 py-6 text-sm text-muted-foreground">{emptyState ?? "Nothing here"}</div>
        ) : (
          <table lang={locale} className={cn("w-full table-fixed border-collapse text-sm tabular-nums", tableClassName)}>
            <caption className="sr-only">{title ?? "Table"}</caption>
            <colgroup>
              {visible.map((column) => (
                <col key={column.id} data-ac={column.id} style={auto ? undefined : { width: `${(column.minWidth / totalMin) * 100}%` }} />
              ))}
            </colgroup>
            <tbody>
              {groups.map((group, groupIndex) => {
                const isClosed = collapsibleGroups && closed.has(group.id)
                const showHeaderIcons = groupIndex === 0
                return (
                  <React.Fragment key={group.id}>
                    <tr className={cn("bg-muted/60", groupClassName)}>
                      {showHeaderIcons ? (
                        visible.map((column, columnIndex) => (
                          <th
                            key={column.id}
                            data-ac-cell={auto ? column.id : undefined}
                            scope="col"
                            className={cn("px-3 py-2 text-start font-medium", column.align === "end" && "text-end")}
                          >
                            {columnIndex === 0 ? (
                              <span className="flex min-w-0 items-center gap-2">
                                {collapsibleGroups ? (
                                  <button
                                    type="button"
                                    aria-expanded={!isClosed}
                                    aria-controls={`${group.id}-rows`}
                                    onClick={() => toggleGroup(group.id)}
                                    className="grid size-5 shrink-0 place-items-center rounded-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  >
                                    {isClosed ? (
                                      <ChevronRight className="size-3.5 rtl:rotate-180" />
                                    ) : (
                                      <ChevronDown className="size-3.5" />
                                    )}
                                    <span className="sr-only">{isClosed ? "Expand" : "Collapse"} {group.label}</span>
                                  </button>
                                ) : null}
                                {group.icon ? <span aria-hidden className="[&_svg]:size-3.5">{group.icon}</span> : null}
                                <span className="truncate">{group.label}</span>
                                <Badge variant="secondary" className="tabular-nums">
                                  {group.rows.length}
                                </Badge>
                                <span className="sr-only">{column.header.label}</span>
                              </span>
                            ) : (
                              <span
                                data-flip-id={`header-${column.id}`}
                                className="inline-flex items-center justify-end text-muted-foreground"
                              >
                                <span className="sr-only">{column.header.label}</span>
                                <span aria-hidden className="[&_svg]:size-3.5">
                                  {column.header.icon}
                                </span>
                              </span>
                            )}
                          </th>
                        ))
                      ) : (
                        <th scope="rowgroup" colSpan={auto ? columns.length : visible.length} className="px-3 py-2 text-start font-medium">
                          <span className="flex min-w-0 items-center gap-2">
                            {collapsibleGroups ? (
                              <button
                                type="button"
                                aria-expanded={!isClosed}
                                aria-controls={`${group.id}-rows`}
                                onClick={() => toggleGroup(group.id)}
                                className="grid size-5 shrink-0 place-items-center rounded-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                {isClosed ? (
                                  <ChevronRight className="size-3.5 rtl:rotate-180" />
                                ) : (
                                  <ChevronDown className="size-3.5" />
                                )}
                                <span className="sr-only">{isClosed ? "Expand" : "Collapse"} {group.label}</span>
                              </button>
                            ) : null}
                            {group.icon ? <span aria-hidden className="[&_svg]:size-3.5">{group.icon}</span> : null}
                            <span className="truncate">{group.label}</span>
                            <Badge variant="secondary" className="tabular-nums">
                              {group.rows.length}
                            </Badge>
                          </span>
                        </th>
                      )}
                    </tr>
                    {isClosed
                      ? null
                      : group.rows.map((row) => {
                          const rowId = getRowId(row)
                          return (
                            <tr
                              key={rowId}
                              id={`${group.id}-rows`}
                              tabIndex={onRowClick ? 0 : undefined}
                              onClick={onRowClick ? () => onRowClick(row) : undefined}
                              onKeyDown={
                                onRowClick
                                  ? (event) => {
                                      if (event.key === "Enter" || event.key === " ") {
                                        event.preventDefault()
                                        onRowClick(row)
                                      }
                                    }
                                  : undefined
                              }
                              className={cn(
                                "border-t border-border",
                                onRowClick &&
                                  "cursor-pointer hover:bg-accent/70 focus-visible:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                                rowClassName,
                              )}
                            >
                              {visible.map((column) => {
                                const folded = mergedInto(column.id)
                                return (
                                  <td
                                    key={column.id}
                                    data-flip-id={`${rowId}-${column.id}`}
                                    data-ac-cell={auto ? column.id : undefined}
                                    className={cn(
                                      "px-3 py-2 align-middle",
                                      !auto && column.align === "end" && folded.length === 0 && "text-end",
                                      cellClassName,
                                    )}
                                  >
                                    {auto && folded.length > 0 ? (
                                      <>
                                        <span data-ac-plain={column.id} className="block min-w-0 overflow-hidden [overflow-wrap:anywhere]">
                                          {column.render(row)}
                                        </span>
                                        <span data-ac-fold={column.id} className="min-w-0 items-center gap-2">
                                          <span className="min-w-0 flex-1 truncate">{column.render(row)}</span>
                                          {folded.map((source) => (
                                            <span key={source.id} data-ac-src={source.id} className="shrink-0 text-muted-foreground tabular-nums">
                                              {source.compactRender?.(row) ?? source.textValue?.(row)}
                                            </span>
                                          ))}
                                        </span>
                                      </>
                                    ) : folded.length > 0 ? (
                                      <span className="flex min-w-0 items-center gap-2">
                                        <span className="min-w-0 flex-1 truncate">{column.render(row)}</span>
                                        {folded.map((source) => (
                                          <span
                                            key={source.id}
                                            data-flip-id={`${rowId}-${source.id}`}
                                            className="shrink-0 text-muted-foreground tabular-nums"
                                          >
                                            {source.compactRender?.(row) ?? source.textValue?.(row)}
                                          </span>
                                        ))}
                                      </span>
                                    ) : (
                                      <span className="block min-w-0 overflow-hidden [overflow-wrap:anywhere]">
                                        {column.render(row)}
                                      </span>
                                    )}
                                  </td>
                                )
                              })}
                            </tr>
                          )
                        })}
                  </React.Fragment>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  )
}
