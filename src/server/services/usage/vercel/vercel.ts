import { z } from "zod"

import {
  DAY_MS,
  HOUR_MS,
  USAGE_WINDOW_DAYS,
  VERCEL_TEXT_USAGE_UNITS,
  VERCEL_USAGE_KEY,
} from "#/packages/contracts"

import { fetchOk } from "../../providers/utils"
import type { UsageBoard, UsageCategory, UsageSource } from "../usage.types"

const EXPORT = "https://vercel.com/api/ai/leaderboard-export"
/** The last this-many complete UTC days. */
const REQUESTED_DAYS = 61

const MODALITIES = ["text", "image", "video"] as const
const BOARD_ORDER = ["text", "requests", "spend", "image", "video"] as const

const BOARDS = {
  text: { category: null, unit: VERCEL_TEXT_USAGE_UNITS.tokens },
  requests: { category: null, unit: VERCEL_TEXT_USAGE_UNITS.requests },
  spend: { category: null, unit: VERCEL_TEXT_USAGE_UNITS.spend },
  image: { category: "image", unit: "generationShare" },
  video: { category: "video", unit: "generationShare" },
} as const satisfies Record<string, { category: UsageCategory | null; unit: UsageBoard["unit"] }>

export type VercelModality = (typeof MODALITIES)[number]

const exportSchema = z.object({
  rows: z.array(
    z.object({
      date: z.iso.date(),
      name: z.string().trim().min(1),
      metric: z.string(),
      share_percent: z.number().finite(),
    }),
  ),
})

/** One model's share of one day's total, in %. */
export type VercelRow = { date: string; name: string; share: number }

export type VercelPayload = Record<VercelModality, Array<VercelRow>> &
  Partial<Record<"requests" | "spend", Array<VercelRow>>>

/** The models outside a day's top ten, which the export lists as one row. */
const OTHER = "other"

/** The export's daily shares grouped by their denominators. */
export function parseVercelExport(body: unknown, window?: UsageBoard["window"]) {
  const byMetric = new Map<string, Array<VercelRow>>()
  for (const { metric, date, name, share_percent } of exportSchema.parse(body).rows) {
    if (window && (date < window.from || date > window.to)) continue
    const rows = byMetric.get(metric) ?? []
    rows.push({
      date,
      name,
      share: Math.min(100, Math.max(0, share_percent)),
    })
    byMetric.set(metric, rows)
  }
  return byMetric
}

/**
 * A modality's daily board: a model's series is its share on each day the export lists it and
 * null on the days it doesn't, and its value is the mean share over the board's last
 * `USAGE_WINDOW_DAYS` published days, counting a day it isn't listed as 0. "Other" is part of each
 * day's total, which the shares already measure against, but not a row. Null without ranked rows.
 */
export function vercelBoard(
  rows: ReadonlyArray<VercelRow>,
  kind: keyof typeof BOARDS,
): UsageBoard | null {
  const dates = [...new Set(rows.map((row) => row.date))].toSorted()
  const end = dates.at(-1)
  if (end == null) return null
  const last = Date.parse(end)
  const from = isoDay(last - (REQUESTED_DAYS - 1) * DAY_MS)
  const published = dates.filter((date) => date >= from)
  const first = Date.parse(published[0])
  const days = Array.from({ length: (last - first) / DAY_MS + 1 }, (_, day) =>
    isoDay(first + day * DAY_MS),
  )

  const at = new Map(days.map((day, index) => [day, index]))
  const series = new Map<string, Array<number | null>>()
  for (const { date, name, share } of rows) {
    const day = at.get(date)
    if (day == null || name.toLowerCase() === OTHER) continue
    const held = series.get(name) ?? days.map(() => null)
    held[day] = Math.min(100, (held[day] ?? 0) + share)
    series.set(name, held)
  }

  const recent = published.slice(-USAGE_WINDOW_DAYS)
  const { category, unit } = BOARDS[kind]
  const ranked = [...series]
    .map(([name, values]) => ({
      id: name,
      name,
      maker: null,
      value: recent.reduce((sum, day) => sum + (values[at.get(day)!] ?? 0), 0) / recent.length,
      series: values,
    }))
    .filter((row) => row.value > 0)
    .toSorted((left, right) => right.value - left.value)
  if (ranked.length === 0) return null

  return {
    source: "vercel",
    kind: "api",
    category,
    unit,
    cadence: "day",
    days,
    window: { from: recent[0], to: recent.at(-1)! },
    asOf: recent.at(-1)!,
    rows: ranked,
  }
}

function isoDay(time: number) {
  return new Date(time).toISOString().slice(0, 10)
}

export class VercelUsage implements UsageSource<VercelPayload> {
  readonly name = "vercel"
  readonly displayName = "Vercel"
  readonly href = "https://vercel.com/ai-gateway/leaderboards"
  readonly kind = "api"
  readonly cacheKey = VERCEL_USAGE_KEY
  readonly refreshWindowMs = 6 * HOUR_MS

  attribution() {
    return "Vercel AI Gateway, CC BY 4.0"
  }

  boards(payload: VercelPayload) {
    return BOARD_ORDER.flatMap((kind) => {
      const board = vercelBoard(payload[kind] ?? [], kind)
      return board ? [board] : []
    })
  }

  validatePayload(payload: VercelPayload) {
    if (payload.text.length === 0) throw new Error("Vercel AI Gateway returned no text usage")
  }

  async fetchPayload(): Promise<VercelPayload> {
    const now = Date.now()
    const from = isoDay(now - REQUESTED_DAYS * DAY_MS)
    const to = isoDay(now - DAY_MS)
    const [text, image, video] = await Promise.all(
      MODALITIES.map(async (modality) => {
        const url = `${EXPORT}?format=json&dataset=models&modality=${modality}&from=${from}&to=${to}`
        const response = await fetchOk("Vercel AI Gateway", url, { timeoutMs: 30_000 })
        return parseVercelExport(await response.json(), { from, to })
      }),
    )
    return {
      text: text.get("tokens") ?? [],
      requests: text.get("requests"),
      spend: text.get("spend"),
      image: image.get("imageCount") ?? [],
      video: video.get("videoCount") ?? [],
    }
  }
}
