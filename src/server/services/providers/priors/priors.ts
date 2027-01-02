import { z } from "zod"
import { DAY_MS, MINUTE_MS } from "#/packages/contracts"
import { fetchOk } from "../utils"

const API = "https://mypriors.com/api/v1"
const timeoutMs = 3_000
const version = z.object({ version: z.string().min(1) })

// The status endpoint itself is cached for a minute. Share one check across concurrent boards.
let status: { until: number; pending: Promise<string> } | undefined
function publication() {
  if (!status || Date.now() >= status.until) {
    const pending = fetchOk("Priors", API + "/status", { timeoutMs }).then(
      async (response) => version.parse(await response.json()).version,
    )
    status = { until: Date.now() + MINUTE_MS, pending }
  }
  return status.pending
}

export const priorsScore = z.object({
  model: z.string().trim().min(1),
  name: z.string().trim().min(1),
  effort: z.string().trim().min(1).optional(),
  score: z.number().min(0).max(100),
  harness: z.string().trim().min(1),
  note: z.string(),
})

/** A validator belongs to the exact parsed copy it came with. Keep both local, outside Redis's content stamp. */
export class PriorsBoard<T> {
  private last?: { checked: number; publication: string; etag: string | null; payload: T }

  constructor(
    private readonly id: string,
    private readonly source: string,
    private readonly parse: (raw: unknown) => T,
  ) {}

  async read() {
    const current = await publication()
    const last = this.last
    // Recheck daily in case the detail endpoint lagged behind the publication.
    if (last?.publication === current && Date.now() - last.checked < DAY_MS) return last.payload
    const response = await fetch(API + "/benchmarks/" + this.id, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: last?.etag ? { "If-None-Match": last.etag } : {},
    })
    if (response.status === 304 && last?.etag) {
      this.last = { ...last, checked: Date.now(), publication: current }
      return last.payload
    }
    if (!response.ok) throw new Error(`Priors ${this.id} returned ${response.status}`)
    const raw: unknown = await response.json()
    const origin = z.literal(this.source)
    z.object({
      id: z.literal(this.id),
      source: origin,
      unit: z.literal("percent"),
      higherIsBetter: z.literal(true),
      scores: z.array(z.object({ source: origin })).min(1),
    }).parse(raw)
    const payload = this.parse(raw)
    this.last = {
      checked: Date.now(),
      publication: current,
      etag: response.headers.get("etag"),
      payload,
    }
    return payload
  }
}

export function priorsName(name: string) {
  return /^(Opus|Sonnet|Haiku|Fable)\b/.test(name) ? "Claude " + name : name
}
