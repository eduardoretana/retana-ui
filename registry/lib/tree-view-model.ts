/**
 * Pure model for tree-view: visible rows, tri-state checks, file
 * extensions, and initials. No React, no DOM, no theme.
 */

import type * as React from "react"

export type TreeNodeAvatar = {
  /** Image URL. Initials show while it loads or when it fails. */
  src?: string
  /** Overrides the initials taken from the label. */
  initials?: string
}

export type TreeNode = {
  id: string
  label: string
  children?: TreeNode[]
  icon?: React.ReactNode
  /** Second line under the label, such as a role. */
  description?: string
  /** Shows an avatar instead of the folder or file icon. */
  avatar?: TreeNodeAvatar
  /** Focusable, but it cannot be selected or checked. Children inherit it. */
  disabled?: boolean
}

export type TreeCheckState = "checked" | "unchecked" | "mixed"

export type VisibleNode = {
  node: TreeNode
  depth: number
  parentId?: string
  position: number
  setSize: number
  disabled: boolean
  /** One flag per ancestor level: true when that ancestor has a later sibling. */
  rails: boolean[]
  last: boolean
}

export function flattenTree(
  nodes: TreeNode[],
  expanded: ReadonlySet<string>,
  depth = 1,
  parentId?: string,
  inherited = false,
  rails: boolean[] = [],
): VisibleNode[] {
  return nodes.flatMap((node, index) => {
    const disabled = inherited || Boolean(node.disabled)
    const last = index === nodes.length - 1
    const row: VisibleNode = { node, depth, parentId, position: index + 1, setSize: nodes.length, disabled, rails, last }
    const open = node.children?.length && expanded.has(node.id)
    return [row, ...(open ? flattenTree(node.children!, expanded, depth + 1, node.id, disabled, [...rails, !last]) : [])]
  })
}

function walk(nodes: TreeNode[], visit: (node: TreeNode, disabled: boolean) => void, inherited = false) {
  for (const node of nodes) {
    const disabled = inherited || Boolean(node.disabled)
    visit(node, disabled)
    if (node.children?.length) walk(node.children, visit, disabled)
  }
}

export function findTreeNode(nodes: TreeNode[], id: string): TreeNode | undefined {
  let found: TreeNode | undefined
  walk(nodes, (node) => {
    if (!found && node.id === id) found = node
  })
  return found
}

function leavesOf(node: TreeNode, inherited: boolean, out: { id: string; disabled: boolean }[] = []) {
  const disabled = inherited || Boolean(node.disabled)
  if (!node.children?.length) out.push({ id: node.id, disabled })
  else for (const child of node.children) leavesOf(child, disabled, out)
  return out
}

function isDisabled(nodes: TreeNode[], id: string) {
  let disabled = false
  walk(nodes, (node, off) => {
    if (node.id === id) disabled = off
  })
  return disabled
}

/** Leaf ids only. A branch id in the input stands for all of its leaves. */
export function normalizeCheckedIds(nodes: TreeNode[], ids: readonly string[]): string[] {
  const wanted = new Set(ids)
  const out = new Set<string>()
  walk(nodes, (node) => {
    if (!wanted.has(node.id)) return
    for (const leaf of leavesOf(node, false)) out.add(leaf.id)
  })
  return [...out]
}

/** Checked, unchecked, or mixed for every node, from the checked leaves. */
export function getTreeCheckState(nodes: TreeNode[], checkedIds: readonly string[]): Map<string, TreeCheckState> {
  const checked = new Set(normalizeCheckedIds(nodes, checkedIds))
  const states = new Map<string, TreeCheckState>()
  const visit = (node: TreeNode): TreeCheckState => {
    if (!node.children?.length) {
      const state = checked.has(node.id) ? "checked" : "unchecked"
      states.set(node.id, state)
      return state
    }
    const children = node.children.map(visit)
    const state = children.every((value) => value === "checked")
      ? "checked"
      : children.every((value) => value === "unchecked")
        ? "unchecked"
        : "mixed"
    states.set(node.id, state)
    return state
  }
  nodes.forEach(visit)
  return states
}

/**
 * Next checked leaf ids after the reader toggles one node. When every
 * enabled leaf under it is checked they clear; otherwise they fill.
 * Disabled leaves keep the value the host gave them.
 */
export function toggleTreeCheck(nodes: TreeNode[], checkedIds: readonly string[], id: string): string[] {
  const node = findTreeNode(nodes, id)
  const current = normalizeCheckedIds(nodes, checkedIds)
  if (!node || isDisabled(nodes, id)) return current
  const next = new Set(current)
  const enabled = leavesOf(node, false).filter((leaf) => !leaf.disabled)
  const fill = !enabled.every((leaf) => next.has(leaf.id))
  for (const leaf of enabled) {
    if (fill) next.add(leaf.id)
    else next.delete(leaf.id)
  }
  return [...next]
}

/** Lowercase extension without the dot, or "" for folders and dotless names. */
export function fileExtension(label: string) {
  const dot = label.lastIndexOf(".")
  return dot > 0 && dot < label.length - 1 ? label.slice(dot + 1).toLowerCase() : ""
}

const SUFFIXES = new Set(["jr", "jr.", "sr", "sr.", "ii", "iii", "iv"])

function firstGrapheme(word: string) {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segment = new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(word)[Symbol.iterator]().next()
    return segment.done ? "" : segment.value.segment
  }
  return Array.from(word)[0] ?? ""
}

/** First and last word that start with a letter, by grapheme, skipping suffixes such as Jr. or III. */
export function initialsOf(name: string) {
  const words = name
    .split(/\s+/)
    .filter((word) => /^\p{L}/u.test(word))
    .filter((word, index) => index === 0 || !SUFFIXES.has(word.toLowerCase()))
  if (words.length === 0) return ""
  const picks = words.length === 1 ? [words[0]] : [words[0], words[words.length - 1]]
  return picks.map((word) => firstGrapheme(word).toLocaleUpperCase()).join("")
}

/** Splits a long leaf label so its last characters stay visible when it truncates. */
export function splitTail(label: string, keep = 8) {
  const chars = Array.from(label)
  if (chars.length <= 24) return { head: label, tail: "" }
  return { head: chars.slice(0, -keep).join(""), tail: chars.slice(-keep).join("") }
}
