---
artifact_id: spec-testimonial-spotlight
owner: lead
spec_id: testimonial-spotlight
version: 1.0.0
status: alineada con el build del PR #92
profile: STANDARD
states: [filled, selected-last, empty, loading, error, single, many, long-quote, no-avatar, no-metric, partial, i18n-long, rtl, en, narrow, reduced, controlled, side, dark]
interaction_flow: SÍ
---

# testimonial-spotlight · spec 1.0.0

- spec_id: `testimonial-spotlight` · ui-system 4.0.0 · Interaction flow: SÍ
- **Profile**: STANDARD
- Decisión: Eduardo, D4 «Sí autorizo el PR draft de testimonial-spotlight con la extensión E-1» (2026-12-07).
- Modo sombra del Auditor: `enforcement.json` en `eduardoretana/hub-vibecoding@main` tiene `expires: 2027-03-31` (`ui-system/auditor/SHADOW.md`). El 2027-03-31 inclusive sigue en sombra. Desde el 2027-04-01 00:00 America/Mexico_City el modo efectivo es `blocking`.
- Clean-room de una plantilla de pago (shadcn/studio Ship): solo se tomó la idea, el layout y la interacción; no se copió código, textos, nombres, cifras ni assets.

## 1. Qué hace

Un bloque de marketing en maestro-detalle. El escenario muestra la cita, el autor y una métrica. El selector de perfiles cambia la cita y la métrica rueda desde el valor anterior. No rota solo. Con un solo perfil no hay selector.

## 2. API

`selector`: `"below"` (variante A, por defecto) o `"side"` (variante B). `label` es obligatorio. `locale` por defecto `"en-US"`. Los helpers `resolveValue`, `initialsOf`, `metricText`, `viewState` y `byline` viven en `registry/lib/testimonial-spotlight.ts`.

La métrica se formatea con `formatCounterText` de `animated-counter`. El bloque no llama a `Intl.NumberFormat`.

## 3. Layout (SPEC §5)

| Variante | Prop | Qué es |
|---|---|---|
| **A · below** | `selector="below"` | Escenario arriba (cita y autor, métrica a la derecha desde 48rem). Tira de tarjetas debajo. Por debajo de 48rem la tira es un rail con scroll-snap. |
| **B · side** | `selector="side"` | Desde 48rem del ancho de la pieza: escenario a la izquierda y lista vertical a la derecha. Por debajo, se convierte en A. |

El corte es una container query de la pieza (`48rem`), no del viewport. El primer render (SSR) es horizontal, el de la variante angosta (AC-21).

## 4. E-1

`animated-counter` acepta `reduceMotion?: boolean`. Si se omite, sigue la consulta del sistema (`useReducedMotion`), como antes. Si se pasa, esa prop gana.

Esta pieza calcula el booleano con `useMotionPreference()` (la elección explícita gana; `system` sigue al sistema) y con `MotionConfig reducedMotion === "always"` (el interruptor de la preview). Se lo pasa a `reduceMotion`. El contador no importa `motion-preference`: un wrapper no puede parar el `animate()` interno, por eso la prop existe (spec: E-1).

Las piezas que listan `registry/ui/animated-counter.tsx` en `files` reciben una copia del archivo al correr `registry:build`. Ese diff es la prop de E-1, no una dependencia nueva. No se les agrega `@retana/motion-preference`.

## 5. Escenas

Diecinueve: `filled`, `selected-last`, `empty`, `loading`, `error`, `single`, `many`, `long-quote`, `no-avatar`, `no-metric`, `partial`, `i18n-long`, `rtl`, `en`, `narrow`, `reduced`, `controlled`, `side`, `dark`.

Los renders limpios (sin el mazo de la demo) salen de `/examples/testimonial-spotlight/frame?scene=`.

## 6. Dependencias

`dependencies`: `motion`, `lucide-react`. `registryDependencies`: `tabs`, `avatar`, `skeleton`, `button`, `@retana/animated-counter`, `@retana/empty-state`, `@retana/motion-preference`.

`@retana/motion-preference` está porque esta pieza lee la preferencia para armar `reduceMotion`. No está en el contador.

## 7. Desviaciones

| # | Qué | Cita | Por qué |
|---|---|---|---|
| D1 | E-1 es la prop `reduceMotion`, no un cambio interno del contador a `useMotionPreference`. | spec: §4.5 E-1. AC-7b. | La Spec pedía la prop para no editar el camino del sistema de los demás consumidores. La pieza sí aplica la preferencia explícita y `MotionConfig always`. |
| D2 | El aviso usa `role="status"` además de `aria-live="polite"`. | AC-5. spec: §4.2. | AC-5 mide `role="status"`. |
| D3 | La cita larga usa `line-clamp` y «Leer más» solo si `scrollHeight` supera al alto. El texto completo permanece en el DOM. | AC-10. spec: §4.6. | Un corte por caracteres sacaba el texto del DOM. |
| D4 | El sizer está en la misma celda de grid. Con un solo item no hay sizer. | AC-9. spec: §4.4. | Sin el sizer, elegir otra cita mueve lo que hay debajo. |
| D5 | Los dígitos van en `dir="ltr"` y `unicode-bidi: isolate`, con `min-width` en `ch` y sin recorte del último glifo. | AC-16. spec: §4.7. | En RTL un flex invierte `900`. El ancho en `ch` evita el recorte visto en las capturas. |
| D6 | `registryDependencies` suma `@retana/motion-preference`. §6 de la Spec de evaluación no lo listaba. | spec: §6. spec: §4.5 E-1. | La pieza lee la preferencia para calcular `reduceMotion`. El contador no la importa. |
| D7 | La prueba de cadenas prohibidas suma `Marina`, `Mira`, `Teo` y `Theo`, con límite de palabra. | spec: §2. | Esos nombres se parecen a los del video. `\b` evita que «Mirador» dispare «Mira». |
| D8 | Al cambiar de perfil la cita anterior se reemplaza en el mismo frame. No hay una salida de opacidad de 120 ms superpuesta. La entrada con puntero sigue siendo 220 ms (`opacity` y `translateY`). | spec: §4.3 M1. AC-8. | Una salida superpuesta deja dos citas en el escenario. La región viva tiene que anunciar una sola. |

## 8. Criterios

Siguen los AC-1…AC-22 de la Spec de evaluación. El build cubre en Vitest la selección, el modo controlado, el teclado, el anuncio, el contador único, axe (`wcag2a`, `wcag2aa`, `wcag22aa`), el sizer, las iniciales, los estados, el SSR horizontal, las 19 escenas y las cadenas prohibidas. La altura en píxeles y el `scrollWidth` a 360 px se miden en los renders de `/frame`.
