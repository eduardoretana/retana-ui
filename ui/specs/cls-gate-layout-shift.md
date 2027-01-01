---
artifact_id: spec-cls-gate-layout-shift
owner: lead
spec_id: cls-gate-layout-shift
version: 1.1.0
profile: STANDARD
states: [loading, hydrated, interaction, narrow, wide]
---

# cls-gate-layout-shift · medir y arreglar el layout shift

- spec_id: `cls-gate-layout-shift` · ui-system 4.0.0 · Interaction flow: NO (tooling y arreglos de layout)
- **Profile**: STANDARD
- Decisión: tarea de EduardoBot del 2026-12-02 09:11 CDMX ("si hay algo que adoptar o adaptar, prepara el ciclo"). Fase 2: Eduardo aprobó las siete decisiones el 2026-12-02 a las 12:16 CDMX (por EduardoBot). Push, PR y merge siguen fuera: la rama la sube Eduardo.
- Fuente de la idea: skill `fix-layout-shift` de Emil Kowalski (MIT, `emilkowalski/skills@cbf2854`, PR #58). Código y texto propios.
- Rama local `feat/cls-gate-layout-shift` desde CPL bf1682d4. Sin push ni PR.
- Constructor: Retana UI · Design Engineer. Auditor: pendiente (no es el constructor; se pide por VibeBot).

## Brief

- **Qué:** un comando (`pnpm cls`) que mide el CLS de cada ruta de ejemplo con la receta lenta de la skill, un presupuesto con ratchet (`ui-tests/cls-budget.json`) y los arreglos de las piezas cuyo shift se midió y tiene arreglo local.
- **Para qué:** que una pieza no se mueva sola al cargar ni al cambiar una etiqueta, y que las que sí lo hacen no empeoren.
- **Fase 2 (aprobada 12:16 CDMX):** arreglar las 4 rutas de `known` y vaciarlo; patrón de etiqueta en `page-header`, `contact-section` y `gauge-studio/code-drawer`; skeletons del alto del contenido (±2 px) en las 35 piezas que difieren; el gate en CI.
- **Fuera:** las propuestas al Hub (`hub-vibecoding`, `ui-system`) quedan como texto en el documento de validación; las dos señales de `anim_perf_lint` preexistentes en CPL.
- **PLP:** no hay pieza nueva. Las piezas tocadas conservan sus escenas.

## Criterios de aceptación

| AC | Criterio | Medida | Prueba |
|---|---|---|---|
| AC-1 | `anatomy-workspace` no cambia de layout al hidratar | CLS móvil 0.2237 → 0 | `LS-VIEWPORT` (3), video `anatomy-workspace-390` |
| AC-2 | `record-header` y lo que lo contiene no saltan en 390 px | CLS móvil 0.0236 → 0; `case-review` 0.0836 → 0 | `LS-CONTAINER` (4), video `record-header-390`, `case-review-390` |
| AC-3 | Copy → Copied no cambia el ancho del botón | `code-block` 74→85 px pasa a 85→85; `chat-message` igual; `CopyButton` del catálogo por prueba | `LS-LABEL` (2 + 3 + 2), video `code-block-copy-1440` |
| AC-4 | El CLS se cuenta bien | total, ventana de sesión de web.dev, entradas con input reciente fuera | `cls-lib.test.ts` (10) |
| AC-5 | El presupuesto es coherente | tope 0.1, tolerancia ≤ 0.01; `known` vacío; si vuelve a tener rutas, cada una existe, trae causa y supera el tope | `CLS-BUDGET` (4) |
| AC-6 | Ninguna ruta supera 0.1 | 848 mediciones en 424 rutas: 0 errores, 0 sobre el tope; máximo 0.0973 (`mention-input`, 390) | pasada completa (`pnpm cls --check`) |
| AC-7 | Las 4 rutas de `known` bajan del tope | slope-chart 0.5712/0.2632 → 0/0; pinned-steps 0/0.4773 → 0/0; adaptive-table 0.3392/0.0529 → 0.0053/0.0049; command-palette 0.1091/0.0308 → 0/0 | `LS-RESERVE`, `LS-CSS`, `LS-CQ`, `LS-DEMO`, `LS-SSR`; videos `slope-chart-390`, `pinned-steps-1440`, `adaptive-table-390`, `command-palette-390` |
| AC-8 | Follow→Following, Share, Copy email y Copy del drawer no cambian el ancho | page-header 76→94 pasa a 94→94; share 117 fijo; contact 85 fijo; code-drawer 80 fijo | `LS-LABEL` labels-2 (4); videos `page-header-follow-1440`, `contact-copy-1440` |
| AC-9 | El skeleton mide lo mismo que el contenido | 35 piezas, 70 medidas: 70 fuera de ±2 px → 0 | `pnpm skeletons --check`; `skeleton-parity.test.tsx` (29); `skeleton-lib.test.ts` (6); videos `skeleton-candidate-card-390`, `skeleton-usage-meter-390` |
| AC-10 | El gate corre en CI sin secretos | build único, 4 shards de CLS y paridad de skeletons; tope de 20 min por job | `CLS-CI` (4); `.github/workflows/cls.yml` |

## Estados

| Estado | Qué se ve | Prueba |
|---|---|---|
| loading | HTML del servidor con el layout que decide el CSS | `LS-VIEWPORT`, `LS-CONTAINER` |
| hydrated | el mismo layout; solo se refina lo que el CSS no puede decidir | pasada de CLS |
| interaction | la etiqueta nueva ocupa el lugar de la anterior | `LS-LABEL`, `flows.mjs` |
| narrow / wide | 390 y 1440 px, Slow 4G, caché apagada, CPU ×4 en móvil | pasada de CLS |

## Rojo y verde

- Rojo declarado en `ui-tests/expected-red.yaml` (17 entradas con `spec_id: cls-gate-layout-shift`). Cada fix llega después de su rojo.
  - Fase 1: `39aa158` (fixes + cls-lib), `11337a3` (code-block), `ce0550e` (chat-message), `ed5b276` (cls-budget).
  - Fase 2: `7a52835` (slope-chart), `1f37679` (pinned-steps), `a9832ae` (adaptive-table), `ff6b6c9` (command-palette), `43e3e71` (etiquetas), `81232c7` (demo de adaptive-table), `22a6c9b` (paridad de skeletons en jsdom), `ac1400c` (paridad en navegador), `4fe83b2` (`resolves` declarado), `847d4c8` (`known` vacío), `6f67dbb` (CI).
- Correcciones a pruebas rojas, anotadas en su entrada: contact-section miraba la variante sin botón; el demo de adaptive-table chocaba con la muestra fija de 720 px. Las dos siguen rojas sobre CPL.
- Hallazgo de la pasada de flujos: el `Copy→Copied` de `registry/ui/code-block.tsx` es la pieza que muestra `/examples/code-block`, no el CopyButton del catálogo; por eso tiene su propio rojo.
- Hallazgo de la verificación: el servidor de la pasada "después" siguió sirviendo el build anterior (puerto 3422 ocupado). Se reinició y se volvieron a medir code-block, chat-message y sus contenedores.

## Excepciones

Ninguna de color ni de animación. `known` en `ui-tests/cls-budget.json` quedó vacío. `anim_perf_lint` marca dos señales que ya estaban en CPL bf1682d4 (`page-header.tsx` anima `height` con Motion; `expandable-table.tsx` anima `grid-template-rows`); esta rama no las agrega ni las arregla.

## Lo que la medición no prueba

Transforms, iframes de otro origen, elementos que crecen sin empujar nada y lo que pasa fuera de pantalla no entran en la Layout Instability API. Las barras de scroll del Chrome headless son overlay, así que la prueba de "el scrollbar desaparece al abrir un diálogo" no es concluyente; queda sin verificar.
