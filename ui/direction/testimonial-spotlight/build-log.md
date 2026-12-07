# build-log · testimonial-spotlight

## needs

Un bloque de marketing en maestro-detalle: cita, autor y métrica grande, y un selector de perfiles. Al elegir, la cita cambia y la métrica rueda desde el valor anterior. No rota solo. Hereda el tema del host. Clean-room de Ship: idea, layout e interacción.

## spec_defect

La primera implementación invirtió A y B frente a §5, metió `useMotionPreference` dentro del contador y eso arrastró la dependencia a seis payloads, cortó la cita por caracteres y usó `Intl.NumberFormat` en el bloque. Esta ronda deja A=`below`, B=`side`, la prop `reduceMotion`, los helpers en `registry/lib` y el formato en `formatCounterText`.

El relleno `px-[0.08em]` por dígito, agregado para el recorte, separaba «62%» y «900». Se revirtió. Queda `min-w-max` y `overflow-visible`.

## candidates_detected

`animated-counter`, `empty-state`, `tabs`, `avatar`, `skeleton`, `button`, `motion-preference`, `lucide-react` `User`. No hay candidato local que ya sea un testimonio. `admin-kit` tiene el tipo `Testimonial` y solo se documenta el mapeo en `docs/testimonial-spotlight.md`.

## commands

| Comando | Resultado |
|---|---|
| `pnpm test` | El log comprometido es `ui-tests/logs/testimonial-spotlight.suite.log` |
| `pnpm typecheck:strict-host` | `registry/` con exactOptionalPropertyTypes y noUncheckedIndexedAccess |
| `pnpm registry:build` | Regenera `public/r` |
| `pnpm exec eslint` | Bloque, lib, contador y pruebas |
| `pnpm exec next build` | Incluye `/examples/testimonial-spotlight/frame` |

Los renders salen de esa ruta, con movimiento normal. Solo la escena `reduced` usa `prefers-reduced-motion: reduce`. El manifiesto de renders no se incluye a sí mismo.

AC-9 se mide en `ui/direction/testimonial-spotlight/probe.json`: altura del root al elegir cada perfil, delta en píxeles.

El rail a 1280 con 24 y con 120 perfiles se mide en `probe-rail-1280.json`. Cada paso de flecha, End y Home, en LTR y RTL, deja la pestaña activa completa dentro del rail. El teclado desplaza el overflow exacto y apaga `snap-x` durante el gesto: el snap devolvía la tarjeta al punto anterior y recortaba unos 88 px. `public/r/testimonial-spotlight.json` se regeneró con el `pb-1` del sizer.
