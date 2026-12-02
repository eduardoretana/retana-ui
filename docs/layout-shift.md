# Layout shift (CLS) en las piezas

Una pieza no debe moverse sola mientras carga ni cuando cambia su contenido. Este documento dice cómo se mide, cuál es el tope y qué patrón arregla cada causa.

Fuente de la idea: la skill `fix-layout-shift` de Emil Kowalski (MIT, `emilkowalski/skills@cbf2854`, PR #58). Aquí solo hay código y texto propios.

## Cómo se mide

```bash
pnpm build && pnpm start -p 3000 &
pnpm exec playwright install chromium   # una vez
pnpm cls -- --base http://127.0.0.1:3000 --check
pnpm skeletons -- --base http://127.0.0.1:3000 --check
```

- `scripts/measure-cls.ts` abre cada ruta de `app/examples/*` (y `/`) con la Layout Instability API, red Slow 4G, caché apagada y CPU ×4 en móvil.
- Anchos: 390 px (móvil) y 1440 px (escritorio). Tras la carga espera 2,5 s y recorre la página hacia abajo (hasta 8 pantallas).
- `scripts/cls-lib.ts` hace las cuentas y compara contra `ui-tests/cls-budget.json`. Tiene pruebas en `__tests__/cls-lib.test.ts`.
- Playwright es devDependency (1.57.0). `CLS_PLAYWRIGHT` apunta a otra instalación si hace falta.
- `--shard i/n` mide solo la parte i de n de las rutas, con reparto estable.

## En CI

`.github/workflows/cls.yml` corre en cada pull request y en cada push a `CPL`, sin secretos y con `contents: read`:

1. `build` (tope de 15 min): `pnpm install --frozen-lockfile` y `pnpm build`; sube `.next` sin la caché como artefacto.
2. `cls` (4 shards en paralelo, tope de 20 min cada uno): baja el build, levanta `pnpm start` y corre `pnpm cls -- --check --shard i/4` contra `ui-tests/cls-budget.json`.
3. `skeletons` (tope de 20 min): misma base y `pnpm skeletons -- --check` contra `ui-tests/skeleton-parity.json`.

Cada job sube su JSON de medición aunque falle.

## Tope

- Toda ruta debe quedar por debajo de **0,1** en los dos anchos (el umbral "bueno" de web.dev).
- Las rutas con un shift ya medido viven en `known` con su valor y su causa. Su tope es ese valor más 0,005: **no pueden empeorar**. Si mejoran más de 0,05 el comando lo avisa para bajar el valor.
- Hoy `known` está vacío. Las cuatro rutas que estaban ahí bajaron del tope y salieron:

| Ruta | Antes (390 / 1440) | Después (390 / 1440) | Arreglo |
|---|---|---|---|
| `/examples/slope-chart` | 0,5712 / 0,2632 | 0 / 0 | Alto de la gráfica reservado desde el primer pintado; el SVG se dibuja dentro al medir. |
| `/examples/pinned-steps` | 0 / 0,4773 | 0 / 0 | El modo fijado lo decide `@media (min-width)` en el HTML del servidor; el JS solo refina. |
| `/examples/adaptive-table` | 0,3392 / 0,0529 | 0,0053 / 0,0049 | Columnas decididas con `@container` antes de medir; el demo deja de fijar 720 px en móvil. |
| `/examples/command-palette` | 0,1091 / 0,0308 | 0 / 0 | cmdk pintaba "Sin resultados" en el servidor; ahora el vacío solo se muestra tras hidratar o sin ítems. |
- Una ruta que no carga (HTTP distinto de 200 o error de navegación) falla.
- Nueva pieza o cambio de pieza: si aparece un shift, se arregla; solo se agrega a `known` con causa y decisión de quien lo aprueba, igual que `docs/color-exceptions.md`.

## Qué no ve la medición

La API ignora los cambios que solo usan `transform`, los iframes de otro origen, los elementos que crecen sin empujar nada y lo que pasa fuera de pantalla. Un 0 no prueba que la pieza sea estable: prueba que no hubo un shift que la API cuente en esas condiciones. Los cambios tras una interacción (copiar, seguir, abrir) no entran en la pasada de carga; se miden con el ancho del control antes y después.

## Causas y arreglos

| Causa | Síntoma | Arreglo |
|---|---|---|
| Un hook de viewport (`matchMedia`, `useSyncExternalStore` con snapshot fijo en servidor, `useMinWidth`) decide el layout | El HTML llega en móvil y salta a escritorio tras hidratar | Breakpoints de CSS (`lg:`) o container queries de Tailwind v4 (`@max-[399.98px]`, `@min-[400px]`). El JS solo para lo que el CSS no puede decidir. |
| Un `ResizeObserver` decide el layout y empieza sin medida | Primer pintado con otro layout | Que el primer pintado sea el de CSS y el observer solo refine. Ver `registry/ui/adaptive-table.tsx` (`adaptiveTableCss`). |
| Skeleton con otra altura que el contenido | La página salta al llegar los datos | `LoadingVeil`: el contenido real se pinta debajo, invisible e inerte, y el skeleton lo cubre con su mismo tamaño. Sin datos todavía, `loadingRows` aproxima. |
| Una etiqueta cambia de texto (Copy → Copied, Follow → Following) | El botón cambia de ancho y mueve a sus vecinos | Las dos etiquetas en la misma celda de una grilla; la inactiva con `invisible` y `aria-hidden`. El botón mide siempre lo de la más ancha. |
| Imagen o fuente sin reservar espacio | Salto al llegar el archivo | `width`/`height` o `aspect-ratio`; `next/font` ya genera el ajuste de la fuente de respaldo. |

### Etiquetas que cambian

```tsx
<Button aria-label={copied ? copiedLabel : copyLabel}>
  {copied ? <Check /> : <Copy />}
  <span className="inline-grid">
    <span className={cn("col-start-1 row-start-1", copied && "invisible")} aria-hidden={copied || undefined}>{copyLabel}</span>
    <span className={cn("col-start-1 row-start-1", !copied && "invisible")} aria-hidden={!copied || undefined}>{copiedLabel}</span>
  </span>
</Button>
```

Con esto el ancho no depende del idioma ni de la etiqueta que se pase por props.

## Skeletons del tamaño del contenido

`registry/lib/loading-veil.tsx` exporta `LoadingVeil({ active, label, children, className? })`:

- Inactivo, devuelve los hijos tal cual.
- Activo, pinta los hijos con `invisible`, `aria-hidden` e `inert` dentro de una columna flex que hereda el `gap` y la alineación del padre, y encima un skeleton `absolute inset-0`. Anuncia `label` con `role="status"`. Solo anima la opacidad del pulso (`animate-pulse`, apagado con `motion-reduce`).

Regla en las piezas: con `loading` y datos, el contenido va bajo el velo y el alto es exacto. Con `loading` y sin datos, queda el skeleton de antes; en las listas `loadingRows` dice cuántas filas pintar. El alto exacto solo se logra si el host pasa los datos que ya tiene (o un borrador) mientras carga.

Pruebas:

- `pnpm skeletons -- --check` mide en navegador el marco de cada escena `?scene=loading` al primer pintado contra el contenido que la reemplaza (la escena llena, o la misma escena cuando se resuelve sola), a 390 y 1440 px, con ±2 px de tolerancia. Lista y tolerancia: `ui-tests/skeleton-parity.json`.
- `__tests__/skeleton-parity.test.tsx` compara en jsdom la estructura de la escena de carga con la llena en las 28 piezas que usan el velo.

### Cambios de API

| Pieza | Prop nuevo o cambiado | Default | ¿Rompe? |
|---|---|---|---|
| agent-cursors, agent-graph, autonomy-dial, cited-answer, context-map, context-window, decision-tree, inline-diff, prompt-library, review-center | `loadingRows?: number` (nuevo) | `1` | No |
| agent-inbox, agent-lanes, agent-ledger, agent-plan, agent-queue, agent-steering, conflict-radar, decision-inbox, delegate-board, memory-panel, parallel-attempts, plan-vs-actual, trace-waterfall | `loadingRows?: number` (nuevo) | `2` | No |
| fan-out-grid | `loadingRows?: number` (nuevo) | `4` | No |
| Las 24 de arriba más approval-card, email-draft, message-actions, permission-request, expandable-table, planning-grid, time-off-request, time-off-stats | `loading` con datos: antes reemplazaba el contenido por el skeleton; ahora lo pinta bajo `LoadingVeil` | — | No en la API. Sí en el DOM mientras carga: el contenido existe (oculto e inerte). Una prueba del host que esperaba no encontrarlo debe mirar `aria-hidden` o el `role="status"`. |
| agent-plan | El formulario "Agregar un paso" queda bajo el velo mientras carga en vez de desaparecer | — | No |
| expandable-table, planning-grid, time-off-request, time-off-stats | El skeleton sin datos suma `role="status"` a su `aria-label` | — | No |
| tool-approval | `hint` pasa a su propia línea; los botones quedan a la derecha en la línea de abajo | — | No en la API. Cambio visual: la fila de acciones ya no se reacomoda cuando cambia el largo de la pista. |
| 32 ítems del registro (los de arriba) | Nuevo archivo `registry/lib/loading-veil.tsx` (`@lib/loading-veil.tsx`) | — | No. `shadcn add` lo instala con la pieza. |
| adaptive-table | Exporta `AdaptiveLayout`, `adaptiveLayouts(columns)` y `adaptiveTableCss(scope, columns)` | — | No (solo agrega) |
| pinned-steps | Exporta `pinnedStepsCss(scope, minWidth)` | — | No (solo agrega) |
| slope-chart, command-palette, page-header, contact-section, gauge-studio/code-drawer | Sin cambio de props | — | No |

usage-meter y candidate-card no cambian: la diferencia estaba en sus escenas del catálogo (`app/examples/*/scenes.tsx`), que ahora mantienen el alto.

## Estado

Las piezas arregladas en este ciclo y las que quedan en `known` están en `ui/specs/cls-gate-layout-shift.md`.
