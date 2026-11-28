---
artifact_id: spec-unslop-dashboard-craft
owner: builder
spec_id: unslop-dashboard-craft
version: 1.0.0
profile: LITE
states: [default, featured, optin_sparkline, no_base, long_base, empty, i18n_long]
---

# unslop-dashboard-craft · spec LITE

- spec_id: `unslop-dashboard-craft` · ui-system 4.0.0 · Interaction flow: NO (ajuste de piezas existentes, sin pantalla ni flujo nuevo)
- **Profile**: LITE
- **States**: default, featured, optin_sparkline, no_base, long_base, empty, i18n_long
- Decisión: Eduardo, "Va, trabajo end to end y mételo al sistema UI" (2026-11-28, t150u), sobre la propuesta `0004-unslop-learnings` (hallazgos en CPL bf1682d4).
- Constructor: Retana UI · Design Engineer. Auditor: pendiente (no es el constructor). Las reglas nuevas viajan al hub por VibeBot; este PR no toca el hub.
- Fuente de criterios: unslop de Damir Sokolovsky (@heydamir), CC BY 4.0, <https://github.com/heydamir/unslop>. Cambios: no se copió código ni texto; se redujeron a chequeos propios (ver `NOTICE`).

## Brief

- **Qué:**
  1. `StatCard` ya no pinta mini-gráfico bajo la cifra por defecto (RUI-STAT-001). `showSparkline` lo devuelve (opt-in, desaconsejado). `featured` agranda la cifra.
  2. `MetricCard` acepta `comparisonLabel` y exporta `metricCardComparisonEs` / `metricCardComparisonEn` (RUI-COPY-001). El delta lleva su base: "+12 % vs el mes pasado".
  3. `OverviewDashboard` rompe la fila de 4 gemelas con una protagonista (RUI-LAYOUT-010): `featureFirst` (por defecto sí), `OverviewStat.featured`, `showSparkline`.
  4. Previews de `overview-dashboard` y `admin-charts` sin barras h-1/h-1.5 decorativas y sin texto bajo 12 px (RUI-TYPE-001). Etiquetas de hora del `Heatmap` de 10 a 12 px.
  5. Revisión de RUI-TYPE-002 (versalitas con tracking) y RUI-CHROME-001 (degradados, glow, pulso) en las piezas tocadas: no apareció nada; queda cubierto por el barrido `UDC-SWEEP-*`.
- **Para qué:** que los tableros que salgan del registro no parezcan plantilla: cifra + delta con base, una protagonista, sin relleno decorativo.
- **Alcance:** `registry/ui/{admin-charts,metric-card,overview-dashboard}.tsx`, `registry/blocks/{admin-kit,proposal-dashboard}.tsx`, demos y previews de las tres piezas, `registry.json` (api, usage, docs), `NOTICE`, artefactos de `registry:build`.
- **Fuera:** `stat-sparkline-card` y `sparkline` (su razón de ser es el mini-gráfico), temas, tokens, otras piezas, el hub.
- **Compatibilidad (API pública):**
  - Todo prop nuevo es opcional. `sparkline` sigue existiendo en `StatCard` y `OverviewStat`.
  - **Cambio de comportamiento por defecto:** `StatCard`/`OverviewDashboard` ya no dibujan el mini-gráfico aunque haya `sparkline`; quien lo quiera pasa `showSparkline`. Es el cambio pedido (RUI-STAT-001).
  - `OverviewDashboard`: con 2+ métricas la primera lidera; `featureFirst={false}` devuelve la cuadrícula pareja anterior.
  - `MetricCard`: sin `comparisonLabel` todo queda igual; no se inventa ninguna base.

## Criterios de aceptación

