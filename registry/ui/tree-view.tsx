"use client"

/** Adapted from Arc UI (MIT). */

import * as React from "react"
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react"

import { cn } from "@/lib/utils"
import { motionPresets } from "@/registry/retana/lib/motion"
import {
  fileExtension,
  flattenTree,
  getTreeCheckState,
  normalizeCheckedIds,
  splitTail,
  toggleTreeCheck,
  type TreeNode,
  type VisibleNode,
} from "@/registry/retana/lib/tree-view-model"
import {
  fadeIn,
  fadeOut,
  still,
  TreeCheckMark,
  TreeGuidesLayer,
  TreeNodeVisual,
  TreeToggleMark,
  TreeToggleSpacer,
  TreeViewStatus,
  type TreeFileIconMap,
  type TreeGuides,
  type TreeIconState,
  type TreeMotion,
  type TreeToggle,
  type TreeViewLabels,
} from "@/registry/retana/ui/tree-view-parts"

export {
  fileExtension,
  getTreeCheckState,
  initialsOf,
  normalizeCheckedIds,
  toggleTreeCheck,
  type TreeCheckState,
  type TreeNode,
  type TreeNodeAvatar,
} from "@/registry/retana/lib/tree-view-model"
export type { TreeFileIconMap, TreeGuides, TreeIconState, TreeToggle, TreeViewLabels } from "@/registry/retana/ui/tree-view-parts"

export type TreeViewClassNames = {
  root?: string
  row?: string
  item?: string
  icon?: string
  label?: string
  description?: string
  guide?: string
  check?: string
}


export type TreeCheckChange = { id: string; node: TreeNode; checked: boolean }

export type TreeViewProps = {
  nodes: TreeNode[]
  defaultExpandedIds?: string[]
  expandedIds?: string[]
  onExpandedChange?: (expandedIds: string[]) => void
  onSelect?: (node: TreeNode) => void
  /** Elbow guides that join each row to its parent. Default "lines". */
  guides?: TreeGuides
  /** Branch toggle. Default "chevron". */
  toggle?: TreeToggle
  /** Tri-state checks with parent and child propagation. */
  checkable?: boolean
  /** Checked leaf ids, controlled. A branch id stands for all of its leaves. */
  checkedIds?: string[]
  defaultCheckedIds?: string[]
  onCheckedChange?: (checkedIds: string[], change: TreeCheckChange) => void
  /** Return undefined to fall back to node.icon, fileIcons, then the folder or file icon. Return null to hide it. */
  renderIcon?: (node: TreeNode, state: TreeIconState) => React.ReactNode
  /** Leaf icons by lowercase extension, such as { tsx: <FileCode /> }. */
  fileIcons?: TreeFileIconMap
  state?: "ready" | "loading" | "error"
  onRetry?: () => void
  labels?: Partial<TreeViewLabels>
  "aria-label"?: string
  className?: string
  classNames?: TreeViewClassNames
}

const defaultLabels: TreeViewLabels = {
  empty: "Nothing here yet.",
  loading: "Loading the tree",
  error: "The tree could not load.",
  retry: "Try again",
}

/** Minimum row pitch. The item sits 2px in from the top and the bottom. Prose labels wrap to two lines. */
const plainHeight = 40
const richHeight = 56

