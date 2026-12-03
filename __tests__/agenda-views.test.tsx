import { act, fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Agenda } from "@/registry/blocks/agenda"
import { resourceInitials } from "@/registry/ui/agenda-views"
import {
  AGENDA_VIEWS,
  agendaLabels,
  agendaLabelsEn,
  densityLevel,
  eventCountsByDate,
  eventDates,
  formatAgendaDay,
  formatRangeLabel,
  groupEventsByDay,
  isAgendaView,
  isTypingTarget,
  matchesResources,
  nextEventDate,
  shiftAnchor,
  viewForShortcut,
  visibleDates,
  type AgendaEvent,
  type AgendaResource,
} from "@/registry/lib/agenda"

const MX = "America/Mexico_City"
const now = "2026-04-08T16:28:00.000Z"

/** Local wall clock in Mexico City (UTC-6 in 2026, no DST). */
function mx(day: number, hour: number, minute = 0, month = 4) {
  return new Date(Date.UTC(2026, month - 1, day, hour + 6, minute)).toISOString()
}

const events: AgendaEvent[] = [
  {
    id: "revision",
    title: "Revisión de planos",
    startsAt: mx(8, 11),
    endsAt: mx(8, 12),
    categoryId: "obra",
    resourceIds: ["sala-a"],
    participants: [{ id: "nuria", name: "Nuria Sol", status: "confirmed" }],
  },
  {
    id: "temprano",
    title: "Café con proveedor",
    startsAt: mx(8, 8, 30),
    endsAt: mx(8, 9),
    categoryId: "ventas",
    participants: [{ id: "teo", name: "Teo Bruma", status: "pending" }],
  },
  {
    id: "feria",
    title: "Feria de proveedores",
    startsAt: mx(9, 0),
    endsAt: mx(11, 0),
    allDay: true,
    categoryId: "ventas",
    resourceIds: ["sala-b"],
  },
  {
    id: "noche",
    title: "Corte de caja",
    startsAt: mx(14, 23, 30),
    endsAt: mx(15, 0, 30),
    categoryId: "obra",
    participants: [{ id: "nuria", name: "Nuria Sol", status: "confirmed" }],
  },
  {
    id: "mayo",
    title: "Entrega a cliente",
    startsAt: mx(20, 10, 0, 5),
    endsAt: mx(20, 11, 0, 5),
    categoryId: "obra",
  },
]

const resources: AgendaResource[] = [
  { id: "nuria", name: "Nuria Sol", kind: "persona" },
  { id: "teo", name: "Teo Bruma", kind: "persona" },
  { id: "sala-a", name: "Sala Norte", kind: "sala" },
  { id: "sala-b", name: "Patio de carga", kind: "recurso" },
]

