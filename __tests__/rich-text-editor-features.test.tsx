import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import * as rte from "@/registry/ui/rich-text-editor"
import { htmlToMarkdown, markdownToHtml, RichTextEditor, sanitizeHtml } from "@/registry/ui/rich-text-editor"

/* Options and labels are new in this change; the casts keep the red commit runnable against CPL. */
const toHtml = markdownToHtml as (markdown: string, options?: Record<string, unknown>) => string
const clean = sanitizeHtml as (html: string, options?: Record<string, unknown>) => string
const Editor = RichTextEditor as unknown as (props: Record<string, unknown>) => React.JSX.Element
const labelsEs = (rte as Record<string, unknown>).richTextEditorLabelsEs

const MD = "# Lote\n\n- [ ] bisque\n- [x] glaze\n\n```ts\nconst cone = 6\n```\n\nA **b** and `c`."

function caretIn(node: Node, offset = 0) {
  const range = document.createRange()
  range.setStart(node, offset)
  range.collapse(true)
  const selection = window.getSelection()!
  selection.removeAllRanges()
  selection.addRange(range)
}

function selectAll(node: Node) {
  const range = document.createRange()
  range.selectNodeContents(node)
  const selection = window.getSelection()!
  selection.removeAllRanges()
  selection.addRange(range)
  document.dispatchEvent(new Event("selectionchange"))
}

afterEach(() => { vi.restoreAllMocks() })

