export default function AdminChartsPreview() {
  return (
    <div className="grid h-full min-h-36 grid-cols-2 gap-2 bg-background p-3 text-xs">
      <div className="min-w-0 rounded-md border border-border p-2">
        <p className="text-muted-foreground">Visitantes</p>
        <p className="text-base font-semibold tabular-nums">1.284</p>
        <p className="mt-1 text-muted-foreground wrap-anywhere">+17 % vs semana ant.</p>
      </div>
      <div className="min-w-0 rounded-md border border-border p-2">
        <p className="text-muted-foreground">Clics</p>
        <p className="text-base font-semibold tabular-nums">86</p>
        <p className="mt-1 text-muted-foreground wrap-anywhere">+23 % vs semana ant.</p>
      </div>
      <div className="col-span-2 flex h-10 items-end gap-1">
        {[40, 70, 55, 90, 60, 80].map((height) => (
          <span key={height} className="flex-1 rounded-sm bg-chart-1/70" style={{ height: `${height}%` }} />
        ))}
      </div>
    </div>
  )
}
