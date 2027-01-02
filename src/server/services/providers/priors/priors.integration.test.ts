import { afterEach, expect, it, vi } from "vitest"
import { DAY_MS, MINUTE_MS } from "#/packages/contracts"
import { MemoryStore, SourceCache } from "../../cache/cache"
import { FrontierCodeProvider } from "../frontier-code/frontier-code"
import { EpochProvider } from "./epoch"

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const api = "https://mypriors.com/api/v1"
const models = ["Opus 5.6", "SWE 2", "Gemini 4 Helium", "Muse Wonder", "Kimi K3.1", "GPT-5"]
function board(id: string, source: string) {
  return {
    id,
    source,
    name: "FrontierCode 2.0",
    unit: "percent",
    higherIsBetter: true,
    license: "CC BY 4.0",
    scores: models.map((name, index) => ({
      source,
      model: "model-" + index,
      name,
      effort: "high",
      harness: "Epoch AI",
      score: 50 + index,
      note: index === 0 ? "effort unspecified; assumed maximum" : "measured",
    })),
  }
}

it("shares status checks, revalidates changed publications and retains the last valid board", async () => {
  vi.useFakeTimers({ now: new Date("2027-02-01") })
  const cache = new SourceCache(new MemoryStore())
  const source = new EpochProvider("mirrorCode")
  const initial = board("epoch-mirrorcode", source.href)
  let version = "first"
  const calls: Array<string> = []
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    calls.push(url)
    if (url === api + "/status") return Response.json({ version })
    if (version === "first") return Response.json(initial, { headers: { ETag: '"one"' } })
    if (version === "second" && new Headers(init.headers).get("if-none-match") === '"one"')
      return new Response(null, { status: 304 })
    return Response.json({ ...initial, unit: "elo" })
  })
  const first = await cache.read(source)
  expect(first).toBeTruthy()
  const rows = source.toMetricRows(first!.payload)
  expect(rows[0]).toMatchObject({
    mode: "unknown",
    configurationKnown: false,
    metrics: { score: 50 },
  })
  expect(rows[1]).toMatchObject({ mode: "on", level: "high", metrics: { score: 51 } })
  await cache.refreshNow(source)
  expect(calls).toEqual([api + "/status", api + "/benchmarks/epoch-mirrorcode"])
  vi.advanceTimersByTime(MINUTE_MS)
  version = "second"
  expect((await cache.refreshNow(source))?.fetchedAt).toBe(first?.fetchedAt)
  vi.advanceTimersByTime(MINUTE_MS)
  vi.advanceTimersByTime(DAY_MS)
  expect((await cache.refreshNow(source))?.fetchedAt).toBe(first?.fetchedAt)
  expect(calls.filter((url) => url.endsWith("/epoch-mirrorcode"))).toHaveLength(3)
  vi.advanceTimersByTime(MINUTE_MS)
  version = "third"
  expect(await cache.refreshNow(source)).toBeNull()
  expect((await cache.read(source))?.payload).toEqual(first?.payload)
})

it("keeps FrontierCode identities and metrics while falling back to Cognition and recovering", async () => {
  vi.useFakeTimers({ now: new Date("2027-03-01") })
  const source = new FrontierCodeProvider()
  const cache = new SourceCache(new MemoryStore())
  const primary = board("frontiercode-2.0-main", source.href)
  const scores = primary.scores.map((row) => ({
    ...row,
    harness: "Devin CLI",
    note: "main subset, 132 tasks; mergeable 50%",
    costUsd: 1,
    outputTokens: 200,
  }))
  const names = [
    "Claude Opus 5.6",
    "SWE-2",
    "Gemini Helium",
    "Muse Wonder 1.0",
    "Kimi K3.1 Pro",
    "GPT-5",
  ]
  const all = (value: unknown) => Object.fromEntries(names.map((name) => [name, value]))
  let state = "healthy"
  let direct = 0
  vi.stubGlobal("fetch", async (url: string) => {
    if (url === source.href) return new Response('"name":"FrontierCode 2.0 Leaderboard"')
    if (url === api + "/status") return Response.json({ version: state })
    if (url === api + "/benchmarks/frontiercode-2.0-main") {
      if (state === "down") return new Response(null, { status: 503 })
      return Response.json({ ...primary, scores: state === "partial" ? scores.slice(1) : scores })
    }
    if (!url.endsWith("/data/frontier-code-2.0/data.json")) throw new Error(url)
    direct++
    return Response.json({
      models: names,
      subsets: { main: 132 },
      harness: all("devin"),
      efforts: all(["high"]),
      data: all({
        high: { main: { new_score: 0.8, correct: null, cost: 2, tokens: 300, flagged_rate: null } },
      }),
    })
  })
  async function read(next: string) {
    state = next
    vi.advanceTimersByTime(MINUTE_MS)
    const copy = await cache.refreshNow(source)
    if (!copy) throw new Error("No FrontierCode data")
    const rows = source.toMetricRows(copy.payload)
    expect(rows.map((row) => row.rawId)).toEqual(names.map((name) => name + " / high"))
    expect(rows[0].configuration).toBe("Devin CLI · FrontierCode 2.0")
    return rows[0].metrics
  }
  const original = await read("healthy")
  expect(original).toEqual({ score: 50, costPerTask: 1, outputTokensPerTask: 200 })
  expect(direct).toBe(0)
  for (const failure of ["down", "partial"])
    expect(await read(failure)).toEqual({ score: 80, costPerTask: 2, outputTokensPerTask: 300 })
  expect(await read("recovered")).toEqual(original)
  expect(direct).toBe(2)
})