describe("RichTextEditor features", () => {
  it("RTE-COMPAT-DEFAULT: without options the converters keep the CPL output byte for byte", () => {
    const html = markdownToHtml(MD)
    expect(html).toBe("<h1>Lote</h1><ul><li>[ ] bisque</li><li>[x] glaze</li></ul><pre>const cone = 6</pre><p>A <strong>b</strong> and <code>c</code>.</p>")
    expect(htmlToMarkdown(html)).toBe("# Lote\n\n- [ ] bisque\n- [x] glaze\n\n```\nconst cone = 6\n```\n\nA **b** and `c`.")
    expect(sanitizeHtml('<ul><li><input type="checkbox" checked> uno</li></ul><pre data-language="css"><code class="language-css">a{}</code></pre>')).toBe("<ul><li> uno</li></ul><pre>a{}</pre>")
  })

  it("RTE-TASK-MD: GFM task items round-trip through HTML", () => {
    const html = toHtml("- [ ] bisque\n- [x] glaze\n  - [ ] cone 6", { tasks: true })
    expect(html).toContain('<li data-checked="false">bisque</li>')
    expect(html).toContain('<li data-checked="true">glaze<ul data-type="tasks"><li data-checked="false">cone 6</li></ul></li>')
    expect(html.startsWith('<ul data-type="tasks">')).toBe(true)
    expect(htmlToMarkdown(html)).toBe("- [ ] bisque\n- [x] glaze\n  - [ ] cone 6")
  })

  it("RTE-TASK-PASTE: pasted checkboxes become task items and the input is dropped", () => {
    const html = clean('<ul><li><input type="checkbox" checked> uno</li><li class="task-list-item"><input type="checkbox"> dos</li></ul>', { tasks: true })
    expect(html).toBe('<ul data-type="tasks"><li data-checked="true">uno</li><li data-checked="false">dos</li></ul>')
  })

  it("RTE-TASK-KBD: a task is a named checkbox and Mod+Enter toggles it", () => {
    const onChange = vi.fn()
    render(<Editor aria-label="Nota" features={{ tasks: true }} defaultMarkdown="- [ ] comprar arcilla" onChange={onChange} />)
    const editor = screen.getByRole("textbox", { name: "Nota" })
    const item = within(editor).getByRole("checkbox", { name: "comprar arcilla" })
    expect(item).toHaveAttribute("aria-checked", "false")
    editor.focus()
    caretIn(item.firstChild!, 3)
    fireEvent.keyDown(editor, { key: "Enter", ctrlKey: true })
    expect(item).toHaveAttribute("aria-checked", "true")
    expect(onChange.mock.calls.at(-1)?.[0].markdown).toBe("- [x] comprar arcilla")
    expect(onChange.mock.calls.at(-1)?.[0].html).not.toContain("role=")
  })

  it("RTE-TASK-KBD: typing [ ] and a space at the start of a line makes a task", () => {
    const onChange = vi.fn()
    render(<Editor aria-label="Nota" features={{ tasks: true }} onChange={onChange} />)
    const editor = screen.getByRole("textbox", { name: "Nota" })
    editor.focus()
    const paragraph = editor.querySelector("p")!
    paragraph.textContent = "[ ] "
    caretIn(paragraph.firstChild!, 4)
    editor.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: " " }))
    expect(editor.querySelector('ul[data-type="tasks"] > li[data-checked="false"]')).toBeInTheDocument()
  })

  it("RTE-CODE-LANG: a fence keeps its language and the block offers a named language select", () => {
    const html = toHtml("```ts\nconst cone = 6\n```", { languages: true })
    expect(html).toBe('<pre data-language="ts">const cone = 6</pre>')
    expect(htmlToMarkdown(html)).toBe("```ts\nconst cone = 6\n```")
    const onChange = vi.fn()
    render(<Editor aria-label="Nota" features={{ code: {} }} defaultMarkdown={"```ts\nconst cone = 6\n```"} onChange={onChange} />)
    const select = screen.getByRole("combobox", { name: "Code language" }) as HTMLSelectElement
    expect(select.value).toBe("ts")
    fireEvent.change(select, { target: { value: "css" } })
    expect(onChange.mock.calls.at(-1)?.[0].markdown).toBe("```css\nconst cone = 6\n```")
  })

  it("RTE-CODE-COPY: the copy button copies the code and says so", async () => {
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
    render(<Editor aria-label="Nota" features={{ code: {} }} defaultMarkdown={"```\nbisque 04\n```"} />)
    fireEvent.click(screen.getByRole("button", { name: "Copy code" }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("bisque 04"))
    expect(await screen.findByText("Copied")).toBeInTheDocument()
  })

  it("RTE-COUNT: the footer counts words and characters and the value carries them", () => {
    const onChange = vi.fn()
    const { container } = render(<Editor aria-label="Nota" features={{ count: { max: 20 } }} defaultMarkdown="uno dos tres" onChange={onChange} />)
    const footer = container.querySelector('[data-slot="rich-text-editor-footer"]') as HTMLElement
    expect(footer).toBeInTheDocument()
    expect(footer).toHaveTextContent("3 words")
    expect(footer).toHaveTextContent("12 characters")
    expect(onChange.mock.calls.at(-1)?.[0].counts).toEqual({ words: 3, characters: 12 })
  })

  it("RTE-COMPACT-SUBMIT: the compact variant submits on Mod+Enter and offers no headings", async () => {
    const onSubmit = vi.fn()
    render(<Editor aria-label="Respuesta" variant="compact" defaultMarkdown="hola" onSubmit={onSubmit} />)
    const editor = screen.getByRole("textbox", { name: "Respuesta" })
    editor.focus()
    caretIn(editor.querySelector("p")!.firstChild!, 4)
    expect(fireEvent.keyDown(editor, { key: "Enter", metaKey: true })).toBe(false)
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit.mock.calls[0][0].markdown).toBe("hola")
    const paragraph = editor.querySelector("p")!
    paragraph.textContent = "hola /"
    caretIn(paragraph.firstChild!, 6)
    editor.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: "/" }))
    const list = await screen.findByRole("listbox")
    expect(within(list).queryByRole("option", { name: /Heading 1/ })).toBeNull()
    expect(within(list).getByRole("option", { name: /Quote/ })).toBeInTheDocument()
  })

  it("RTE-KBD-LI-NOOP: Tab on a first list item that cannot indent leaves the editor", () => {
    render(<Editor aria-label="Nota" defaultMarkdown={"- uno\n- dos"} />)
    const editor = screen.getByRole("textbox", { name: "Nota" })
    editor.focus()
    const [first, second] = Array.from(editor.querySelectorAll("li"))
    caretIn(first.firstChild!, 1)
    expect(fireEvent.keyDown(editor, { key: "Tab" })).toBe(true)
    caretIn(second.firstChild!, 1)
    expect(fireEvent.keyDown(editor, { key: "Tab" })).toBe(false)
    expect(editor.querySelector("li ul li")).toHaveTextContent("dos")
  })

  it("RTE-KBD-ESC-TAB: after Escape, Tab in a code block moves focus instead of inserting spaces", () => {
    render(<Editor aria-label="Nota" defaultMarkdown={"```\nx\n```"} />)
    const editor = screen.getByRole("textbox", { name: "Nota" })
    editor.focus()
    caretIn(editor.querySelector("pre")!.firstChild!, 1)
    expect(fireEvent.keyDown(editor, { key: "Tab" })).toBe(false)
    fireEvent.keyDown(editor, { key: "Escape" })
    expect(fireEvent.keyDown(editor, { key: "Tab" })).toBe(true)
  })

  it("RTE-LABELS-ES: the es-MX label set names the toolbar and its buttons", async () => {
    expect(labelsEs).toBeTruthy()
    render(<Editor aria-label="Nota" labels={labelsEs} defaultMarkdown="gres" />)
    const editor = screen.getByRole("textbox", { name: "Nota" })
    selectAll(editor.querySelector("p")!)
    expect(await screen.findByRole("toolbar", { name: "Formato" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Negrita" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Cursiva" })).toBeInTheDocument()
  })

  it("RTE-LABELS-ES: the slash menu and the code chrome speak es-MX", async () => {
    render(<Editor aria-label="Nota" labels={labelsEs} features={{ tasks: true, code: {} }} defaultMarkdown={"```\nx\n```\n\nhola"} />)
    expect(screen.getByRole("button", { name: "Copiar código" })).toBeInTheDocument()
    expect(screen.getByRole("combobox", { name: "Lenguaje del código" })).toBeInTheDocument()
    const editor = screen.getByRole("textbox", { name: "Nota" })
    editor.focus()
    const paragraph = editor.querySelector("p")!
    paragraph.textContent = "/"
    caretIn(paragraph.firstChild!, 1)
    editor.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: "/" }))
    const list = await screen.findByRole("listbox", { name: "Bloques" })
    expect(within(list).getByRole("option", { name: /Lista de tareas/ })).toBeInTheDocument()
    const user = userEvent.setup()
    await user.click(within(list).getByRole("option", { name: /Lista de tareas/ }))
    expect(editor.querySelector("li[data-checked]")).toBeInTheDocument()
  })
})
