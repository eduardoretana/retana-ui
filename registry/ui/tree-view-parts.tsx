"use client"

/**
 * Row parts for tree-view: guides, toggle, tri-state mark, and the node
 * visual. Clean-room work. The idea of guides, plus and minus toggles,
 * check nodes, file-type icons, and person nodes comes from the public
 * shadcn/studio File Tree docs; no code, class names, or assets were copied.
 */

import * as React from "react"
import { Check, ChevronRight, File, Folder, FolderOpen, Minus, Plus, User } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { motionPresets } from "@/registry/retana/lib/motion"
import { fileExtension, initialsOf, type TreeCheckState, type TreeNode } from "@/registry/retana/lib/tree-view-model"

/** full: transform and opacity. fade: opacity only (reduced motion). instant: keyboard. */
export type TreeMotion = "full" | "fade" | "instant"
export type TreeGuides = "lines" | "none"
export type TreeToggle = "chevron" | "plus-minus"
export type TreeIconState = { expanded: boolean; selected: boolean; hasChildren: boolean }
export type TreeFileIconMap = Record<string, React.ReactNode>
export type TreeViewLabels = { empty: string; loading: string; error: string; retry: string }

export const still = { duration: 0 } as const
export const fadeIn = { duration: motionPresets.duration.fast, ease: [...motionPresets.ease.enter] } as const
export const fadeOut = { duration: motionPresets.duration.instant, ease: [...motionPresets.ease.exit] } as const
const blur = (px: number) => `blur(${px}px)`

/** Inline offset of the toggle center at a given level. */
export const railOffset = (level: number) => `calc(1.0625rem + ${level - 1} * 1.125rem)`

/**
 * Elbow guides: a rail for every ancestor that still has rows below, an
 * elbow into this row, and a stub under an open branch toggle.
 */
export function TreeGuidesLayer({
  depth,
  rails,
  last,
  open,
  className,
}: {
  depth: number
  rails: boolean[]
  last: boolean
  open: boolean
  className?: string
}) {
  const line = cn("pointer-events-none absolute z-10 bg-border", className)
  return (
    <>
      {Array.from({ length: Math.max(depth - 1, 0) }, (_, index) => {
        const column = index + 1
        const own = column === depth - 1
        const continues = own ? !last : rails[column]
        if (!own && !continues) return null
        return (
          <React.Fragment key={column}>
            <span
              aria-hidden="true"
              data-slot="tree-view-guide"
              className={cn(line, "top-0 w-px", own && !continues ? "h-1/2" : "bottom-0")}
              style={{ insetInlineStart: railOffset(column) }}
            />
            {own ? <span aria-hidden="true" className={cn(line, "top-1/2 h-px w-2")} style={{ insetInlineStart: railOffset(column) }} /> : null}
          </React.Fragment>
        )
      })}
      {open ? (
        <span
          aria-hidden="true"
          data-slot="tree-view-guide-stub"
          className={cn(line, "top-[calc(50%+0.5rem)] bottom-0 w-px")}
          style={{ insetInlineStart: railOffset(depth) }}
        />
      ) : null}
    </>
  )
}

export function TreeToggleMark({ variant, open, motionMode }: { variant: TreeToggle; open: boolean; motionMode: TreeMotion }) {
  if (variant === "plus-minus") {
    return (
      <span
        data-slot="tree-view-toggle"
        data-variant="plus-minus"
        data-state={open ? "open" : "closed"}
        className="relative z-10 grid size-3.5 shrink-0 place-items-center rounded-[3px] border border-border bg-card text-foreground"
        aria-hidden="true"
      >
        {open ? <Minus size={10} strokeWidth={2.2} /> : <Plus size={10} strokeWidth={2.2} />}
      </span>
    )
  }
  return (
    <span
      data-slot="tree-view-toggle"
      data-variant="chevron"
      data-state={open ? "open" : "closed"}
      className="relative z-10 grid h-4 w-3.5 shrink-0 place-items-center text-muted-foreground rtl:-scale-x-100"
      aria-hidden="true"
    >
      <motion.span
        className="grid place-items-center"
        initial={false}
        animate={{ transform: open ? "rotate(90deg)" : "rotate(0deg)" }}
        transition={motionMode === "full" ? motionPresets.spring.snappy : still}
      >
        <ChevronRight size={14} strokeWidth={1.9} />
      </motion.span>
    </span>
  )
}

/** Toggle column for a leaf, so labels stay aligned. */
export function TreeToggleSpacer() {
  return <span className="relative z-10 h-4 w-3.5 shrink-0" aria-hidden="true" />
}

export function TreeCheckMark({
  state,
  disabled,
  onToggle,
  className,
}: {
  state: TreeCheckState
  disabled: boolean
  onToggle: () => void
  className?: string
}) {
  return (
    <span
      data-slot="tree-view-check"
      data-state={state}
      aria-hidden="true"
      className={cn("relative z-10 -mx-1 grid size-6 shrink-0 place-items-center", disabled ? "cursor-not-allowed" : "cursor-pointer")}
      onClick={(event) => {
        event.stopPropagation()
        if (!disabled) onToggle()
      }}
    >
      <span
        className={cn(
          "grid size-4 place-items-center rounded-[4px] border border-muted-foreground bg-background text-primary-foreground dark:bg-input/30",
          state !== "unchecked" && "border-primary bg-primary dark:bg-primary",
          className,
        )}
      >
        {state === "checked" ? <Check size={12} strokeWidth={3} /> : state === "mixed" ? <Minus size={12} strokeWidth={3} /> : null}
      </span>
    </span>
  )
}

