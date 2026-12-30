import { fc, it } from "@fast-check/vitest"
import { expect } from "vitest"
import { BROKEN_SCRIPTS, flightPage } from "../flight-test-helpers"
import { ReactBenchProvider, parseReactBenchPage } from "./react-bench"

const SOURCE = {
  tasks: 39,
  repositories: 37,
  writeTasks: 28,
  fixTasks: 11,
}
/** Models with the lab the provider credits; a Cursor-served run strips its prefix to join them. */
const MODELS: Record<string, string | null> = {
  "claude-opus-5-5": "Anthropic",
  "gpt-5.6-sol": "OpenAI",
  "grok-4.5": "xAI",
  "moonshotai/kimi-k3": "Moonshot AI",
  "unknownlab-1": null,
  constructor: null,
  "particle-ai-model": "Particle",
}
const LEVELS = ["minimal", "low", "medium", "high", "xhigh", "max"]

/** The page's flight data cut into script chunks at any points, with unreadable scripts among them. */
function page(
  leaderboard: Array<unknown>,
  { version = "v1.2", cuts = [], broken = [] }: PageOptions = {},
) {
  const value = {
    "v1.1": { source: SOURCE, leaderboard: [] },
    [version]: { source: SOURCE, leaderboard },
  }
  const flight = `2c:"BenchmarkChartDataProvider"\n18:${JSON.stringify(["$", "$L2d", null, { value }])}\n`
  return flightPage(flight, cuts, broken)
}
type PageOptions = { version?: string; cuts?: Array<number>; broken?: Array<[number, string]> }

const share = fc.integer({ min: 0, max: 10_000 }).map((value) => value / 10_000)

const run = fc.record({
  model: fc.constantFrom(...Object.keys(MODELS)),
  viaCursor: fc.boolean(),
  effort: fc.constantFrom("", "none", "None", "high", "X-High", "max", "Med", "32k"),
  kind: fc.constantFrom("valid", "valid", "valid", "noId", "outOfRange"),
  passRate: share,
  ci: fc.tuple(share, share),
  avgCost: fc.option(
    fc.integer({ min: 0, max: 10_000 }).map((value) => value / 100),
    {
      nil: null,
    },
  ),
  hasEstimatedUsage: fc.option(fc.boolean(), { nil: undefined }),
})

type Run = typeof run extends fc.Arbitrary<infer T> ? T : never

const OPUS = {
  id: "claude-opus-5-5:max",
  model: "claude-opus-5-5",
  effort: "max",
  passRate: 0.5,
  ciLo: 0.45,
  ciHi: 0.55,
  avgOutTokens: 1,
  avgCost: 1,
  trials: 195,
  scored: 195,
}

function leaderboardRow(entry: Run) {
  const model =
    entry.viaCursor && !entry.model.includes("/") ? `cursor-${entry.model}` : entry.model
  const [ciLo, ciHi] = entry.ci.toSorted((left, right) => left - right)
  return {
    ...(entry.kind === "noId" ? {} : { id: `${model}:${entry.effort}` }),
    model,
    effort: entry.effort,
    passRate: entry.kind === "outOfRange" ? 1 + entry.passRate + 0.01 : entry.passRate,
    ciLo,
    ciHi,
    avgOutTokens: 131659.4,
    avgCost: entry.avgCost,
    trials: 195,
    scored: 195,
    ...(entry.hasEstimatedUsage === undefined
      ? {}
      : { hasEstimatedUsage: entry.hasEstimatedUsage }),
  }
}