describe("agenda views: model", () => {
  it("AV-VIEWS adds agenda and year after the original three", () => {
    expect(AGENDA_VIEWS).toEqual(["day", "week", "month", "agenda", "year"])
    expect(isAgendaView("agenda")).toBe(true)
    expect(isAgendaView("year")).toBe(true)
    expect(isAgendaView("quarter")).toBe(false)
  })

  it("AV-DATES spans every calendar day an event touches, end exclusive", () => {
    expect(eventDates(events[2]!, MX)).toEqual(["2026-04-09", "2026-04-10"])
    expect(eventDates(events[3]!, MX)).toEqual(["2026-04-14", "2026-04-15"])
    expect(eventDates({ ...events[0]!, endsAt: events[0]!.startsAt }, MX)).toEqual([])
  })

  it("AV-GROUP groups by day, sorts all-day first then by start, and skips empty days", () => {
    const dates = visibleDates("agenda", "2026-04-08", 1, 10)
    expect(dates[0]).toBe("2026-04-08")
    expect(dates).toHaveLength(10)
    const groups = groupEventsByDay(events, dates, MX)
    expect(groups.map((group) => group.date)).toEqual(["2026-04-08", "2026-04-09", "2026-04-10", "2026-04-14", "2026-04-15"])
    expect(groups[0]!.items.map((item) => item.event.id)).toEqual(["temprano", "revision"])
    expect(groups[1]!.items[0]).toMatchObject({ continuesBefore: false, continuesAfter: true })
    expect(groups[2]!.items[0]).toMatchObject({ continuesBefore: true, continuesAfter: false })
  })

  it("AV-RANGE shifts and labels the agenda window and the year", () => {
    expect(shiftAnchor("agenda", "2026-04-08", 1, 1, 30)).toBe("2026-05-08")
    expect(shiftAnchor("agenda", "2026-04-08", -1, 1, 7)).toBe("2026-04-01")
    expect(shiftAnchor("year", "2026-04-08", 1)).toBe("2027-04-08")
    expect(shiftAnchor("year", "2028-02-29", -1)).toBe("2027-02-28")
    expect(formatRangeLabel("year", "2026-04-08", "es-MX")).toBe("2026")
    expect(formatRangeLabel("agenda", "2026-04-08", "es-MX", 1, 7)).toMatch(/8.*14.*abr.*2026/)
    expect(visibleDates("year", "2026-04-08")).toHaveLength(365)
    expect(visibleDates("year", "2028-01-10")).toHaveLength(366)
  })

  it("AV-DENSITY counts per day and maps counts to four levels", () => {
    const counts = eventCountsByDate(events, MX)
    expect(counts.get("2026-04-08")).toBe(2)
    expect(counts.get("2026-04-09")).toBe(1)
    expect(counts.get("2026-04-15")).toBe(1)
    expect(counts.get("2026-04-12")).toBeUndefined()
    expect([0, 1, 2, 3, 4, 9].map((count) => densityLevel(count))).toEqual([0, 1, 2, 2, 3, 3])
    expect([0, 2, 3, 6, 7].map((count) => densityLevel(count, [2, 6]))).toEqual([0, 1, 2, 2, 3])
  })

  it("AV-HEADING formats the day heading per locale", () => {
    expect(formatAgendaDay("2026-07-15", "es-MX", agendaLabels).toLowerCase()).toBe("15 jul, miércoles")
    expect(formatAgendaDay("2026-07-15", "en-US", agendaLabelsEn)).toBe("Wednesday, Jul 15")
  })

  it("AV-NEXT finds the first event day after a date", () => {
    expect(nextEventDate(events, "2026-04-16", MX)).toBe("2026-05-20")
    expect(nextEventDate(events, "2026-05-21", MX)).toBeNull()
  })

  it("AV-KEYS maps letters to views and ignores modifiers, typing targets and disabled views", () => {
    const keys = agendaLabels.viewShortcuts
    const base = { altKey: false, ctrlKey: false, metaKey: false, shiftKey: false, target: document.body }
    const views = AGENDA_VIEWS
    expect(viewForShortcut({ ...base, key: "d" }, keys, views)).toBe("day")
    expect(viewForShortcut({ ...base, key: "s" }, keys, views)).toBe("week")
    expect(viewForShortcut({ ...base, key: "m" }, keys, views)).toBe("month")
    expect(viewForShortcut({ ...base, key: "l" }, keys, views)).toBe("agenda")
    expect(viewForShortcut({ ...base, key: "a" }, keys, views)).toBe("year")
    expect(viewForShortcut({ ...base, key: "M" }, keys, views)).toBe("month")
    expect(viewForShortcut({ ...base, key: "y" }, agendaLabelsEn.viewShortcuts, views)).toBe("year")
    expect(viewForShortcut({ ...base, key: "a" }, agendaLabelsEn.viewShortcuts, views)).toBe("agenda")
    expect(viewForShortcut({ ...base, key: "w" }, agendaLabelsEn.viewShortcuts, views)).toBe("week")
    for (const modifier of ["altKey", "ctrlKey", "metaKey", "shiftKey"] as const) {
      expect(viewForShortcut({ ...base, key: "m", [modifier]: true }, keys, views)).toBeNull()
    }
    expect(viewForShortcut({ ...base, key: "m", isComposing: true }, keys, views)).toBeNull()
    expect(viewForShortcut({ ...base, key: "m", repeat: true }, keys, views)).toBeNull()
    expect(viewForShortcut({ ...base, key: "a" }, keys, ["day", "week", "month"])).toBeNull()
    expect(viewForShortcut({ ...base, key: "x" }, keys, views)).toBeNull()

    const input = document.createElement("input")
    const textarea = document.createElement("textarea")
    const editable = document.createElement("div")
    editable.setAttribute("contenteditable", "true")
    const inner = document.createElement("span")
    editable.appendChild(inner)
    const select = document.createElement("select")
    const checkbox = document.createElement("input")
    checkbox.type = "checkbox"
    document.body.append(input, textarea, editable, select, checkbox)
    expect(isTypingTarget(input)).toBe(true)
    expect(isTypingTarget(textarea)).toBe(true)
    expect(isTypingTarget(inner)).toBe(true)
    expect(isTypingTarget(select)).toBe(true)
    expect(isTypingTarget(checkbox)).toBe(false)
    expect(isTypingTarget(document.body)).toBe(false)
    expect(viewForShortcut({ ...base, key: "m", target: input }, keys, views)).toBeNull()
    expect(viewForShortcut({ ...base, key: "m", target: inner }, keys, views)).toBeNull()
    input.remove()
    textarea.remove()
    editable.remove()
    select.remove()
    checkbox.remove()
  })

  it("AV-INITIALS takes graphemes from the first and last word and skips suffixes", () => {
    expect(resourceInitials("José Ángel Pérez Jr.")).toBe("JP")
    expect(resourceInitials("Bartholomew Fitzgerald-Northwind III")).toBe("BF")
    expect(resourceInitials("Jo")).toBe("J")
    expect(resourceInitials("李小龙")).toBe("李")
    expect(resourceInitials("   ")).toBe("?")
  })

  it("AV-MATCH filters by resource ids, participant ids, or a host matcher", () => {
    expect(matchesResources(events[1]!, [])).toBe(true)
    expect(matchesResources(events[0]!, ["sala-a"])).toBe(true)
    expect(matchesResources(events[0]!, ["nuria"])).toBe(true)
    expect(matchesResources(events[1]!, ["nuria"])).toBe(false)
    expect(matchesResources(events[4]!, ["nuria", "teo"])).toBe(false)
    const matcher = vi.fn((event: AgendaEvent, id: string) => event.title.includes(id))
    expect(matchesResources(events[4]!, ["Entrega"], matcher)).toBe(true)
    expect(matcher).toHaveBeenCalledWith(events[4], "Entrega")
  })
})

