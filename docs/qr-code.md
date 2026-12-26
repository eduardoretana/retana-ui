# qr-code

Código QR en SVG. El valor, la corrección `L | M | Q | H`, la forma del módulo (`square | dots | fluid | diamond`) y la del ojo (`sharp | soft | round`) son props. El SVG se regenera al cambiar `value`. Se puede descargar SVG o PNG.

## Clean-room

La idea funcional (payload, corrección, estilos, descarga) se observó en la documentación pública de shadcn/studio QR Code. Esa referencia es MIT + Commons Clause: no se copió código, datos de ejemplo, iconos ni assets.

La matriz la genera [uqr](https://github.com/unjs/uqr) 0.1.3, MIT:

- Copyright (c) Project Nayuki
- Copyright (c) 2023 Anthony Fu

El dibujo de módulos, ojos, tokens y exportación es propio. No se usa el SVG de uqr porque pinta negro y blanco con nombres de color. `qrcode` y `qr-code-styling` no son dependencias.

`two-factor-card` no cambia en este PR.

## Tema

Sin tema, cssVars ni colores literales. En claro: módulos `--foreground`, placa `--background`, ojos `--primary`. En oscuro la placa pasa a `--foreground` y los módulos a `--background`, para conservar contraste oscuro sobre claro y poder escanear. Los ojos usan `--primary-foreground`.

## Fuera de v1

Logo central, cuenta regresiva de pago, personalizador de demo, JPEG.
