import { refreshServed, selectEdition } from "../editions"
import { PriorsBoard, priorsName, priorsScore } from "../priors/priors"
import { z } from "zod"
import { MetricProvider } from "../metric-provider"
import {
  lookupName,
  describeMetrics,
  fetchOk,
  isKnownLevel,
  parseRows,
  reasoningFromEffort,
} from "../utils"
import type { MetricReaders, MetricRow, MetricSource, SourcePayload } from "../provider.types"
import { BENCHMARK_MIN_MODELS, sourceCacheKey } from "#/packages/contracts"

const VERSION = "2.0"
const DATASET = "main"
const PAGE = "https://cognition.com/frontiercode"
async function readEdition(version: string) {
  const url = `https://cognition.com/data/frontier-code-${version}/data.json`
  return parseFrontierCodeFeed(
    await (await fetchOk("FrontierCode", url, { timeoutMs: 20_000 })).json(),
  )
}
/** The leaderboard's own labels for its harness ids. */
const HARNESSES: Record<string, string> = {
  devin: "Devin CLI",
  "devin-cli": "Devin CLI",
  "devin-cli-swe1": "Devin CLI",
  "claude-code": "Claude Code",
  codex: "Codex",
  "grok-build": "Grok Build",
  muse: "Muse Code",
  "gemini-cli": "Gemini CLI",
  vibe: "Mistral Vibe",
  "mini-swe-agent": "mini-swe-agent",
}
/** Labs by a model name's first word; the feed's lab colours are shared, so they can't say. */
const CREATORS: Record<string, string> = {
  Claude: "Anthropic",
  GPT: "OpenAI",
  Gemini: "Google",
  Grok: "xAI",
  Muse: "Meta",
  Kimi: "Moonshot AI",
  GLM: "Z.AI",
  DeepSeek: "DeepSeek",
  Mistral: "Mistral",
  SWE: "Cognition",
  Inkling: "Thinking Machines",
  Beam: "Reflection AI",
}
const feedSchema = z.object({
  models: z.array(z.string().min(1)).min(1),
  harness: z.record(z.string(), z.string()),
  efforts: z.record(z.string(), z.array(z.string().min(1))),
  subsets: z.object({ [DATASET]: z.number().int().positive() }),
  data: z.record(
    z.string(),
    z.record(z.string(), z.record(z.string(), z.record(z.string(), z.unknown()))),
  ),
})
const rowSchema = z.object({
  id: z.string().min(1),
  model: z.string().min(1),
  effort: z.string().min(1),
  harness: z.string().min(1),
  tasks: z.number().int().positive(),
  new_score: z.number().min(0).max(1),
  correct: z.number().min(0).max(1).nullable(),
  cost: z.number().nonnegative().nullable(),
  tokens: z.number().nonnegative().nullable(),
  flagged_rate: z.number().min(0).max(1).nullable(),
  priorsNote: z.string().optional(),
})
type FrontierCodeRow = z.infer<typeof rowSchema>
type FrontierCodePayload = SourcePayload<FrontierCodeRow>

// Priors shortens these labels. Keep Cognition's spelling so a fallback preserves shared picks.
const COGNITION_NAMES: Record<string, string> = {
  "Gemini 4 Helium": "Gemini Helium",
  "Muse Wonder": "Muse Wonder 1.0",
  "Kimi K3.1": "Kimi K3.1 Pro",
}

const priorsFeed = z.object({
  name: z.literal("FrontierCode " + VERSION),
  scores: z.array(
    priorsScore.extend({
      costUsd: z.number().nonnegative(),
      outputTokens: z.number().int().nonnegative(),
      note: z.string().regex(/^main subset, 132 tasks;/),
    }),
  ),
})

function parsePriors(raw: unknown): FrontierCodePayload {
  const { scores } = priorsFeed.parse(raw)
  const runs = new Set<string>()
  const rows = scores.map((row) => {
    const model =
      lookupName(COGNITION_NAMES, row.name) ?? priorsName(row.name).replace(/^SWE /, "SWE-")
    const effort = row.effort ?? "na"
    const id = model + " / " + effort
    if (runs.has(id)) throw new Error("Duplicate FrontierCode run")
    runs.add(id)
    return {
      id,
      model,
      effort,
      harness: row.harness,
      tasks: 132,
      new_score: row.score / 100,
      cost: row.costUsd,
      tokens: row.outputTokens,
      correct: null,
      flagged_rate: null,
      priorsNote: row.note,
    }
  })
  if (new Set(rows.map((row) => row.model)).size < BENCHMARK_MIN_MODELS)
    throw new Error("Incomplete FrontierCode board")
  return { rows, dropped: [] }
}

/** Read the leaderboard's own versioned feed: one row per model and effort on the main task set. */
export function parseFrontierCodeFeed(raw: unknown): FrontierCodePayload {
  const feed = feedSchema.parse(raw)
  const runs = feed.models.flatMap((model) =>
    (feed.efforts[model] ?? []).map((effort) => ({
      ...feed.data[model]?.[effort]?.[DATASET],
      id: `${model} / ${effort}`,
      model,
      effort,
      harness: feed.harness[model],
      tasks: feed.subsets[DATASET],
    })),
  )
  // Validate identities before malformed measurements can hide a conflicting run.
  if (new Set(runs.map((run) => run.id)).size !== runs.length)
    throw new Error("FrontierCode duplicate run identity")
  const payload = parseRows("FrontierCode", runs, rowSchema, "id")
  // A listed model without efforts has no runs; keep it visible in diagnostics.
  const unlisted = feed.models
    .filter((model) => !feed.efforts[model]?.length)
    .map((model) => ({ id: model, reason: "efforts: none listed" }))
  return { rows: payload.rows, dropped: [...payload.dropped, ...unlisted] }
}