function fileTone(label: string) {
  const ext = fileExtension(label)
  if (ext === "tsx" || ext === "ts") return "text-primary"
  if (ext === "css") return "text-chart-2"
  if (ext === "md" || ext === "mdx") return "text-chart-3"
  if (ext === "json") return "text-chart-4"
  return "text-muted-foreground"
}

function FolderIcon({ open, motionMode }: { open: boolean; motionMode: TreeMotion }) {
  const full = motionMode === "full"
  return (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.span
        key={open ? "open" : "closed"}
        className="absolute inset-0 grid place-items-center"
        initial={motionMode === "instant" ? false : full ? { opacity: 0, transform: "scale(0.6)", filter: blur(motionPresets.blur.subtle) } : { opacity: 0 }}
        animate={{ opacity: 1, transform: "scale(1)", filter: blur(0) }}
        exit={full ? { opacity: 0, transform: "scale(0.6)", filter: blur(motionPresets.blur.subtle), transition: fadeOut } : { opacity: 0, transition: motionMode === "fade" ? fadeOut : still }}
        transition={full ? { ...motionPresets.spring.snappy, opacity: fadeIn, filter: fadeIn } : motionMode === "fade" ? fadeIn : still}
      >
        {open ? <FolderOpen size={16} strokeWidth={1.7} /> : <Folder size={16} strokeWidth={1.7} />}
      </motion.span>
    </AnimatePresence>
  )
}

export function TreeNodeVisual({
  node,
  state,
  motionMode,
  renderIcon,
  fileIcons,
  className,
}: {
  node: TreeNode
  state: TreeIconState
  motionMode: TreeMotion
  renderIcon?: (node: TreeNode, state: TreeIconState) => React.ReactNode
  fileIcons?: TreeFileIconMap
  className?: string
}) {
  if (node.avatar) {
    const initials = node.avatar.initials ?? initialsOf(node.label)
    return (
      <Avatar data-slot="tree-view-avatar" className="relative z-10" aria-hidden="true">
        {node.avatar.src ? <AvatarImage src={node.avatar.src} alt="" /> : null}
        <AvatarFallback className="text-xs font-medium text-foreground">{initials || <User size={16} strokeWidth={1.7} />}</AvatarFallback>
      </Avatar>
    )
  }
  const custom = renderIcon?.(node, state)
  if (custom === null) return null
  const mapped = state.hasChildren ? undefined : fileIcons?.[fileExtension(node.label)]
  const content =
    custom ?? node.icon ?? mapped ?? (state.hasChildren ? <FolderIcon open={state.expanded} motionMode={motionMode} /> : <File size={16} strokeWidth={1.7} />)
  const themed = custom == null && node.icon == null && mapped == null
  return (
    <span
      data-slot="tree-view-icon"
      className={cn(
        "relative z-10 grid size-4 shrink-0 place-items-center text-muted-foreground",
        themed && (state.hasChildren ? "text-foreground" : fileTone(node.label)),
        className,
      )}
      aria-hidden="true"
    >
      {content}
    </span>
  )
}

/** Empty, loading, and error frames. Only loading keeps the tree role, marked busy. */
export function TreeViewStatus({
  state,
  labels,
  ariaLabel,
  onRetry,
  className,
}: {
  state: "empty" | "loading" | "error"
  labels: TreeViewLabels
  ariaLabel: string
  onRetry?: () => void
  className: string
}) {
  if (state === "loading") {
    return (
      <div data-slot="tree-view" data-state="loading" className={className} role="tree" aria-label={ariaLabel} aria-busy="true">
        <span className="sr-only">{labels.loading}</span>
        {[0.62, 0.48, 0.7, 0.4].map((width, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="flex h-10 items-center gap-2 px-2.5"
            style={{ paddingInlineStart: `calc(0.625rem + ${index % 2} * 1.125rem)` }}
          >
            <Skeleton className="size-4 shrink-0" />
            <Skeleton className="h-3" style={{ width: `${width * 100}%` }} />
          </div>
        ))}
      </div>
    )
  }
  if (state === "error") {
    return (
      <div data-slot="tree-view" data-state="error" className={className}>
        <div role="alert" className="flex flex-col items-start gap-2 px-2.5 py-3 text-sm text-muted-foreground">
          <p className="text-pretty">{labels.error}</p>
          {onRetry ? (
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              {labels.retry}
            </Button>
          ) : null}
        </div>
      </div>
    )
  }
  return (
    <div data-slot="tree-view" data-state="empty" className={className}>
      <p className="px-2.5 py-3 text-sm text-pretty text-muted-foreground">{labels.empty}</p>
    </div>
  )
}
