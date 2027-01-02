/**
 * The Usage page's recent window: a board's value and its change read the last this-many days
 * that have data, and change compares them with as many before. The page's column titles say it.
 */
export const USAGE_WINDOW_DAYS = 7

/** The text metrics in Vercel's export and the units the Usage page gives them. */
export const VERCEL_TEXT_USAGE_METRICS = ["tokens", "requests", "spend"] as const
export type VercelTextUsageMetric = (typeof VERCEL_TEXT_USAGE_METRICS)[number]

export const VERCEL_TEXT_USAGE_UNITS = {
  tokens: "tokenShare",
  requests: "requestShare",
  spend: "spendShare",
} as const satisfies Record<VercelTextUsageMetric, string>
