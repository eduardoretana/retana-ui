export default function OverviewDashboardPreview() {
  return (
    <div className="flex h-full min-h-36 flex-col gap-2 bg-background p-3 text-xs">
      <p className="font-medium">Resumen</p>
      <div className="grid grid-cols-[3fr_2fr] gap-2">
        <div data-featured="" className="flex min-w-0 flex-col justify-between rounded-md border border-border p-2">
          <p className="text-muted-foreground">Visitantes</p>
          <p className="text-2xl font-semibold tabular-nums">1.284</p>
          <p className="text-muted-foreground wrap-anywhere">+17 % vs semana ant.</p>
        </div>
        <div className="flex min-w-0 flex-col justify-between gap-1">
          {[
            ["Páginas", "2.408"],
            ["Llamadas", "4"],
          ].map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-2 rounded-md border border-border px-2 py-1">
              <span className="min-w-0 truncate text-muted-foreground">{label}</span>
              <span className="font-semibold tabular-nums">{value}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid min-h-8 flex-1 grid-cols-[2fr_1fr] gap-2">
        <div className="rounded-md border border-border" />
        <div className="rounded-md border border-border p-2 text-muted-foreground">Próximas llamadas</div>
      </div>
    </div>
  )
}
