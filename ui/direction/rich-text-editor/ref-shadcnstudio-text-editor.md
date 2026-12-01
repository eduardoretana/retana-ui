# REF-shadcnstudio-text-editor

- kind: interaction (clean-room; solo comportamiento observado)
- fuente: anuncio público de @ShadcnStudio, `https://x.com/ShadcnStudio/status/2126670230126817453` (2026-11-28 07:31 CDMX), hilo raíz `https://x.com/ShadcnStudio/status/2126670004955517138`. Catálogo: `https://shadcnstudio.com/blocks/dashboard-and-application/text-editor`, 12 bloques **Text Editor**.
- licencia: Pro de shadcn/studio, no comprada. shadcn/studio: referencia clean-room, no se copió código ni assets. No se leyó código; no se copiaron textos, marcado, iconos, paleta, capturas ni datos del ejemplo. Las capturas de estudio quedaron fuera del repo.
- base del editor: Arc UI (MIT), sin cambios de licencia. El crédito sigue en el archivo, en `docs` del registro y en NOTICE.
- se tomó (idea e interacción): lista de tareas que se marca con clic; bloque de código con lenguaje y botón de copiar; pie con palabras y caracteres; un modo compacto para respuestas.
- no se tomó: barra fija de herramientas, menú de tamaño de fuente, color de texto, alineación, imágenes, tablas (van en el PR-2 con su propio diseño), resaltado de sintaxis ni la dependencia Tiptap.
- decisión técnica: Tiptap se descartó por peso (StarterKit 131.6 KB gz contra 14.4 KB del editor actual; medido con esbuild 0.28.2, minify, gzip -9). Ver `validacion-rte.md` en el box.
