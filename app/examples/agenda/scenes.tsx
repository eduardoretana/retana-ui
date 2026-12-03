"use client"

import { useState } from "react"

import { formatSceneCall, type Scene, type SceneFrame, type SceneRenderProps } from "@/app/catalog/scene-types"
import { Agenda } from "@/registry/blocks/agenda"
import type { AgendaEvent, AgendaEventDraft, AgendaMove, AgendaView } from "@/registry/lib/agenda"

import {
  agendaEmpty,
  categoriesFor,
  empty,
  error as broken,
  eventsFor,
  filled,
  filterEmpty,
  fixtureAnchor,
  fixtureNow,
  fixtureTimeZone,
  labelsFor,
  list,
  loading,
  localeTag,
  manyPeople,
  readOnly,
  resourcesFor,
  year,
  type AgendaFixture,
  type AgendaMeta,
} from "./fixtures"

const frame: SceneFrame = { size: "desk", surface: "app", padding: "none" }

function AgendaScene({ locale, log, fixture }: SceneRenderProps & { fixture: AgendaFixture }) {
  const [events, setEvents] = useState<AgendaEvent<AgendaMeta>[]>(() => eventsFor(fixture, locale))
  const [shownLocale, setShownLocale] = useState(locale)
  if (shownLocale !== locale) {
    setShownLocale(locale)
    setEvents(eventsFor(fixture, locale))
  }

  function reschedule(id: string, move: AgendaMove) {
    log(formatSceneCall("onReschedule", [id, move]))
    setEvents((current) => current.map((event) => (event.id === id ? { ...event, ...move } : event)))
  }

  function create(draft: AgendaEventDraft) {
    log(formatSceneCall("onCreate", [draft]))
  }

  return (
    <div className="h-[44rem] min-h-0 overflow-hidden">
      <Agenda<AgendaMeta>
        events={events}
        categories={categoriesFor(locale)}
        resources={resourcesFor(fixture, locale)}
        defaultSelectedResourceIds={fixture.selectedResourceIds}
        onSelectedResourceIdsChange={(ids) => log(formatSceneCall("onSelectedResourceIdsChange", [ids]))}
        now={fixtureNow}
        defaultAnchor={fixture.anchor ?? fixtureAnchor}
        onAnchorChange={(anchor) => log(formatSceneCall("onAnchorChange", [anchor]))}
        defaultView={fixture.view}
        onViewChange={(view: AgendaView) => log(formatSceneCall("onViewChange", [view]))}
        listDays={fixture.listDays}
        timeZone={fixtureTimeZone}
        locale={localeTag(locale)}
        labels={labelsFor(locale)}
        hourStart={8}
        hourEnd={18}
        readOnly={fixture.readOnly}
        loading={fixture.loading}
        error={fixture.error?.[locale] ?? null}
        onRetry={() => log(formatSceneCall("onRetry"))}
        onReschedule={reschedule}
        onCreate={create}
        onJoin={(id) => log(formatSceneCall("onJoin", [id]))}
        onOpenTask={(id, taskId) => log(formatSceneCall("onOpenTask", [id, taskId]))}
        onOpenRecord={(id, recordId) => log(formatSceneCall("onOpenRecord", [id, recordId]))}
        onSync={() => log(formatSceneCall("onSync"))}
        className="h-full"
      />
    </div>
  )
}

function scene(fixture: AgendaFixture) {
  return function Render(props: SceneRenderProps) {
    return <AgendaScene {...props} fixture={fixture} />
  }
}

export const scenes: Scene[] = [
  { id: "filled", label: "Lleno", labelEn: "Filled", render: scene(filled), frame },
  { id: "list", label: "Lista", labelEn: "Agenda list", render: scene(list), frame },
  { id: "year", label: "Año denso", labelEn: "Dense year", render: scene(year), frame },
  { id: "empty", label: "Vacío", labelEn: "Empty", render: scene(empty), frame },
  { id: "loading", label: "Cargando", labelEn: "Loading", render: scene(loading), frame },
  { id: "error", label: "Error", labelEn: "Error", render: scene(broken), frame },
  { id: "list-empty", label: "Lista vacía", labelEn: "Empty range", render: scene(agendaEmpty), frame },
  { id: "filter-empty", label: "Filtro sin resultados", labelEn: "Filter with no results", render: scene(filterEmpty), frame },
  { id: "read-only", label: "Solo lectura", labelEn: "Read only", render: scene(readOnly), frame },
  { id: "many-people", label: "Muchas personas", labelEn: "Many people", render: scene(manyPeople), frame },
]