const base = {
  events,
  now,
  timeZone: MX,
  locale: "es-MX",
  defaultAnchor: "2026-04-08",
  hourStart: 8,
  hourEnd: 16,
}

describe("agenda views: component", () => {
  it("AV-COMPAT keeps the original API: week by default and day, week, month still there", () => {
    render(<Agenda {...base} />)
    const group = screen.getByRole("group", { name: "Vista" })
    expect(within(group).getByRole("button", { name: "Semana" })).toHaveAttribute("aria-pressed", "true")
    for (const name of ["Día", "Semana", "Mes"]) expect(within(group).getByRole("button", { name })).toBeInTheDocument()
  })

  it("AV-VIEWS-PROP shows only the views the host allows", () => {
    render(<Agenda {...base} views={["day", "week", "month"]} />)
    const group = screen.getByRole("group", { name: "Vista" })
    expect(within(group).queryByRole("button", { name: "Lista" })).toBeNull()
    expect(within(group).queryByRole("button", { name: "Año" })).toBeNull()
  })

  it("AV-LIST renders day headings and full-width cards in the agenda view", () => {
    render(<Agenda {...base} defaultView="agenda" listDays={14} />)
    const list = screen.getByRole("region", { name: /Lista de eventos/ })
    const headings = within(list).getAllByRole("heading", { level: 3 })
    expect(headings.map((heading) => heading.textContent?.toLowerCase())).toEqual([
      "8 abr, miércoleshoy",
      "9 abr, jueves",
      "10 abr, viernes",
      "14 abr, martes",
      "15 abr, miércoles",
    ])
    expect(within(list).getAllByText("Corte de caja")).toHaveLength(2)
    expect(within(list).queryByText("Entrega a cliente")).toBeNull()
    expect(list.querySelector("[data-agenda-resize]")).toBeNull()
  })

  it("AV-LIST-EMPTY shows an empty state and jumps to the next event", async () => {
    const user = userEvent.setup()
    const onAnchorChange = vi.fn()
    render(<Agenda {...base} defaultView="agenda" defaultAnchor="2026-04-16" listDays={7} onAnchorChange={onAnchorChange} />)
    expect(screen.getByText("Nada en este rango")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: /Ir al próximo/ }))
    expect(onAnchorChange).toHaveBeenLastCalledWith("2026-05-20")
    const list = screen.getByRole("region", { name: /Lista de eventos/ })
    expect(within(list).getByText("Entrega a cliente")).toBeInTheDocument()
  })

  it("AV-YEAR renders twelve months with density in words and jumps to the day", async () => {
    const user = userEvent.setup()
    const onViewChange = vi.fn()
    const onAnchorChange = vi.fn()
    render(<Agenda {...base} defaultView="year" onViewChange={onViewChange} onAnchorChange={onAnchorChange} />)
    const year = screen.getByRole("region", { name: /Año 2026/ })
    expect(within(year).getAllByRole("grid")).toHaveLength(12)
    const day = within(year).getByRole("button", { name: /8 de abril de 2026, 2 eventos/ })
    expect(day.querySelectorAll("[data-density-dot]")).toHaveLength(2)
    expect(within(year).getByRole("button", { name: /12 de abril de 2026, sin eventos/ }).querySelectorAll("[data-density-dot]")).toHaveLength(0)
    for (const row of within(year).getAllByRole("row")) {
      expect(row.querySelectorAll('[role="gridcell"]:not([aria-hidden]), [role="columnheader"]').length).toBeGreaterThan(0)
    }
    await user.click(day)
    expect(onAnchorChange).toHaveBeenLastCalledWith("2026-04-08")
    expect(onViewChange).toHaveBeenLastCalledWith("day")
    expect(document.querySelector("[data-slot=agenda-announcement]")?.textContent).toBe("Vista: Día")
  })

  it("AV-YEAR-WEEK can open the week instead of the day", async () => {
    const user = userEvent.setup()
    const onViewChange = vi.fn()
    render(<Agenda {...base} defaultView="year" yearDayTarget="week" onViewChange={onViewChange} />)
    await user.click(screen.getByRole("button", { name: /9 de abril de 2026, 1 evento$/ }))
    expect(onViewChange).toHaveBeenLastCalledWith("week")
  })

  it("AV-YEAR-KEYS moves focus with the arrow keys inside the year", async () => {
    const user = userEvent.setup()
    render(<Agenda {...base} defaultView="year" />)
    const year = screen.getByRole("region", { name: /Año 2026/ })
    const start = within(year).getByRole("button", { name: /^miércoles, 8 de abril de 2026/ })
    expect(start).toHaveAttribute("tabindex", "0")
    start.focus()
    await user.keyboard("{ArrowRight}")
    expect(within(year).getByRole("button", { name: /^jueves, 9 de abril de 2026/ })).toHaveFocus()
    await user.keyboard("{ArrowDown}")
    expect(within(year).getByRole("button", { name: /16 de abril de 2026/ })).toHaveFocus()
    await user.keyboard("{PageDown}")
    expect(within(year).getByRole("button", { name: /16 de mayo de 2026/ })).toHaveFocus()
    expect(within(year).getByRole("button", { name: /16 de mayo de 2026/ })).toHaveAttribute("tabindex", "0")
  })

  it("AV-SHORTCUT switches view from inside the agenda and exposes aria-keyshortcuts", async () => {
    const user = userEvent.setup()
    const onViewChange = vi.fn()
    render(<Agenda {...base} onViewChange={onViewChange} />)
    const group = screen.getByRole("group", { name: "Vista" })
    expect(within(group).getByRole("button", { name: "Mes" })).toHaveAttribute("aria-keyshortcuts", "M")
    expect(within(group).getByRole("button", { name: "Año" })).toHaveAttribute("aria-keyshortcuts", "A")
    within(group).getByRole("button", { name: "Semana" }).focus()
    await user.keyboard("m")
    expect(onViewChange).toHaveBeenLastCalledWith("month")
    await user.keyboard("{Control>}d{/Control}")
    expect(onViewChange).toHaveBeenCalledTimes(1)
    await user.keyboard("l")
    expect(onViewChange).toHaveBeenLastCalledWith("agenda")
    expect(screen.getByRole("status", { name: "" }).textContent ?? "").toMatch(/Lista/)
  })

  it("AV-SHORTCUT-DOC listens on the document but never inside a host input", async () => {
    const user = userEvent.setup()
    const onViewChange = vi.fn()
    render(
      <div>
        <input aria-label="Buscar cliente" />
        <Agenda {...base} shortcuts="document" onViewChange={onViewChange} />
      </div>,
    )
    await user.click(screen.getByRole("textbox", { name: "Buscar cliente" }))
    await user.keyboard("m")
    expect(onViewChange).not.toHaveBeenCalled()
    act(() => {
      ;(document.activeElement as HTMLElement | null)?.blur()
    })
    fireEvent.keyDown(document.body, { key: "a" })
    expect(onViewChange).toHaveBeenLastCalledWith("year")
  })

  it("AV-SHORTCUT-OFF can be turned off", async () => {
    const user = userEvent.setup()
    const onViewChange = vi.fn()
    render(<Agenda {...base} shortcuts={false} onViewChange={onViewChange} />)
    const group = screen.getByRole("group", { name: "Vista" })
    expect(within(group).getByRole("button", { name: "Mes" })).not.toHaveAttribute("aria-keyshortcuts")
    within(group).getByRole("button", { name: "Semana" }).focus()
    await user.keyboard("m")
    expect(onViewChange).not.toHaveBeenCalled()
  })

  it("AV-FILTER uncontrolled: picking a person filters the agenda and reports the ids", async () => {
    const user = userEvent.setup()
    const onSelectedResourceIdsChange = vi.fn()
    render(
      <Agenda
        {...base}
        defaultView="agenda"
        listDays={14}
        resources={resources}
        onSelectedResourceIdsChange={onSelectedResourceIdsChange}
      />,
    )
    const trigger = screen.getByRole("button", { name: /Filtrar por persona/ })
    expect(trigger).toHaveTextContent("Todas las personas")
    await user.click(trigger)
    await user.click(await screen.findByRole("menuitemcheckbox", { name: /Teo Bruma/ }))
    expect(onSelectedResourceIdsChange).toHaveBeenLastCalledWith(["teo"])
    await user.keyboard("{Escape}")
    expect(screen.getByRole("button", { name: /Filtrar por persona/ })).toHaveTextContent("Teo Bruma")
    expect(screen.getByText("Café con proveedor")).toBeInTheDocument()
    expect(screen.queryByText("Revisión de planos")).toBeNull()
  })

  it("AV-FILTER controlled: the host owns the ids and can clear them", async () => {
    const user = userEvent.setup()
    const onSelectedResourceIdsChange = vi.fn()
    render(
      <Agenda
        {...base}
        defaultView="agenda"
        listDays={14}
        resources={resources}
        selectedResourceIds={["sala-a", "sala-b"]}
        onSelectedResourceIdsChange={onSelectedResourceIdsChange}
      />,
    )
    expect(screen.getByRole("button", { name: /Filtrar por persona/ })).toHaveTextContent("2 personas")
    const list = screen.getByRole("region", { name: /Lista de eventos/ })
    expect(within(list).getByText("Revisión de planos")).toBeInTheDocument()
    expect(within(list).getAllByText("Feria de proveedores")).toHaveLength(2)
    expect(within(list).queryByText("Café con proveedor")).toBeNull()
    await user.click(screen.getByRole("button", { name: /Filtrar por persona/ }))
    await user.click(await screen.findByRole("menuitemcheckbox", { name: /Patio de carga/ }))
    expect(onSelectedResourceIdsChange).toHaveBeenLastCalledWith(["sala-a"])
    await user.click(await screen.findByRole("menuitemcheckbox", { name: /Todas las personas|Mostrar todas/ }))
    expect(onSelectedResourceIdsChange).toHaveBeenLastCalledWith([])
    expect(screen.getByRole("button", { name: /Filtrar por persona/ })).toHaveTextContent("2 personas")
  })

  it("AV-FILTER-EMPTY says when the filter leaves nothing", () => {
    render(<Agenda {...base} defaultView="agenda" listDays={14} resources={resources} defaultSelectedResourceIds={["nadie"]} />)
    expect(screen.getByText("Ningún evento visible")).toBeInTheDocument()
    expect(screen.getByText(/otra categoría o persona/)).toBeInTheDocument()
  })

  it("AV-EN uses the English labels and shortcut letters", () => {
    render(<Agenda {...base} locale="en-US" labels={agendaLabelsEn} defaultView="agenda" listDays={3} resources={resources} />)
    const group = screen.getByRole("group", { name: "View" })
    expect(within(group).getByRole("button", { name: "Year" })).toHaveAttribute("aria-keyshortcuts", "Y")
    expect(within(group).getByRole("button", { name: "Agenda" })).toHaveAttribute("aria-keyshortcuts", "A")
    expect(screen.getByRole("heading", { name: /Wednesday, Apr 8/ })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Filter by person/ })).toHaveTextContent("Everyone")
  })
})
