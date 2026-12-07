import { formatCounterText } from "@/registry/retana/ui/animated-counter"

export type SpotlightMetric = {
  value: number
  label: string
  prefix?: string
  suffix?: string
  decimals?: number
}

export type SpotlightItem = {
  id: string
  quote: string
  author: string
  role?: string
  organization?: string
  avatarSrc?: string
  metric?: SpotlightMetric
  lang?: string
}

const HONORIFIC = /^(dr|dra|sr|sra|srta|ing|lic|prof|mr|mrs|ms)\.?$/i
const SUFFIX = /^(jr|sr|ii|iii|iv)\.?$/i

export function resolveValue(items: readonly Pick<SpotlightItem, "id">[], value: string | undefined) {
  const seen = new Set<string>()
  const unique = items.filter((item) => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
  const first = unique[0]
  if (!first) return ""
  if (value !== undefined && unique.some((item) => item.id === value)) return value
  return first.id
}

export function initialsOf(author: string) {
  if (/^\p{Extended_Pictographic}/u.test(author.trim())) return ""
  const segmenter = new Intl.Segmenter(undefined, { granularity: "word" })
  const words = [...segmenter.segment(author)]
    .filter((part) => part.isWordLike)
    .map((part) => part.segment)
    .filter((word) => !HONORIFIC.test(word) && !SUFFIX.test(word))
  const first = words[0]
  if (!first) return ""
  const last = words.length > 1 ? words[words.length - 1] : ""
  const start = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(first)][0]?.segment ?? ""
  const end = last ? ([...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(last)][0]?.segment ?? "") : ""
  if (/\p{Extended_Pictographic}/u.test(start)) return ""
  return `${start}${end}`.toLocaleUpperCase("en-US")
}

export function metricText(metric: SpotlightMetric | undefined, locale: string) {
  if (!metric || !Number.isFinite(metric.value)) return null
  return formatCounterText(metric.value, {
    prefix: metric.prefix,
    suffix: metric.suffix,
    decimals: metric.decimals,
    locale,
  })
}

export function viewState(loading: boolean | undefined, error: string | undefined, count: number) {
  if (loading) return "loading" as const
  if (error) return "error" as const
  if (count === 0) return "empty" as const
  return "filled" as const
}

export function byline(role: string | undefined, organization: string | undefined) {
  return [role?.trim(), organization?.trim()].filter(Boolean).join(" · ")
}

export const SPOTLIGHT_SIDE_MIN_PX = 768
