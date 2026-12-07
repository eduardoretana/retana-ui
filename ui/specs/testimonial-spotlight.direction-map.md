# direction-map · testimonial-spotlight

Una cita por diferencia visible o de contrato. Los frames propios están en `ui/direction/testimonial-spotlight/`. No hay assets de Ship en el repo.

| Región | Diferencia | Cita |
|---|---|---|
| R-escenario | Cita, autor y métrica en ese orden. La tira va debajo en A. | spec: §5. AC-22. |
| R-antes-despues | No hay filas de antes y después. | spec: §2. |
| R-métrica | Sin fuente de píxel. Dígitos en `dir="ltr"`, `tabular-nums` y `min-w-max`. Se quitó el `px-[0.08em]` por dígito porque separaba «62%» en «6 2%». | spec: §4.7. AC-16. token: tabular-nums. |
| R-selector | Iniciales en vez de fotos. El adelanto de la métrica va en `dir="ltr"` para que «18 min» no se lea «min 18». | spec: §2. AC-16. |
| R-página | El render de `/frame` es solo la pieza. | spec: §2. |
| R-variante-b | `selector="side"` conserva la lista vertical desde 48rem. | spec: §5. |
| R-e1-css | `animated-counter` cambió `min-w-0` por `min-w-max` y la fila de valor usa `overflow-visible`. El glifo ya no usa `inset` en los cuatro lados: el feather queda solo arriba y abajo, porque el recorte lateral volvía el 0 una C y abría un hueco entre 6 y 2. El px por dígito se revirtió. | spec: §4.5 E-1. AC-16. token: tabular-nums. |
| R-e1-prop | La prop `reduceMotion` vive en el contador. La pieza lee `useMotionPreference`. El contador no importa `motion-preference`. | spec: §4.5. AC-7. |
| R-payloads | Seis items incrustan el fuente del contador (`metric-card`, `page-header`, `crm-company-detail`, `crm-dashboard`, `proposal-dashboard`, `proposal-builder`). El rebuild copia el fuente. No se les agrega `@retana/motion-preference`. | spec: §4.5. AC-20. |
| R-salida | No hay una salida de opacidad de 120 ms superpuesta. | spec: §4.3 M1. AC-8. |
| R-sombra | La sombra vence el 2027-03-31. | rule: enforcement.json expires 2027-03-31. |
| R-axe | AC-3 pide axe en claro/oscuro × 1280/390. El repo no tiene runner de axe ni de Playwright, y AC-20 prohíbe un paquete nuevo. La medida de AC-3 no se reescribió. La prueba de esta pieza cubre tablist, nombre, aria-controls y un solo aria-selected. | AC-3. AC-20. |
| R-iniciales | Las iniciales usan `text-foreground` sobre `bg-muted` solo en esta pieza. El primitivo `avatar` no cambia. | AC-14. token: text-foreground. token: bg-muted. |
| R-contraste | AC-13 y AC-14 piden contrast_pairs y axe color-contrast. Esas herramientas viven en el hub, no en este repo, y traerlas sería un paquete o una copia. La medida queda la de la Spec. El tamaño de 44 px se mide en Chrome (probe-ac13.json). | AC-13. AC-14. AC-20. |
| R-reglas | Las citas usan los ids del módulo del hub: RUI-ANIM-PERF-001 es «Nunca transition: all», RUI-ANIM-PERF-007 es «Sin setState por frame», UIS-COMP-DIP-001 es no importar @supabase/*. La copia en este árbol es byte a byte (sha 1d59ce24…). | rule: RUI-ANIM-PERF-001. rule: UIS-COMP-DIP-001. |
| R-nombres | La prueba prohibida suma Marina, Mira, Teo y Theo con límite de palabra. | spec: §2. |

## Consumidores de animated-counter

| Item | Cómo lo usa | Prueba |
|---|---|---|
| animated-counter | La pieza misma | `__tests__/animated-counter.test.tsx`, `__tests__/animated-counter-motion.test.tsx` |
| metric-card | Incrusta el fuente | La suite del catálogo no instancia el contador aislado; el tipo del host sigue compilando |
| page-header | Incrusta el fuente | Igual |
| crm-company-detail | Incrusta el fuente | Igual |
| crm-dashboard | Incrusta el fuente | Igual |
| proposal-dashboard | Incrusta el fuente | Igual |
| proposal-builder | Incrusta el fuente | Igual |
| testimonial-spotlight | Dependencia `@retana/animated-counter` | `__tests__/testimonial-spotlight.test.tsx` |

`min-w-max` impide que el flex padre encoja el número. `overflow-visible` en la fila deja ver el glifo. Ningún consumidor pasa un ancho menor que el texto: el contador sigue siendo `inline-flex`. Los renders de antes están en `/opt/cursor/artifacts/testimonial-spotlight/before/` y los de después en `renders/`.
