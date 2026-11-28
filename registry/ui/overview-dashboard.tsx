"use client"

import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatCard, TrendChart, type TrendPoint } from "@/registry/retana/ui/admin-charts"
import type { ChartTone } from "@/registry/retana/lib/chart-tone"

export type OverviewStat = {
  id: string
  label: string
  value: number
  previous?: number
  sparkline?: readonly number[]
  tone?: ChartTone
  /** Comparison base shown after the delta, e.g. "vs la semana anterior". */
  caption?: string
  /** Lead metric. When any stat sets it, only those stats lead; otherwise `featureFirst` decides. */
  featured?: boolean
}

export type OverviewCount = {
  label: string
  value: number
  href?: string
}

export type OverviewUpcoming = {
  id: string
  title: string
  meta: string
}

export type OverviewDashboardProps = {
  stats: readonly OverviewStat[]
  /**
   * Make the first stat the lead metric when none sets `featured`, so the row is not four
   * identical cards. Pass `false` to keep the even grid. Default `true`.
   */
  featureFirst?: boolean
  /** Draw each stat's `sparkline` data. Discouraged: the delta and its base already carry the trend. Default `false`. */
  showSparkline?: boolean
  trend: readonly TrendPoint[]
  upcoming: readonly OverviewUpcoming[]
  counts: readonly OverviewCount[]
  onOpen?: (href: string) => void
  title?: string
  trendTitle?: string
  upcomingTitle?: string
  countsTitle?: string
  emptyUpcoming?: string
  visitorsLabel?: string
  viewsLabel?: string
  className?: string
}

export function OverviewDashboard({
  stats,
  featureFirst = true,
  showSparkline = false,
  trend,
  upcoming,
  counts,
  onOpen,
  title = "Overview",
  trendTitle = "This week",
  upcomingTitle = "Next calls",
  countsTitle = "On the site",
  emptyUpcoming = "Nothing scheduled.",
  visitorsLabel = "Visitors",
  viewsLabel = "Page views",
  className,
}: OverviewDashboardProps) {
  const explicit = stats.some((stat) => stat.featured === true)
  const leads = (stat: OverviewStat, index: number) =>
    explicit ? stat.featured === true : featureFirst && stats.length > 1 && index === 0
  const hierarchy = stats.some(leads)
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
      <div
        data-slot="overview-stats"
        className={cn("gap-3", hierarchy ? "flex flex-wrap" : "grid sm:grid-cols-2 xl:grid-cols-4")}
      >
        {stats.map((stat, index) => (
          <StatCard
            key={stat.id}
            label={stat.label}
            value={stat.value}
            previous={stat.previous}
            sparkline={stat.sparkline}
            showSparkline={showSparkline}
            featured={hierarchy && leads(stat, index)}
            tone={stat.tone}
            caption={stat.caption}
            className={hierarchy ? (leads(stat, index) ? "max-w-full grow-[2] basis-96" : "grow basis-48") : undefined}
          />
        ))}
      </div>
      <div className="grid gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <TrendChart
          points={trend}
          title={trendTitle}
          visitorsLabel={visitorsLabel}
          viewsLabel={viewsLabel}
        />
        <Card>
          <CardHeader>
            <CardTitle>{upcomingTitle}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground">{emptyUpcoming}</p>
            ) : (
              upcoming.map((item) => (
                <div key={item.id} className="flex flex-col">
                  <span className="text-sm font-medium">{item.title}</span>
                  <span className="text-xs text-muted-foreground">{item.meta}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{countsTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {counts.map((item) => (
              <li key={item.label}>
                {item.href && onOpen ? (
                  <button
                    type="button"
                    onClick={() => onOpen(item.href!)}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left hover:bg-muted"
                  >
                    <span className="text-sm">{item.label}</span>
                    <span className="text-sm font-medium tabular-nums">{item.value}</span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between px-2 py-2">
                    <span className="text-sm">{item.label}</span>
                    <span className="text-sm font-medium tabular-nums">{item.value}</span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
