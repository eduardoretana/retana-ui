# Testimonio destacado

La fila `Testimonial` de `admin-kit` (`quote`, `name`, `role`, `avatarUrl`) se adapta así:

```ts
const item = {
  id: row.id,
  quote: row.quote,
  author: row.name,
  role: row.role,
  avatarSrc: row.avatarUrl,
}
```

La pieza no lee Supabase ni el panel de administración. El anfitrión pasa `items` ya armados.