export function TreeView({
  nodes,
  defaultExpandedIds = [],
  expandedIds,
  onExpandedChange,
  onSelect,
  guides = "lines",
  toggle: toggleVariant = "chevron",
  checkable = false,
  checkedIds,
  defaultCheckedIds = [],
  onCheckedChange,
  renderIcon,
  fileIcons,
  state = "ready",
  onRetry,
  labels: labelOverrides,
  "aria-label": ariaLabel = "File tree",
  className,
  classNames,
}: TreeViewProps) {
  const reduced = useReducedMotionConfig() ?? false
  const uid = React.useId()
  const selectionLayoutId = `tree-selection-${uid}`
  const labels = { ...defaultLabels, ...labelOverrides }
  const [internalExpanded, setInternalExpanded] = React.useState(() => new Set(defaultExpandedIds))
  const [internalChecked, setInternalChecked] = React.useState(() => normalizeCheckedIds(nodes, defaultCheckedIds))
  const [focusedId, setFocusedId] = React.useState<string | null>(nodes[0]?.id ?? null)
  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [openedId, setOpenedId] = React.useState<string | null>(null)
  const [fromKeyboard, setFromKeyboard] = React.useState(false)
  const typing = React.useRef({ buffer: "", at: 0 })
  const refs = React.useRef(new Map<string, HTMLButtonElement>())
  const expanded = expandedIds ? new Set(expandedIds) : internalExpanded
  const checked = checkedIds ? normalizeCheckedIds(nodes, checkedIds) : internalChecked
  const checks = checkable ? getTreeCheckState(nodes, checked) : null
  const visible = flattenTree(nodes, expanded)
  const focusableId = visible.some(({ node }) => node.id === focusedId) ? focusedId : (visible[0]?.node.id ?? null)
  const openedIndex = visible.findIndex(({ node }) => node.id === openedId)
  const motionMode: TreeMotion = fromKeyboard ? "instant" : reduced ? "fade" : "full"

  function setExpanded(next: Set<string>) {
    if (!expandedIds) setInternalExpanded(next)
    onExpandedChange?.([...next])
  }

  function toggle(node: TreeNode) {
    if (!node.children?.length) return
    const next = new Set(expanded)
    if (next.has(node.id)) next.delete(node.id)
    else {
      next.add(node.id)
      setOpenedId(node.id)
    }
    setExpanded(next)
  }

  function focus(id: string) {
    setFocusedId(id)
    const row = refs.current.get(id)
    if (row) row.focus()
    else requestAnimationFrame(() => refs.current.get(id)?.focus())
  }

  function select(item: VisibleNode) {
    if (item.disabled) return
    setSelectedId(item.node.id)
    onSelect?.(item.node)
  }

  function check(item: VisibleNode) {
    if (!checkable || item.disabled) return
    const next = toggleTreeCheck(nodes, checked, item.node.id)
    const nowChecked = getTreeCheckState(nodes, next).get(item.node.id) !== "unchecked"
    if (!checkedIds) setInternalChecked(next)
    onCheckedChange?.(next, { id: item.node.id, node: item.node, checked: nowChecked })
  }

  function typeAhead(key: string, index: number, now: number) {
    typing.current.buffer = now - typing.current.at > 500 ? key : typing.current.buffer + key
    typing.current.at = now
    const ordered = [...visible.slice(index + 1), ...visible.slice(0, index + 1)]
    const match = ordered.find(({ node }) => node.label.toLocaleLowerCase().startsWith(typing.current.buffer.toLocaleLowerCase()))
    if (match) focus(match.node.id)
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, item: VisibleNode, index: number) {
    const { node } = item
    const key = event.key
    setFromKeyboard(true)
    if (key === "ArrowDown" || key === "ArrowUp" || key === "Home" || key === "End") {
      event.preventDefault()
      const target =
        key === "ArrowDown" ? Math.min(index + 1, visible.length - 1) : key === "ArrowUp" ? Math.max(index - 1, 0) : key === "Home" ? 0 : visible.length - 1
      focus(visible[target].node.id)
      return
    }
    if (key === "ArrowRight" && node.children?.length) {
      event.preventDefault()
      if (!expanded.has(node.id)) toggle(node)
      else if (visible[index + 1]?.parentId === node.id) focus(visible[index + 1].node.id)
      return
    }
    if (key === "ArrowLeft") {
      event.preventDefault()
      if (node.children?.length && expanded.has(node.id)) toggle(node)
      else if (item.parentId) focus(item.parentId)
      return
    }
    if (key === " " && checkable) {
      event.preventDefault()
      check(item)
      return
    }
    if (key === "Enter" || key === " ") {
      event.preventDefault()
      if (item.disabled) return
      select(item)
      if (node.children?.length) toggle(node)
      return
    }
    if (key === "*") {
      event.preventDefault()
      const next = new Set(expanded)
      visible.filter((row) => row.parentId === item.parentId && row.node.children?.length).forEach((row) => next.add(row.node.id))
      setExpanded(next)
      return
    }
    if (key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault()
      typeAhead(key, index, event.timeStamp)
    }
  }

  const rootClass = cn(
    "relative block w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-card p-2 text-foreground",
    className,
    classNames?.root,
  )

  if (state !== "ready" || visible.length === 0) {
    return <TreeViewStatus state={state === "ready" ? "empty" : state} labels={labels} ariaLabel={ariaLabel} onRetry={onRetry} className={rootClass} />
  }

  return (
    <div
      data-slot="tree-view"
      className={rootClass}
      role="tree"
      aria-label={ariaLabel}
      aria-multiselectable="false"
      onPointerDown={() => setFromKeyboard(false)}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {visible.map((item, index) => {
          const { node } = item
          const hasChildren = Boolean(node.children?.length)
          const isExpanded = hasChildren && expanded.has(node.id)
          const isSelected = selectedId === node.id
          const rich = Boolean(node.description || node.avatar)
          const height = rich ? richHeight : plainHeight
          const delay = openedIndex >= 0 && index > openedIndex ? Math.min(index - openedIndex - 1, 7) * motionPresets.stagger.item : 0
          const checkState = checks?.get(node.id) ?? "unchecked"
          const labelId = `${uid}-${encodeURIComponent(node.id)}-label`
          const descriptionId = node.description ? `${uid}-${encodeURIComponent(node.id)}-description` : undefined
          const fileLike = !hasChildren && !rich && fileExtension(node.label) !== ""
          const { head, tail } = fileLike ? splitTail(node.label) : { head: node.label, tail: "" }
          const full = motionMode === "full"
          return (
            <motion.div
              key={node.id}
              data-slot="tree-view-row"
              className={cn("relative min-w-0 py-0.5", classNames?.row)}
              style={{ minHeight: height }}
              layout={full ? "position" : false}
              initial={motionMode === "instant" ? false : { opacity: 0 }}
              animate={{ opacity: 1, transition: full ? { ...fadeIn, delay } : motionMode === "fade" ? fadeIn : still }}
              exit={{ opacity: 0, pointerEvents: "none", transition: motionMode === "instant" ? still : fadeOut }}
              transition={full ? { layout: motionPresets.spring.smooth } : still}
            >
              {guides === "lines" ? (
                <TreeGuidesLayer depth={item.depth} rails={item.rails} last={item.last} open={isExpanded} className={classNames?.guide} />
              ) : null}
              <button
                ref={(element) => {
                  if (element) refs.current.set(node.id, element)
                  else refs.current.delete(node.id)
                }}
                type="button"
                data-slot="tree-view-item"
                className={cn(
                  "relative flex w-full min-w-0 items-center gap-2 rounded-lg px-2.5 py-1.5 text-start text-sm text-muted-foreground outline-none",
                  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                  "hover:bg-muted hover:text-foreground",
                  isSelected && "text-foreground",
                  item.disabled && "cursor-not-allowed opacity-60 hover:bg-transparent hover:text-muted-foreground",
                  classNames?.item,
                )}
                style={{ minHeight: height - 4, paddingInlineStart: `calc(0.625rem + ${item.depth - 1} * 1.125rem)` }}
                role="treeitem"
                aria-level={item.depth}
                aria-posinset={item.position}
                aria-setsize={item.setSize}
                aria-expanded={hasChildren ? isExpanded : undefined}
                aria-selected={isSelected}
                aria-checked={checkable ? (checkState === "mixed" ? "mixed" : checkState === "checked") : undefined}
                aria-disabled={item.disabled || undefined}
                aria-labelledby={labelId}
                aria-describedby={descriptionId}
                tabIndex={focusableId === node.id ? 0 : -1}
                onFocus={() => setFocusedId(node.id)}
                onKeyDown={(event) => onKeyDown(event, item, index)}
                onClick={() => {
                  setFocusedId(node.id)
                  select(item)
                  if (hasChildren) toggle(node)
                }}
              >
                {isSelected ? (
                  <motion.span
                    aria-hidden="true"
                    layoutId={full ? selectionLayoutId : undefined}
                    className="absolute inset-0 z-0 rounded-lg bg-muted"
                    transition={full ? motionPresets.spring.morph : still}
                  />
                ) : null}
                {hasChildren ? <TreeToggleMark variant={toggleVariant} open={isExpanded} motionMode={motionMode} /> : <TreeToggleSpacer />}
                {checkable ? (
                  <TreeCheckMark
                    state={checkState}
                    disabled={item.disabled}
                    className={classNames?.check}
                    onToggle={() => {
                      setFromKeyboard(false)
                      setFocusedId(node.id)
                      check(item)
                    }}
                  />
                ) : null}
                <TreeNodeVisual
                  node={node}
                  state={{ expanded: isExpanded, selected: isSelected, hasChildren }}
                  motionMode={motionMode}
                  renderIcon={renderIcon}
                  fileIcons={fileIcons}
                  className={classNames?.icon}
                />
                <span className="relative z-10 flex min-w-0 flex-1 flex-col">
                  <span id={labelId} data-slot="tree-view-label" dir="auto" title={node.label} className={cn("flex min-w-0 max-w-full self-start", rich && "font-medium text-foreground", classNames?.label)}>
                    <span className={fileLike ? "min-w-0 truncate whitespace-pre" : "line-clamp-2 min-w-0 [overflow-wrap:anywhere]"}>{head}</span>
                    {tail ? <span className="shrink-0 whitespace-pre">{tail}</span> : null}
                  </span>
                  {node.description ? (
                    <span id={descriptionId} data-slot="tree-view-description" dir="auto" title={node.description} className={cn("min-w-0 max-w-full self-start truncate text-xs text-muted-foreground", classNames?.description)}>
                      {node.description}
                    </span>
                  ) : null}
                </span>
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
