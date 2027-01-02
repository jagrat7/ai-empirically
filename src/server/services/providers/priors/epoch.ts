import { z } from "zod"
import { BENCHMARK_MIN_MODELS, HOUR_MS, sourceCacheKey } from "#/packages/contracts"
import { MetricProvider } from "../metric-provider"
import type { MetricReaders, MetricRow, SourceCategory, SourcePayload } from "../provider.types"
import { reasoningFromEffort } from "../utils"
import { PriorsBoard, priorsName, priorsScore } from "./priors"

export const epochBoards = {
  frontierMath: {
    id: "frontiermath-tiers-1-3-v2",
    slug: "frontiermath-tiers-1-3-v2",
    title: "FrontierMath Tiers 1–3 (v2)",
    category: "math",
    abbreviation: "FM",
    summary: "Expert-written math problems on the private set, with Python available.",
  },
  frontierMathTier4: {
    id: "frontiermath-tier-4-v2",
    slug: "frontiermath-tier-4-v2",
    title: "FrontierMath Tier 4 (v2)",
    category: "math",
    abbreviation: "FM4",
    summary: "The hardest FrontierMath problems, written by researchers, with Python available.",
  },
  gpqaDiamond: {
    id: "epoch-gpqa-diamond",
    slug: "gpqa-diamond",
    title: "GPQA Diamond",
    category: "science",
    abbreviation: "GPQA",
    summary: "Graduate-level questions in physics, chemistry and biology.",
  },
  simpleQaVerified: {
    id: "epoch-simpleqa-verified",
    slug: "simpleqa-verified",
    title: "SimpleQA Verified",
    category: "knowledge",
    abbreviation: "SQA",
    summary: "Short factual questions with human-verified answers, tested by Epoch AI.",
  },
  chessPuzzles: {
    id: "epoch-chess-puzzles",
    slug: "chess-puzzles",
    title: "Chess Puzzles",
    category: "games",
    abbreviation: "CP",
    summary: "Chess positions with a single correct line of play.",
  },
  mysteryGamePuzzles: {
    id: "epoch-mystery-game-puzzles",
    slug: "mystery-game-puzzles",
    title: "Mystery Game Puzzles",
    category: "games",
    abbreviation: "MGP",
    summary: "Deduction puzzles about the hidden rules of a game.",
    scoreLabel: "Puzzles solved",
  },
  mirrorCode: {
    id: "epoch-mirrorcode",
    slug: "mirrorcode",
    title: "MirrorCode",
    category: "coding",
    abbreviation: "MC",
    summary:
      "Share of tests passed when recreating a program from its behavior, built by Epoch AI and METR.",
    scoreLabel: "Tests passed",
  },
} satisfies Record<
  string,
  {
    id: string
    slug: string
    title: string
    category: SourceCategory
    abbreviation: string
    summary: string
    scoreLabel?: string
  }
>

type EpochRow = { model: string; name: string; effort: string | null; score: number }
const schema = z.object({
  license: z.literal("CC BY 4.0"),
  scores: z.array(priorsScore.extend({ harness: z.literal("Epoch AI") })),
})

function parseEpoch(raw: unknown): SourcePayload<EpochRow> {
  const { scores } = schema.parse(raw)
  const runs = new Set<string>()
  const rows = scores.map((row) => {
    const name = priorsName(row.name)
    const model =
      row.model.startsWith("aa-") || name === "Gemini 4 Argon"
        ? name.toLowerCase().replaceAll(/[\s.]+/g, "-")
        : row.model
    const effort = /effort unspecified|assumed|attributed to/i.test(row.note)
      ? null
      : (row.effort ?? null)
    const { mode, level } = reasoningFromEffort(effort)
    const key = JSON.stringify([model, mode, level])
    if (runs.has(key)) throw new Error("Duplicate Epoch AI run")
    runs.add(key)
    return { model, name, effort, score: row.score }
  })
  if (new Set(rows.map((row) => row.model)).size < BENCHMARK_MIN_MODELS)
    throw new Error("Incomplete Epoch AI board")
  return { rows, dropped: [] }
}

export class EpochProvider extends MetricProvider<EpochRow> {
  readonly displayName: string
  readonly href: string
  readonly publisher = "Epoch AI via Priors (mypriors.com) · CC BY 4.0"
  readonly abbreviation: string
  readonly summary: string
  readonly category: SourceCategory
  readonly cacheKey: string
  readonly refreshWindowMs = HOUR_MS
  readonly metrics: MetricReaders<EpochRow>
  private readonly board: PriorsBoard<SourcePayload<EpochRow>>

  constructor(readonly name: keyof typeof epochBoards) {
    super()
    const board = epochBoards[name]
    this.displayName = board.title
    this.href = "https://epoch.ai/benchmarks/" + board.slug
    this.category = board.category
    this.abbreviation = board.abbreviation
    this.summary = board.summary
    this.cacheKey = sourceCacheKey("priors:" + board.id + ":v1")
    this.board = new PriorsBoard(board.id, this.href, parseEpoch)
    this.metrics = {
      score: {
        read: (row) => row.score,
        note: this.displayName + " · Epoch AI via Priors · CC BY 4.0",
        presentation: {
          label: "scoreLabel" in board ? board.scoreLabel : "Accuracy",
          unit: "%",
          format: "percent",
        },
      },
    }
  }
  fetchPayload() {
    return this.board.read()
  }

  override validatePayload(payload: SourcePayload<EpochRow>, previous?: SourcePayload<EpochRow>) {
    super.validatePayload(payload)
    if (previous && payload.rows.length * 2 < previous.rows.length)
      throw new Error("Epoch AI board lost more than half its runs")
  }

  toMetricRows(payload: SourcePayload<EpochRow>): Array<MetricRow> {
    return payload.rows.map((row) => ({
      sourceModelId: row.model,
      rawId: row.model + "/" + (row.effort ?? "unknown"),
      ...reasoningFromEffort(row.effort),
      ...(row.effort == null ? { configurationKnown: false as const } : {}),
      harness: "Epoch AI",
      metrics: this.readMetrics(row),
      metadata: { name: row.name, creator: null, releaseDate: null },
      effortConflict: null,
    }))
  }
}
