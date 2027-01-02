import { z } from "zod"

import { DAY_MS, SECOND_MS } from "#/packages/contracts"

import { fetchOk, parseRows } from "../providers/utils"

const PRIORS_API = "https://mypriors.com/api/v1"
const PRIORS_TIMEOUT_MS = 5 * SECOND_MS

export type PriorsModel = {
  id: string
  name: string
  released: string | null
}

const statusSchema = z.object({
  version: z.string().trim().min(1),
})

const modelSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1),
  lab: z.string().trim().min(1).optional(),
  released: z.string().trim().nullish(),
})

const modelsPayloadSchema = z.object({
  models: z.array(z.unknown()),
})

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/

function isoDate(value: string | null | undefined): string | null {
  if (!value || !ISO_DAY.test(value)) return null
  const parsed = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return null
  return value
}

function priorsName(name: string, lab: string | undefined) {
  return lab?.toLowerCase() === "anthropic" && !/^Claude\b/i.test(name) ? `Claude ${name}` : name
}

export function parsePriorsModels(raw: unknown): Array<PriorsModel> {
  const { models } = modelsPayloadSchema.parse(raw)
  const { rows } = parseRows("Priors", models, modelSchema, "id")
  return rows.map(({ id, name, lab, released }) => ({
    id,
    name: priorsName(name, lab),
    released: isoDate(released),
  }))
}

type CachedPriors = {
  checked: number
  publication: string
  etag: string | null
  models: ReadonlyArray<PriorsModel>
}

let cached: CachedPriors | undefined

/**
 * Reads Priors' model catalog at discovery time, gated by `/status` and `ETag` in memory.
 * Fails open to the last cached copy or an empty list so discovery never blocks on Priors.
 */
export async function readPriorsModels(now = Date.now()): Promise<ReadonlyArray<PriorsModel>> {
  try {
    const statusResponse = await fetchOk("Priors status", `${PRIORS_API}/status`, {
      timeoutMs: PRIORS_TIMEOUT_MS,
    })
    const { version } = statusSchema.parse(await statusResponse.json())
    if (cached?.publication === version && now - cached.checked < DAY_MS) return cached.models

    const response = await fetch(`${PRIORS_API}/models`, {
      signal: AbortSignal.timeout(PRIORS_TIMEOUT_MS),
      headers: cached?.etag ? { "If-None-Match": cached.etag } : {},
    })
    if (response.status === 304 && cached) {
      cached = { ...cached, checked: now, publication: version }
      return cached.models
    }
    if (!response.ok) throw new Error(`Priors models returned ${response.status}`)

    const models = parsePriorsModels(await response.json())
    cached = { checked: now, publication: version, etag: response.headers.get("etag"), models }
    return models
  } catch (error) {
    console.warn("[x-posts] couldn't read Priors model dates:", error)
    return cached?.models ?? []
  }
}

export function forgetPriorsModels() {
  cached = undefined
}
