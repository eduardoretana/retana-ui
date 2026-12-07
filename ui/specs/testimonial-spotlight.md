---
artifact_id: spec-testimonial-spotlight
owner: lead
spec_id: testimonial-spotlight
version: 1.0.0
status: alineada con el build del PR #92
profile: STANDARD
states: [filled, selected-last, empty, loading, error, single, many, long-quote, no-avatar, no-metric, partial, i18n-long, rtl, en, narrow, reduced, controlled, side, dark]
interaction_flow: SÍ
direction:
  mode: visual
  references:
    - {reference_id: REF-ship-testimonials-rest, screen_id: testimonial-spotlight, path: ui/direction/testimonial-spotlight/REF-ship-testimonials-rest.png, kind: image, status: current, valid_for_spec_version: "1.0.0", license: "Clean-room de Ship (shadcn/studio, plantilla de pago). Este frame es un render propio de la pieza. No incluye código, textos, nombres, cifras ni assets de Ship."}
    - {reference_id: REF-ship-testimonials-selected, screen_id: testimonial-spotlight, path: ui/direction/testimonial-spotlight/REF-ship-testimonials-selected.png, kind: image, status: current, valid_for_spec_version: "1.0.0", license: "Ídem. Render propio del estado seleccionado."}
data:
  fixture: ui/direction/fixtures/testimonial-spotlight.yaml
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

## 8. Criterios de aceptación