function percent(fraction: number) {
  return `${(fraction * 100).toFixed(1)}%`
}

function configuration(row: FrontierCodeRow) {
  return `${lookupName(HARNESSES, row.harness) ?? row.harness} · FrontierCode ${VERSION}`
}

export class FrontierCodeProvider
  extends MetricProvider<FrontierCodeRow>
  implements MetricSource<FrontierCodePayload, FrontierCodeRow>
{
  private readonly priors = new PriorsBoard("frontiercode-2.0-main", PAGE, parsePriors)
  readonly name = "frontierCode"
  readonly displayName = `FrontierCode ${VERSION}`
  readonly href = PAGE
  readonly abbreviation = "FC"
  readonly publisher = "Cognition"
  readonly category = "coding"
  readonly summary =
    "Coding tasks written by open-source maintainers, scored on whether they would merge the change."
  readonly cacheKey = sourceCacheKey(`frontierCode:${VERSION}:${DATASET}:v1`)
  readonly refreshWindowMs = 60 * 60 * 1000
  readonly metrics: MetricReaders<FrontierCodeRow> = {
    score: {
      read: (row) => row.new_score * 100,
      presentation: { label: "Mergeability", unit: "%", format: "percent" },
      note: `FrontierCode ${VERSION}; maintainer-graded rubric score, zero if any blocking criterion fails`,
      describe: (row) => this.describe(row),
    },
    costPerTask: {
      read: (row) => row.cost,
      note: `FrontierCode ${VERSION}; published mean $/rollout at list API prices, same harness and effort`,
      describe: (row) => this.describe(row),
    },
    outputTokensPerTask: {
      read: (row) => row.tokens,
      note: `FrontierCode ${VERSION}; published mean output tokens per rollout, same harness and effort`,
      describe: (row) => this.describe(row),
    },
  }
  private describe(row: FrontierCodeRow) {
    return {
      label: this.displayName,
      detail: [
        `${configuration(row)}; ${row.tasks} maintainer-written tasks`,
        row.priorsNote ? "Via Priors (mypriors.com) · " + row.priorsNote : null,
        row.correct != null ? `Pass rate: ${percent(row.correct)}` : null,
        row.flagged_rate != null
          ? `Runs zeroed for solution-bearing internet use: ${percent(row.flagged_rate)}`
          : null,
        row.cost == null
          ? "Task cost not reported"
          : "Cost uses list API prices, including public discounts",
        row.tokens != null
          ? `Mean output tokens/rollout: ${Math.round(row.tokens).toLocaleString("en-US")}`
          : null,
        row.effort === "na" ? "Reasoning effort not reported" : null,
      ]
        .filter(Boolean)
        .join("; "),
    }
  }
  toMetricRows(payload: FrontierCodePayload): Array<MetricRow> {
    return payload.rows.map((row) => {
      const { mode, level } = reasoningFromEffort(row.effort === "na" ? null : row.effort)
      return {
        sourceModelId: row.model.toLowerCase().replaceAll(/[\s.]+/g, "-"),
        rawId: row.id,
        mode,
        level,
        configuration: configuration(row),
        ...(mode === "unknown" || (mode === "on" && !isKnownLevel(level))
          ? { configurationKnown: false as const }
          : {}),
        metrics: this.readMetrics(row),
        measurements: describeMetrics(this.metrics, row),
        metadata: {
          name: row.model,
          creator: lookupName(CREATORS, row.model.split(/[\s-]/)[0]) ?? null,
          releaseDate: null,
        },
        effortConflict: null,
      }
    })
  }
  private async readActive(version: string, previous?: FrontierCodePayload) {
    if (version === VERSION) {
      try {
        const board = await this.priors.read()
        const runs = new Map(board.rows.map((row) => [row.id, configuration(row)]))
        if (!previous || previous.rows.every((row) => runs.get(row.id) === configuration(row)))
          return board
        console.warn("Priors omitted or changed a FrontierCode run, checking Cognition")
      } catch (error) {
        console.warn("Priors unavailable for FrontierCode, checking Cognition", error)
      }
    }
    return readEdition(version)
  }
  readonly tracksEditions = true
  async fetchPayload(previous?: FrontierCodePayload): Promise<FrontierCodePayload> {
    const current = previous?.editions?.current.version ?? VERSION
    const [active, published] = await Promise.all([
      this.readActive(current, previous).catch(() => null),
      fetchOk(this.displayName, PAGE, { timeoutMs: 20_000 })
        .then(
          async (response) =>
            /"name":"FrontierCode (\d+\.\d+) Leaderboard"/.exec(await response.text())?.[1],
        )
        .catch(() => undefined),
    ])
    const version = published ?? current
    const discovered = async () => {
      const latest = version === current ? active : await readEdition(version)
      if (!latest) throw new Error("FrontierCode feed unavailable")
      return selectEdition(
        this,
        { version: VERSION },
        previous,
        { version },
        latest,
        active ?? undefined,
      )
    }
    return refreshServed(this, previous, discovered, async () => active)
  }
}