it.prop({
  runs: fc.uniqueArray(run, {
    selector: (entry) => leaderboardRow(entry).id ?? Symbol("no id"),
    minLength: 1,
    maxLength: 8,
  }),
  cuts: fc.array(fc.nat(), { maxLength: 8 }),
  broken: fc.array(fc.tuple(fc.nat(), fc.constantFrom(...BROKEN_SCRIPTS)), { maxLength: 3 }),
})(
  "reads every run however the stream is cut, dropping rows without an id or with a bad score",
  ({ runs, cuts, broken }) => {
    const html = page(runs.map(leaderboardRow), { cuts, broken })
    const valid = runs.filter((entry) => entry.kind === "valid")

    if (valid.length === 0) {
      expect(() => parseReactBenchPage(html)).toThrow("no parseable rows")
      return
    }
    const payload = parseReactBenchPage(html)
    const rows = new ReactBenchProvider().toMetricRows(payload)

    expect(payload.dropped).toHaveLength(runs.length - valid.length)
    expect(rows.map((row) => row.rawId)).toEqual(valid.map((entry) => leaderboardRow(entry).id))
    rows.forEach((row, index) => {
      const entry = valid[index]
      const { ciLo, ciHi } = leaderboardRow(entry)
      const effort = entry.effort.toLowerCase().replaceAll("-", "")
      const stated = effort !== "" && effort !== "none"
      const level = effort === "med" ? "medium" : effort

      expect(row).toMatchObject({
        sourceModelId: entry.model,
        mode: effort === "" ? "unknown" : stated ? "on" : "off",
        level: stated ? level : "unknown",
        metrics: {
          score: entry.passRate * 100,
          costPerTask: entry.hasEstimatedUsage ? null : entry.avgCost,
          outputTokensPerTask: entry.hasEstimatedUsage ? null : 131659.4,
        },
        metadata: { creator: MODELS[entry.model] },
      })
      expect(row.configurationKnown).toBe(
        effort === "" || (stated && !LEVELS.includes(level)) ? false : undefined,
      )
      expect(row.measurements?.score?.interval).toEqual({ low: ciLo * 100, high: ciHi * 100 })
      expect(row.measurements?.score?.detail).toContain("39 tasks (28 writing, 11 fixing)")
    })
  },
)

it.prop({
  runs: fc.uniqueArray(
    run.filter((entry) => entry.kind === "valid"),
    {
      minLength: 1,
      maxLength: 5,
      selector: (entry) => leaderboardRow(entry).id,
    },
  ),
  pick: fc.nat(),
})(
  "refuses a page that lists one run identity twice, even with different measurements",
  ({ runs, pick }) => {
    const rows = runs.map(leaderboardRow)
    const duplicate = rows[pick % rows.length]
    rows.push({ ...duplicate, passRate: duplicate.passRate === 0 ? 1 : 0 })

    expect(() => parseReactBenchPage(page(rows))).toThrow(/duplicate/)
  },
)

it.prop({
  version: fc.stringMatching(/^v\d\.\d{1,2}$/).filter((version) => version !== "v1.2"),
  cuts: fc.array(fc.nat(), { maxLength: 4 }),
})("refuses a page without the pinned version", ({ version, cuts }) => {
  const html = page([OPUS], { version, cuts })

  expect(() => parseReactBenchPage(html)).toThrow(/v1\.2 leaderboard missing/)
})

// Regression: bb65f1f, damage inside the leaderboard must leave it unread, never read partially.
it("never reads a leaderboard whose chunk is damaged", () => {
  // The cut falls inside the leaderboard's line, so the damaged chunk holds part of it.
  const html = page([OPUS], { cuts: [60] })
  const chunks = html.split("</script>")

  expect(() =>
    parseReactBenchPage(`${chunks[0].slice(0, -40)}</script>${chunks.slice(1).join("</script>")}`),
  ).toThrow(/leaderboard missing/)
})

it.prop([fc.integer({ min: 2, max: 8 }), fc.nat()])(
  "drops repeated empty IDs and omits estimated token counts from score detail",
  (count, tokens) => {
    const payload = parseReactBenchPage(
      page([
        { ...OPUS, hasEstimatedUsage: true, avgOutTokens: tokens },
        ...Array.from({ length: count }, () => ({ ...OPUS, id: "" })),
      ]),
    )
    const [row] = new ReactBenchProvider().toMetricRows(payload)
    expect(payload.dropped).toHaveLength(count)
    expect(row.metrics.outputTokensPerTask).toBeNull()
    expect(row.measurements?.score?.detail).not.toContain("Mean output tokens/rollout")
  },
)
