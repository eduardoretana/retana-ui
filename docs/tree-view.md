# tree-view

A file tree, a permission tree, or an org chart from the same piece. The host
owns the data, the open branches, and the checked ids.

## Checks

- `checkedIds` holds leaf ids. A branch id in the input stands for all of its
  leaves, so `defaultCheckedIds={["ventas"]}` turns on every Ventas permission.
- A parent is checked when every leaf below it is on, unchecked when none is,
  and mixed otherwise. The treeitem gets `aria-checked="mixed"`.
- Toggling a parent fills its enabled leaves, or clears them when they are all
  on already. Disabled leaves keep the value the host gave them.
- `onCheckedChange(ids, { id, node, checked })` fires on Space or a click on the
  box. With `checkedIds` the tree waits for the host to pass the new ids.
- `getTreeCheckState` and `toggleTreeCheck` are the same model as pure
  functions, so the server can check a save with the same rules.

## Keyboard

Arrows move and open, Home and End jump, Enter selects, Space checks when
`checkable` is on, letters jump by name, and `*` opens every sibling branch.
Keyboard actions do not animate.

## Icons and people

`renderIcon` comes first, then `node.icon`, then `fileIcons` by lowercase
extension, then the folder or file icon. Return `null` from `renderIcon` to
hide the icon column, as a permission tree usually wants. A node with
`avatar` shows the avatar, with initials from the first and last word that
start with a letter, and `description` becomes its accessible description.

## Labels

File names truncate in the middle so the extension stays visible; the full
name is in the `title`. Other labels wrap to two lines. Descriptions truncate
at the end.
