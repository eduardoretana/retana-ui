---
artifact_id: spec-tree-view-file-tree
owner: lead
spec_id: tree-view-file-tree
version: 1.0.0
profile: STANDARD
states: [filled, empty, loading, error, deep, indeterminate, disabled, keyboard, org, plus-minus]
direction:
  mode: interaction
  references:
    - {reference_id: REF-shadcnstudio-file-tree, screen_id: file-tree, kind: description, path: "https://shadcnstudio.com/docs/components/file-tree (página pública) y post de X 2128856329871933856", license: {spdx: LicenseRef-shadcnstudio-mit-commons-clause, notice: "MIT con Commons Clause (no revender ni redistribuir sin modificar; no crear un producto que compita). Sala limpia: solo ideas de interacción; ningún código, clase, SVG ni texto copiado."}, status: current, valid_for_spec_version: "1.0.0"}
data:
  fixture: app/examples/tree-view/fixtures.ts
---

# tree-view · guías, +/−, casillas de tres estados, íconos por tipo y nodos con avatar

- spec_id: `tree-view-file-tree` · ui-system 4.0.0 · Interaction flow: SÍ
- **Profile**: STANDARD. Extiende la pieza `tree-view` (base Arc UI, MIT); no crea pieza nueva.
- Decisión: tarea de EduardoBot del 4 dic 2026 (alcance a–e, sala limpia, sin push/PR/merge).
- Constructor: Retana UI · Design Engineer. Auditor: pendiente (no es el constructor).
- Documentación de uso y cambios de API: `docs/tree-view.md`.

## 0. Criterios de aceptación

| AC | Criterio | Prueba |
|---|---|---|
| AC-1 | La API de CPL sigue igual; todo lo nuevo es opcional | `__tests__/tree-view.test.tsx` (pasa en rojo y en verde) |
| AC-2 | `guides="lines"` (por omisión) dibuja codos que unen cada fila con su padre y sus ancestros; `guides="none"` no dibuja ninguno | TV-GUIDES |
| AC-3 | `toggle="plus-minus"` muestra ⊞/⊟ con `data-state`; el chevron usa márgenes lógicos y se voltea en RTL | TV-PLUSMINUS, TV-CHEVRON-LOGICAL |
| AC-4 | `checkable` expone `aria-checked` true/false/mixed; Espacio marca la rama completa y el padre queda a medias | TV-MODEL-STATE, TV-MODEL-TOGGLE, TV-CHECK-SPACE |
| AC-5 | Las casillas se controlan desde el anfitrión con `checkedIds` y `onCheckedChange(ids, {id, node, checked})` | TV-CHECK-CONTROLLED, TV-CHECK-HOST |
| AC-6 | Un nodo deshabilitado no se marca ni se selecciona, conserva su valor al marcar el padre y sí se puede abrir | TV-DISABLED |
| AC-7 | Íconos por `renderIcon` o mapa `fileIcons` por extensión, solo con tokens; `renderIcon` que regresa `null` oculta el ícono | TV-ICONS, TV-ICON-NULL |
| AC-8 | Nodo rico con avatar, nombre y rol; iniciales por grafema que ignoran emoji y sufijos | TV-AVATAR, TV-INITIALS |
| AC-9 | Estados vacío, cargando (`aria-busy`) y error (`role=alert` y Reintentar) con textos inyectables | TV-STATES |
| AC-10 | Teclado completo: flechas, Inicio, Fin, `*`, búsqueda por letra | TV-KEYS + flujo de teclado en `evidencia/` |
| AC-11 | Nombres largos legibles: archivo con cabeza y cola, prosa en dos líneas, nombre completo en `title` | TV-LONG-NAME + `/examples/tree-view/stress` |
| AC-12 | Movimiento solo con transform y opacidad; acciones de teclado sin animación; reduced motion solo con desvanecido | anim_perf_lint PASS |

## 1. Preguntas (Emil) y respuestas

| Pregunta | Respuesta |
|---|---|
| ¿Quién la usa y cuántas veces? | Quien revisa un repo, un permiso o un organigrama: abre y cierra carpetas decenas de veces por sesión. Alta frecuencia: abrir debe sentirse inmediato. |
| ¿Qué se anima? | Al abrir con el puntero, las filas hijas aparecen con opacidad y un escalonado corto; el chevron gira. Con teclado nada anima. Con reduced motion solo desvanecido. |
| ¿Por qué no animar la altura? | CPL animaba `height` (anim_perf_lint RUI-ANIM-PERF-002 en `tree-view.tsx:202`). Ahora hay `layout="position"` en modo completo y opacidad. |
| ¿Quién manda en las casillas? | El anfitrión. La pieza calcula el siguiente arreglo de hojas y lo entrega por `onCheckedChange`; no guarda permisos por su cuenta si se controla. |
| ¿Qué significa marcar un padre a medias? | Llena todas las hojas habilitadas. Si ya estaban todas, las limpia. Las bloqueadas no cambian. |
| ¿Ya existe en Retana? | `anatomy-tree` (CPL) ya tiene la misma regla de tres estados para visibilidad: `leafIds`, `visibilityState` y `nextVisibility` con `aria-checked="mixed"`. tree-view no la importa porque eso arrastraría Field, Input y Empty, y anatomy-tree no conoce nodos bloqueados. `lib/tree-view-model.ts` sigue la misma regla (llena salvo que todo esté marcado) y suma los bloqueados. Pendiente: extraer una lib compartida en otro PR sin tocar anatomy-tree aquí. |
| ¿Las guías cargan significado? | No. Son decorativas (1.26:1); la estructura también sale de la sangría y de `aria-level`. |