| AC | texto | medida | prueba |
|---|---|---|---|
| AC-1 | Selección única y no controlado | Clic en el perfil i: exactamente 1 tab con aria-selected=true; el panel muestra la cita i; onValueChange(id) se llama 1 vez; no se llama al montar, al re-clic en el mismo id ni al cambiar items | Vitest + RTL userEvent |
| AC-2 | Controlado | Con value, el clic llama onValueChange(id) pero la selección no cambia hasta que el padre cambia value; value inexistente cae al primero, sin lanzar; id duplicado gana el primero | Vitest tabla |
| AC-3 | Semántica | tablist con nombre (de label), cada tab con aria-controls, 1 tabpanel con aria-labelledby del tab activo y tabindex=0; roving (tabindex 0 solo en el activo); axe 0 violaciones wcag2a, wcag2aa, wcag22aa en las 4 combinaciones claro/oscuro × 1280/390 | Vitest + axe; Playwright + axe |
| AC-4 | Teclado | Horizontal: flechas mueven foco y selección con vuelta; vertical: arriba/abajo; Inicio/Fin al extremo; las flechas no usadas siguen desplazando la página (defaultPrevented === false); Tab pasa del selector al panel; en RTL flecha izquierda = siguiente; document.activeElement es la pestaña tras elegir; el foco no se mueve al cambiar value desde fuera | Playwright keyboard + RTL |
| AC-5 | Anuncio | Tras cambiar de perfil, el role=status contiene announce(item, metricText) una sola vez (debounce 300 ms: 5 pulsaciones en menos de 300 ms dan 1 aviso con el último); no hay aviso al montar; el panel visible no tiene aria-live | Vitest con timers falsos |
| AC-6 | Métrica con animated-counter | La métrica se pinta con AnimatedCounter importado; el archivo nuevo no contiene useMotionValue, Intl.NumberFormat ni un segundo contador; files del registry no incluye animated-counter.tsx; el nodo data-slot=animated-counter conserva su identidad al elegir otro perfil; su texto sr-only es prefix+valor+suffix formateado con locale | Vitest (identidad de nodo, texto) + grep en CI |
| AC-7 | Movimiento reducido | 7a con prefers-reduced-motion reduce: tras elegir, document.getAnimations().length === 0 en un frame o menos, la métrica ya muestra el valor final y la cita cambia solo con opacity (≤ 120 ms, sin transform). 7b lo mismo con la preferencia explícita reducir de motion-preference sin preferencia del sistema | Playwright emulateMedia reducedMotion + getAnimations; 7b en la suite del contador |
| AC-8 | Presupuesto de movimiento | En archivos nuevos solo se animan transform y opacity; entrada ≤ 240 ms, salida ≤ 120 ms; 0 movimiento en selección por teclado; anim_perf_lint 0 señales; sin transition-all, sin will-change, sin y/x de motion | anim_perf_lint + grep + Playwright getAnimations tras keyboard.press |
| AC-9 | Altura estable | Para cada item, la altura del root difiere ≤ 1 px de la de cualquier otro item, a 1280 y 390, incluida la fixture long-quote y no-metric; el elemento bajo la pieza no se mueve más de 1 px al elegir | Playwright getBoundingClientRect por item |
| AC-10 | Cita larga | Cita de 600 caracteres: ≤ 6 líneas desde 48rem y 8 por debajo, con Leer más solo si se recorta; aria-expanded correcto; texto completo en el DOM; se colapsa al cambiar de perfil; sin scrollWidth mayor que clientWidth a 390 | Vitest (ResizeObserver mock) + Playwright |
| AC-11 | Datos incompletos | Sin avatar o con avatarSrc roto: iniciales correctas (Dra. Itzel Quiroz da IQ, el sufijo III no entra, emoji da ícono); sin rol u organización no hay separadores huérfanos; sin métrica no hay caja vacía y AC-9 se cumple | Vitest initialsOf + escena no-avatar, partial y no-metric |
| AC-12 | Cantidad | 0 da empty; 1 sin tablist; 12 todos alcanzables por teclado; 24 con scrollWidth de la página ≤ viewport y la pestaña elegida visible en el rail | Vitest + Playwright en /stress |
| AC-13 | Objetivos y foco | Cada tab ≥ 44 × 44 px CSS (mínimo, crece con el contenido; ≥ 24 px siempre); el anillo de foco ≥ 3:1 contra el fondo en claro y oscuro y no se recorta por el rail con scroll | Playwright (medidas) + contrast_pairs |
| AC-14 | Contraste | Texto sobre tarjeta en reposo, hover y seleccionada ≥ 4.5:1; borde o marca de selección ≥ 3:1; métrica y etiqueta ≥ 4.5:1; en claro y oscuro | contrast_pairs desde los tokens + axe color-contrast |
| AC-15 | Tokens | 0 hex, rgb, oklch, clases de paleta o cssVars en registry/; radios y sombras solo por tokens del host | pnpm registry:build (validate-registry.ts) + token_scale + grep |
| AC-16 | i18n y RTL | labels es-MX y EN completos; en dir=rtl la métrica 900 se ve 900, prefijo y sufijo en su lado lógico; la cita usa dir=auto; propiedades lógicas sin left/right físicos | Vitest (tipos + claves) + Playwright RTL |
| AC-17 | Estados | loading: skeleton con aria-busy y copy; error: empty-state con Reintentar que llama onRetry; empty: copy. loading prevalece sobre error y empty | Vitest tabla viewState + 3 escenas |
| AC-18 | Responsive | A 390 y 360 px: documentElement.scrollWidth ≤ innerWidth en las 19 escenas, claro y oscuro; en 320 solo la página de estrés sin desbordar; selector = rail con scroll-snap | Playwright por escena |
| AC-19 | Catálogo y licencias | pnpm registry:build pasa; NOTICE y docs del item contienen la nota clean-room; ninguna cadena prohibida de la sección 2 | registry:build + Vitest sobre el árbol |
| AC-20 | Dependencias | Solo motion y lucide-react (sin paquete nuevo); registryDependencies las de la sección 6; sin @supabase/*; sin copia ni edición de @retana/* | registry:build + lint de importaciones |
| AC-21 | SSR e hidratación | renderToString no toca window; el primer render es el layout angosto u horizontal; sin advertencias de hidratación; useId estable | Vitest renderToString + Playwright |
| AC-22 | Dirección | direction-map.md con una cita por desviación; las dos variantes capturadas a 1280 y 390, claro y oscuro; selection.md con scorecard | Revisión del Auditor + check_verdict |
