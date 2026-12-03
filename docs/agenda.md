# Agenda · vistas lista y año, atajos y filtro por persona

Rama `feat/agenda-list-year-views` sobre CPL `bf1682d4`. La pieza sigue siendo `agenda` (bloque `registry/blocks/agenda.tsx`); las vistas nuevas viven en `registry/ui/agenda-views.tsx`, que viaja con `agenda` y con `time-off` (que empaqueta el bloque).

Idea tomada de la descripción pública de shadcn/studio Calendrix (plantilla Pro, licencia comercial, no comprada). Sala limpia: solo idea, disposición e interacción; ningún código ni recurso de Calendrix. La vista de año es diseño propio.

## Vistas

| Vista | es-MX | EN | Atajo es-MX | Atajo EN | Qué muestra |
|---|---|---|---|---|---|
| `day` | Día | Day | D | D | Rejilla de horas de un día |
| `week` | Semana | Week | S | W | Rejilla de horas de la semana |
| `month` | Mes | Month | M | M | Mes con eventos por celda |
| `agenda` | Lista | Agenda | L | A | Lista cronológica por día (`listDays`, 30 por defecto) con encabezado "15 JUL, LUNES" / "MONDAY, JUL 15" y vacío con "Ir al próximo" |
| `year` | Año | Year | A | Y | 12 meses en miniatura; la densidad por día va en puntos (1, 2 o 3) y en el nombre accesible ("3 eventos"), nunca solo en color |

En español la vista se llama "Lista" para no chocar con el nombre del bloque. Las letras salen de `labels.viewShortcuts`; cada botón lleva `aria-keyshortcuts`.

Los atajos no corren con Ctrl, Alt, Meta o Shift, ni dentro de `input`, `textarea`, `select`, `contenteditable`, `role=textbox/combobox/searchbox`, ni con un menú, diálogo o listbox abierto. `shortcuts={true}` (por defecto) escucha con el foco dentro de la agenda; `"document"` escucha en la página; `false` los apaga.

Año: flechas mueven por día (invertidas en RTL), Inicio/Fin al inicio y fin de la semana, RePág/AvPág al mes anterior o siguiente. Enter o clic abre el día (`yearDayTarget="week"` abre la semana). El nombre del mes abre la vista de mes.

## Filtro por persona o recurso

`resources` (personas, salas, equipos: `{id, name, kind?, avatarUrl?}`) muestra un botón con avatares apilados (`maxResourceAvatars`, 3 por defecto, y "+N") que abre un menú de casillas. El menú queda abierto al marcar para elegir varias; "Todas las personas" limpia. Controlado con `selectedResourceIds` + `onSelectedResourceIdsChange`, o no controlado con `defaultSelectedResourceIds`. Vacío = todas. Por defecto un evento pertenece a un recurso si `event.resourceIds` lo incluye o si algún participante tiene ese `id`; `matchResource` cambia la regla.

## Cambios de API

Aditivos (no rompen): props `views`, `listDays`, `yearDayTarget`, `densityBounds`, `shortcuts`, `resources`, `selectedResourceIds`, `defaultSelectedResourceIds`, `onSelectedResourceIdsChange`, `matchResource`, `maxResourceAvatars`; `AgendaEvent.resourceIds?`; tipo `AgendaResource`; `AgendaEventCard.resizable?` (por defecto `true`; la lista pasa `false` porque el asa de 6 px no sirve fuera de la rejilla y el menú de acciones sigue alargando y acortando); `visibleDates`, `shiftAnchor` y `formatRangeLabel` aceptan un último parámetro opcional `listDays`; funciones nuevas en `registry/lib/agenda.ts`.

Pueden romper:

1. `AgendaView` pasa de `"day" | "week" | "month"` a cinco valores. Un `switch` exhaustivo del anfitrión deja de compilar. Arreglo: agregar los casos o pasar `views={["day", "week", "month"]}` y estrechar el tipo.
2. `AgendaLabels` tiene llaves nuevas obligatorias. Quien arma un objeto `AgendaLabels` completo debe agregarlas; quien pasa `Partial<AgendaLabels>` (lo normal) no nota nada.
3. El selector muestra cinco botones por defecto. Para conservar los tres de antes: `views={["day", "week", "month"]}`.
4. `noMatchesHint` cambia a "Cambia la categoría o persona." / "Try another category or person."
5. El payload de `time-off` ahora incluye `registry/ui/agenda-views.tsx` y depende de `avatar`.
6. El demo de `/examples/agenda` pasa a SceneDeck con diez escenas PLP; `AgendaDemo` se quitó (no tenía otros usos).
