# image-cropper

Recorte de imagen con canvas propio. El anfitrión pasa un `File` o una URL y recibe un `Blob` más un data URL. No hay dependencia de recorte: `react-easy-crop` fue solo referencia de comportamiento (arrastre, zoom, proporción, recorte redondo) y no se instaló. shadcn/studio (MIT + Commons Clause) fue solo referencia funcional. No se copió código, datos de ejemplo, iconos ni assets.

## Instalar

```bash
npx shadcn@latest add @retana/image-cropper
```

Trae `registry/ui/image-cropper.tsx` y `registry/lib/image-cropper.ts`. Reutiliza `button` y `slider` del anfitrión. Si `shadcn add` pregunta si debe sobrescribirlos, responde **no**.

## Uso

```tsx
<ImageCropper
  src={file}
  aspect="square"
  mask="circle"
  locale="es"
  download
  onCrop={({ blob, dataUrl }) => save(blob, dataUrl)}
/>
```

`media-library`, `magnetic-dropzone` y `lightbox` no cambian: el anfitrión compone.

## Comportamiento

- Proporciones: `free`, `square` (1:1), `portrait` (4:5 o 3:4), `wide` (16:9).
- Máscara rectangular o circular. La circular fuerza un encuadre cuadrado, pensado para un diálogo de avatar.
- El paneo mueve la imagen dentro del encuadre. Ratón, touch (`touch-action: none`) y teclado: flechas, Mayús para paso grande, Alt para paso fino.
- Zoom, rotación de 90° o libre, volteo horizontal y vertical, Restablecer.
- Cuadrícula 3×3 mientras hay arrastre o interacción, sobre fondo atenuado.
- Exportación PNG, JPEG y WebP con canvas propio. `onCrop` y `onExport` reciben `{ blob, dataUrl, width, height, type, mask }`.

## Fuera de v1

Presets de impresión o Desktop/Mobile, vista previa de link social, historial deshacer/rehacer. Restablecer sí está.

## Tema y movimiento

Solo clases semánticas del anfitrión. El canvas lee `--background` en tiempo de ejecución. Sin cssVars, sin tema propio. `prefers-reduced-motion` quita las transiciones de `transform` y `opacity`.

## Idioma

El cromo por defecto es es-MX. `locale="en"` usa `imageCropperLabelsEn`. `labels` pisa cualquier cadena.
