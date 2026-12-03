---
artifact_id: spec-agenda-list-year-views
owner: lead
spec_id: agenda-list-year-views
version: 1.0.0
profile: STANDARD
states: [filled, list, year, empty, loading, error, list-empty, filter-empty, read-only, many-people]
direction:
  mode: interaction
  references:
    - {reference_id: REF-shadcnstudio-calendrix, screen_id: agenda, kind: description, path: "https://shadcnstudio.com (plantilla Pro Calendrix, página pública)", license: {spdx: LicenseRef-shadcnstudio-pro, notice: "Plantilla de pago, no comprada. Sala limpia: solo idea, disposición e interacción; ningún código ni recurso."}, status: current, valid_for_spec_version: "1.0.0"}
data:
  fixture: app/examples/agenda/fixtures.ts
---

# agenda · vistas lista y año, atajos y filtro por persona

- spec_id: `agenda-list-year-views` · ui-system 4.0.0 · Interaction flow: SÍ
- **Profile**: STANDARD. Extiende la pieza `agenda`; no crea pieza nueva.
- Decisión: tarea de EduardoBot del 3 dic 2026 (alcance a–d, sala limpia, sin push/PR/merge).
- Constructor: Retana UI · Design Engineer. Auditor: pendiente (no es el constructor).
- Documentación de uso y cambios de API: `docs/agenda.md`.

## 1. Preguntas (Emil) y respuestas

| Pregunta | Respuesta |
|---|---|
| ¿Quién la usa y cuántas veces? | Quien coordina un taller o equipo; cambia de vista decenas de veces al día, casi siempre con teclado una vez aprende las letras. |
| ¿Qué se anima? | Nada nuevo. Cambiar de vista es alta frecuencia y empieza en el teclado: un cambio instantáneo se siente más rápido. El menú del filtro usa la animación ya existente del primitivo dropdown-menu (opacidad y escala, apagada con reduced motion). |
| ¿La densidad depende del color? | No. Puntos (1, 2 o 3) del mismo color más el número en el nombre accesible y una leyenda; los días libres van en texto atenuado. |
| ¿Qué pasa si escribo una "m" en un campo? | Nada. Los atajos ignoran campos, contenteditable, menús o diálogos abiertos y modificadores. |
| ¿Quién decide qué evento es de quién? | El anfitrión, con `resourceIds`, participantes o `matchResource`. |

## 2. Matriz de estados

| Escena | Vista | Qué prueba | Prueba |
|---|---|---|---|
| filled | Semana | Base con filtro de personas | AV-COMPAT, AV-FILTER |
| list | Lista | Encabezados por día, tarjetas a todo lo ancho, hoy | AV-LIST, AV-HEADING, AV-GROUP |
| year | Año | 260 eventos sembrados, tres niveles | AV-YEAR, AV-YEAR-KEYS, AV-DENSITY |
| empty | Semana | Sin eventos | escena PLP |
| loading / error | Semana | Estados existentes | escena PLP |
| list-empty | Lista | Rango sin eventos, "Ir al próximo" | AV-LIST-EMPTY, AV-NEXT |
| filter-empty | Lista | Persona sin eventos | AV-FILTER-EMPTY |
| read-only | Mes | Sin edición | escena PLP |
| many-people | Lista | 40 recursos con nombres extremos (largos, una letra, CJK, diacríticos) | AV-INITIALS, captura 390 |

## 3. Revisión (emil-design-eng / review-animations)

| Antes | Después | Por qué |
|---|---|---|
| Tres vistas, sin atajos | Cinco vistas con letra y `aria-keyshortcuts` | Alta frecuencia: el teclado gana |
| — | Sin transición al cambiar de vista | Acción de teclado y frecuente; animar la volvería lenta |
| `transition-all` posible en piezas nuevas | Ninguna; anim_perf_lint PASS en 9 archivos | Solo transform/opacity |
| Menú de filtro que se cierra al marcar | Queda abierto (`onSelect` con `preventDefault`) | Elegir varias personas sin reabrir |

## 4. Revisión (better-ui / break-ui)

| Hallazgo | Arreglo | Evidencia |
|---|---|---|
| Iniciales de 12 px tapadas por el siguiente avatar | `group-data-[size=sm]/avatar:text-[10px]` y traslape de 4 px | `flows-after/filtro-zoom-2x.png` |
| Avatar y "+N" con texto atenuado sobre `bg-muted` (contraste axe) | `text-foreground` | axe sin color-contrast nuevo |
| Filas de sexta semana vacías con `role=row` sin celdas | Fila sin rol y `aria-hidden` | AV-YEAR (rojo en a65ff12) |
| Asa de resize de 6 px en la lista (target-size) | `AgendaEventCard resizable={false}` en la lista | AV-LIST (rojo en a65ff12) |
| Anuncio "Vista: Año" al saltar al día | `changeView` en el salto | AV-YEAR, flujo `atajos` |
| Nombre del mes con `tabIndex=-1` | Alcanzable con Tab | captura `year` |
| Menú con 40 personas a 390 px | Cabe (288 px, scroll interno) | `flows-after/muchas-personas-menu-390.png` |
| Texto al 200 % en el año | Sin scroll horizontal (638 = 638) | `flows-after/texto-200-anio-desktop.png` |

## 5. Accesibilidad (WCAG 2.2 AA)

- Año: un `role=grid` por mes, roving tabindex, flechas con RTL, Inicio/Fin, RePág/AvPág; nombre accesible "miércoles, 8 de abril de 2026, 3 eventos".
- axe (wcag2a/aa, 21aa, 22aa) en 7 escenas × 2 temas y con el menú abierto: los únicos hallazgos están en partes que ya estaban en CPL bf1682d4 (mini mes de la barra y rejilla de horas: aria-required-children; disparadores "…" de eventos: target-size; texto de 11 px sobre `bg-accent`: contraste). Las mismas reglas salen en base.
- Atajos fuera de campos, overlays y modificadores (AV-SHORTCUT, flujo `filtro`: "m" dentro del menú no cambia la vista).

## 6. Medición

- CLS (herramienta de la rama RUDE-11, informativo; CPL no tiene el gate): 0 en desktop y móvil para `/examples/agenda`, `?scene=list`, `?scene=year`, `?scene=many-people` y `/examples/agenda/stress`; base 0 en sus dos rutas.
- Capturas: 88 después (11 piezas × 390/desktop × claro/oscuro × reduced/ok), 16 antes; 0 errores.

## 7. Propuestas de regla (sin PR por la moratoria al 31 ene 2027)

- **P-DENSITY-SHAPE**: la densidad o estado en un calendario en miniatura se dice con cantidad o forma más el nombre accesible, nunca solo con color.
- **P-SHORTCUT-GUARD**: los atajos de una letra no corren en campos, contenteditable, overlays abiertos ni con modificadores, y se declaran con `aria-keyshortcuts` y una pista visible.