## 2. Matriz de estados

| Escena | Qué prueba | Prueba |
|---|---|---|
| filled | Repo de cotizador con guías en codo y mapa de íconos | TV-GUIDES, TV-ICONS |
| empty | Mensaje sin rol de árbol | TV-STATES |
| loading | Esqueleto de 4 filas, `aria-busy` | TV-STATES |
| error | `role=alert` y Reintentar | TV-STATES |
| deep | 7 niveles a 390 px | captura 390, flujo de overflow |
| indeterminate | Rol Asesor: Ventas a medias | TV-CHECK-SPACE, TV-MODEL-STATE |
| disabled | Descuentos bloqueados y Administración con licencia | TV-DISABLED |
| keyboard | ⊞/⊟ con leyenda de teclas localizada | TV-KEYS |
| org | Avatar, nombre y rol | TV-AVATAR, TV-INITIALS |
| plus-minus | Variante ⊞/⊟ con guías | TV-PLUSMINUS |
| stress | 320 px, nombres extremos, emoji, imagen rota, RTL, 1000 CFDI | página `/examples/tree-view/stress` |

## 3. Variantes de guía y conmutador

Seis variantes sobre el mismo árbol de 7 niveles y el de permisos (capturas en `evidencia/<head8>/variantes/`):

| Variante | Resultado |
|---|---|
| A · línea al padre más cercano + chevron (CPL) | No une los niveles profundos; a 7 niveles se pierde la rama. |
| B · una línea por nivel (estilo editor) | Clara en dos niveles, ruidosa a 320–390 px. |
| **C · codos + chevron (elegida para `lines`)** | Une cada hija con su padre, marca la última hija y no estorba en árboles profundos. |
| D · líneas + ⊞ con caja | Buena para ±, más ruido que C. |
| E · ± sin caja | El menos parece guion o la casilla a medias: se descarta. |
| **F · codos + ⊞ con caja (elegida para `plus-minus`)** | El ± con caja no se confunde con el estado mixto. En árboles con casillas la documentación recomienda chevron. |

## 4. Revisión (emil-design-eng / review-animations)

| Antes | Después | Por qué |
|---|---|---|
| Altura animada al abrir (`tree-view.tsx:202`) | Opacidad + `layout="position"` solo en modo completo | Solo transform/opacity; anim_perf_lint PASS |
| Filas que entran deslizándose en x | Sin desplazamiento, solo opacidad escalonada | Menos movimiento en una acción frecuente |
| Teclado anima igual que el puntero | Teclado instantáneo (`fromKeyboard`) | Acción de teclado y frecuente |
| Atajos `x`/`rotate` de motion 13.5 en el hilo principal | Cadenas `transform` completas | Composición en GPU |
| Reduced motion ignorado en el deck | `useReducedMotionConfig` respeta MotionConfig | El conmutador del deck funciona |

## 5. Revisión (better-ui / break-ui)

| Hallazgo | Arreglo | Evidencia |
|---|---|---|
| Huecos en las guías por el margen colapsado del botón | `py-0.5` en la fila; paso de 40/56 px | captura deep |
| Etiquetas de permiso truncadas ocultaban «15 %» | `line-clamp-2` en prosa; cabeza y cola solo en archivos | TV-LONG-NAME, captura indeterminate |
| «15» y «%» en líneas distintas | Espacio de no separación en la fixture | captura indeterminate después |
| «por WhatsApp» perdía el espacio al cortar | Solo se corta lo que parece archivo; cabeza con `whitespace-pre` | stress |
| Motivo del candado truncado | Va como descripción | escena disabled |
| Borde de casilla `border-input` 1.26:1 | `border-muted-foreground` 4.73 claro / 6.91 oscuro | axe 0 |
| Iniciales de avatar sin contraste | `text-foreground` | axe 0 |
| Iniciales «🌮M» | Solo palabras que empiezan con letra; ícono de persona si no hay | TV-INITIALS |
| Nombre accesible con iniciales y rol | `aria-labelledby` a la etiqueta, `aria-describedby` al rol | TV-AVATAR |
| RTL cortado del lado equivocado | `dir="auto"` + `self-start` | stress RTL |
| Leyenda EN decía «Espacio» | Teclas localizadas | flujo EN |

## 6. Accesibilidad (WCAG 2.2 AA)

- `role=tree` / `treeitem` con `aria-level`, `aria-setsize`, `aria-posinset`, `aria-expanded`, `aria-selected`, `aria-checked` (incluye `mixed`) y `aria-disabled`.
- Espacio marca; Enter selecciona; casilla con área de 24 px (2.5.8).
- Contraste no textual de la casilla ≥ 3:1 en claro y oscuro (1.4.11).
- Sin desbordes a 390 px ni con texto al 200 % (1.4.4, 1.4.10).
- axe 0 hallazgos en 10 escenas × claro y oscuro.

## 7. Medición

- CLS 0 con movimiento completo; 0 errores de página (salvo el 404 a propósito de la imagen rota en stress).
- Capturas antes (CPL) y después, 390 y 1280, claro y oscuro, en `evidencia/<head8>/`.

## 8. Propuestas de regla (sin PR por la moratoria al 31 ene 2027)

1. Guías en codo para árboles de organigrama y permisos.
2. Contraste no textual de casillas ≥ 3:1; `border-input` no alcanza.
3. Las acciones de teclado no animan.
4. Corte al centro solo para nombres de archivo; la prosa se envuelve.
