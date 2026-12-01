---
artifact_id: spec-rich-text-editor-tareas-codigo-conteo
owner: builder
spec_id: rich-text-editor-tareas-codigo-conteo
version: 1.0.0
profile: STANDARD
states: [filled, empty, loading, error, tasks, code, count, over, compact, readonly, i18n_long, rtl]
---

# rich-text-editor · tareas, código, conteo y compacto (PR-1)

- spec_id: `rich-text-editor-tareas-codigo-conteo` · ui-system 4.0.0 · UI Auditor 1.2.5 · Interaction flow: SÍ (teclado, clic en la casilla, copiar)
- **Profile**: STANDARD
- Decisión: plan aprobado por Eduardo en el chat el 2026-12-01, retransmitido por el bot padre: PR-1 (tareas, código con lenguaje, conteo, compacto, Tab, etiquetas es-MX, meta del registro), PR-2 (tablas), PR-3 (comment-thread y reply-composer).
- Constructor: Retana UI · Design Engineer. Auditor: pendiente (no es el constructor).
- Referencias: `ui/direction/rich-text-editor/reference-meta.yaml`. shadcn/studio Text Editor (Pro, no comprado): referencia clean-room, sin código ni assets. Base: Arc UI (MIT).

## Brief

- **Qué:** `RichTextEditor` gana `features` (tareas, código, conteo), `variant` (`document` | `compact`), `labels` (con `richTextEditorLabelsEs`) y `onSubmit`. Los convertidores aceptan `RichTextMarkupOptions`.
- **Para qué:** notas de taller con pendientes, fragmentos de código copiables y un campo corto para responder hilos, sin traer Tiptap (131.6 KB gz contra 14.4 KB).
- **Compatibilidad:** sin `features` ni opciones la salida HTML y Markdown es idéntica a CPL bf1682d4 (`RTE-COMPAT-DEFAULT`).
- **Fuera:** tablas (PR-2), integración con comment-thread y reply-composer (PR-3), resaltado de sintaxis, imágenes, color y alineación.

## Excepción documentada a UIS-COMP-ISP-001

El editor tiene 13 props propios: `value`, `defaultValue`, `defaultMarkdown`, `onChange`, `onHistoryChange`, `placeholder`, `blockHint`, `readOnly`, `autoFocus`, `features`, `variant`, `labels` y `onSubmit`. Aparte quedan `aria-label` (atributo nativo) y `className`, `classNames` y `style` (estilo). Supera el tope de 10. Razón: es un control de formulario con contrato de valor (controlado y no controlado, HTML y Markdown) que no se puede partir sin romper a los anfitriones; las funciones nuevas entran agrupadas en un solo objeto `features` en lugar de un prop por función. `placeholder` y `blockHint` no se mueven a `labels`: son contenido del anfitrión, no chrome, y moverlos rompería CPL. Aprobado por Eduardo el 2026-12-01 (retransmitido).

## Criterios de aceptación

| AC | Criterio | Medida | Prueba |
|---|---|---|---|
| AC-1 | Sin opciones nada cambia | salida de `markdownToHtml`, `htmlToMarkdown` y `sanitizeHtml` byte a byte igual a CPL | `RTE-COMPAT-DEFAULT` |
| AC-2 | Tareas GFM de ida y vuelta | `- [ ]`/`- [x]` ↔ `<li data-checked>`, anidadas | `RTE-TASK-MD` |
| AC-3 | Pegar casillas | `<input type=checkbox>` pegado se vuelve tarea y el input se descarta | `RTE-TASK-PASTE` |
| AC-4 | Tarea accesible | `role=checkbox`, `aria-checked`, nombre = texto; ⌘/Ctrl+Enter y clic en la casilla alternan; `[ ]`+espacio crea; la salida no lleva `role` | `RTE-TASK-KBD` |
| AC-5 | Código con lenguaje | ```` ```ts ```` conserva `data-language`; select nativo con nombre; cambiar lenguaje emite Markdown | `RTE-CODE-LANG` |
| AC-6 | Copiar código | botón con nombre, copia el texto y anuncia "Copied"/"Copiado" | `RTE-CODE-COPY` |
| AC-7 | Conteo | pie con palabras y caracteres (grafemas); `value.counts`; con `max` el anillo de char-limit y un anuncio al cruzar | `RTE-COUNT`, capturas `over` |
| AC-8 | Compacto | `min-h-16`, sin títulos ni separador, ⌘/Ctrl+Enter llama `onSubmit` | `RTE-COMPACT-SUBMIT` |
| AC-9 | Tab no atrapa | en el primer ítem Tab sale del editor; Esc y luego Tab sale de listas y código | `RTE-KBD-LI-NOOP`, `RTE-KBD-ESC-TAB` |
| AC-10 | es-MX completo | barra, menú, chrome de código, pie y anuncios con `richTextEditorLabelsEs` | `RTE-LABELS-ES` |
| AC-11 | PLP y meta | 10 escenas es/en, fixtures, ScenePreview, SceneDeck, `usage` con `aria-label`, tipo completo de `onHistoryChange` | `RTE-PLP-SCENES`, `RTE-PLP-META`, `RTE-PLP-CREDIT` |
| AC-12 | Sin overflow ni color fijo | 0 px de overflow a 390 y desktop, claro y oscuro, con y sin movimiento reducido; solo clases semánticas | capturas del arnés 21db9481b331 (`renders.yaml`) |

## Estados

| Estado | Qué se ve | Prueba |
|---|---|---|
| filled | título, tareas anidadas, código TS con chrome | escena `filled` |
| empty | placeholder "Escribe una nota" | escena `empty` |
| loading | estado del anfitrión "Cargando la nota…" y editor de solo lectura | escena `loading` |
| error | alerta del anfitrión y el texto intacto | escena `error` |
| tasks | casillas marcadas en gris, pendientes en primer plano | escena `tasks`, `RTE-TASK-KBD` |
| code | dos bloques, select de lenguaje y copiar | escena `code`, `RTE-CODE-*` |
| count / over | pie "N palabras · N caracteres", anillo; rojo destructivo al pasar | escenas `count`, `over` |
| compact | respuesta corta, "⌘↵ para enviar" | escena `compact` |
| readonly | tareas visibles sin alternar, select deshabilitado | escena `readonly` |
| i18n_long, rtl | token de 60 a 320 px, RTL con casilla al inicio lógico | `/examples/rich-text-editor/stress` |

## Movimiento

Sin animaciones nuevas. La casilla cambia al instante; el ícono de copiar cambia a ✓ sin transición y vuelve a los 1.6 s. Con movimiento reducido la barra y el menú siguen en solo opacidad (sin cambios de CPL).

## Rojo y verde

- Rojo declarado en `ui-tests/expected-red.yaml` (`rich-text-editor-tareas-codigo-conteo`): 15 fallan y `RTE-COMPAT-DEFAULT` pasa a propósito sobre la fuente de CPL bf1682d4.

## Hallazgos de captura

- Las capturas de 599735c mostraron la casilla marcada sin relleno en claro y oscuro: `before:bg-background` competía con `before:bg-primary`. El fondo y el borde neutros quedaron solo en `data-checked=false`. El payload `public/r/rich-text-editor.json` se regeneró en 71e2aee.
- break-ui en el build de producción: 54 de 54 verificaciones (sin overflow a 320 y 390 en las 10 escenas, sin errores de consola, clic en la casilla y no en el texto, RTL, ⌘/Ctrl+Enter, `[ ]`, ```` ```ts ````, Esc+Tab, copiar, Tab en el primer ítem, enviar en compacto, etiquetas EN).