| AC | Criterio | Medida | Prueba |
|---|---|---|---|
| AC-1 | Sin mini-gráfico por defecto | `StatCard` con `sparkline` y sin `showSparkline`: 0 `svg`; con `showSparkline`: 1 `svg` `aria-hidden` | `UDC-STAT-DEFAULT`, `UDC-STAT-OPTIN`, `UDC-OV-NOSPARK`, `UDC-OV-OPTIN` |
| AC-2 | El delta lleva su base | `+12 % vs el mes pasado` en es-MX y `vs last month` en EN, junto al badge; sin base no se inventa | `UDC-METRIC-BASE`, `UDC-METRIC-PRESETS`, `UDC-METRIC-NOBASE`, `UDC-METRIC-NOCHANGE`, `UDC-DEMO-ES`, `UDC-DEMO-EN` |
| AC-3 | La base se lee | 12 px mínimo, `text-muted-foreground` (o `text-background/80` sobre la tarjeta invertida), envuelve una cadena larga sin espacios | `UDC-METRIC-SIZE`, `UDC-METRIC-FEATURED`, `UDC-METRIC-LONG`, capturas 390 px |
| AC-4 | Una protagonista | con 2+ métricas exactamente una `data-featured`; `featured` explícito gana; `featureFirst={false}` y 1 métrica: ninguna | `UDC-STAT-FEATURED`, `UDC-OV-HIERARCHY`, `UDC-OV-EXPLICIT`, `UDC-OV-FEATURE-OFF`, `UDC-OV-ONE`, `UDC-OV-NOTWINS` |
| AC-5 | Previews limpias | sin `.h-1`/`.h-1.5`, sin texto bajo 12 px, jerarquía en la fila | `UDC-PREVIEW-*`, `UDC-SWEEP` |
| AC-6 | Oficio de rótulos y cromo | 0 `uppercase`/`tracking-wide*`, 0 degradados, 0 `animate-pulse` en las piezas tocadas | `UDC-SWEEP-CASE`, `UDC-SWEEP-CHROME` |
| AC-7 | Contrato y atribución | `registry.json` documenta las props nuevas; `public/r` al día; `NOTICE` y `docs` atribuyen a unslop (CC BY 4.0) con nota de cambios | `UDC-API-*`, `UDC-NOTICE`, `UDC-DOCS` |
| AC-8 | La tarjeta `featured` se lee | cifra, etiqueta, contexto, badge y base con `text-background` sobre `bg-foreground` (antes: cifra negra sobre negro, ya en CPL bf1682d4) | `UDC-FEAT-*`, `UDC-METRIC-FEATURED`, capturas del estrés |
| AC-9 | Sin overflow ni salto | 0 px de overflow horizontal a 390 y 1280, claro y oscuro; con reduced-motion sin movimiento | capturas del harness 21db9481 (`renders.yaml`) |

## Estados

| Estado | Qué se ve | Prueba |
|---|---|---|
| default | cifra + delta + base; sin mini-gráfico | `UDC-STAT-BASE`, capturas |
| featured | cifra de 36 px (`text-4xl`) en la tarjeta ancha de la fila | `UDC-STAT-FEATURED`, capturas |
| optin_sparkline | mini línea a la derecha del delta | `UDC-STAT-OPTIN` |
| no_base | el badge solo, como antes | `UDC-METRIC-NOBASE` |
| long_base | la base envuelve a otra línea sin desbordar | `UDC-METRIC-LONG`, `StressCases` |
| empty | `MetricCard` sin cambio: sin badge ni base | `UDC-METRIC-NOCHANGE` |
| i18n_long | etiqueta de 60 caracteres sin espacios envuelve (`wrap-anywhere`) | capturas (`StressCases`) |

## Movimiento

- Sin movimiento nuevo. La base del delta no anima; el badge conserva su entrada actual y respeta `prefers-reduced-motion` (duración 0).

## Rojo y verde

- Rojo declarado en `ui-tests/expected-red.yaml` (spec `unslop-dashboard-craft`): 35 fallan y 30 pasan sobre CPL bf1682d4. Los que pasan en rojo son contratos que ya se cumplían.
- Ronda de arreglo 1 (hallazgo de las capturas propias, RUI-CONTRAST-001): `MetricCard featured` ya era ilegible en CPL (cifra y badge del color del fondo normal sobre `bg-foreground`). Rojo 3 fallan y 1 pasa (`__tests__/unslop-metric-card-featured.test.tsx`), verde en el commit siguiente. Ninguna pieza del repo usa `featured` hoy, así que el cambio de apariencia no afecta a consumidores conocidos.
- Las reglas candidatas (RUI-STAT-001, RUI-COPY-001/002, RUI-CHROME-001, RUI-TYPE-002, RUI-LAYOUT-010, RUI-CHART-001, RUI-ICON-001, RUI-ANIM-LOOP-001) viven en `propuesta/0004-unslop-learnings.md` y se promueven al hub por VibeBot, no desde este PR.
