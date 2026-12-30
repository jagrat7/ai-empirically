import { fc, it } from "@fast-check/vitest"
import { expect } from "vitest"

import { taggedJson } from "./http-cache"

it.prop([fc.stringMatching(/^[a-zA-Z0-9-]+$/)])(
  "returns 304 for an existing resource when If-None-Match is a wildcard",
  async (tag) => {
    const resource = "https://example.com/snapshot"
    const body = { entries: [] }
    const conditional = taggedJson(
      new Request(resource, { headers: { "If-None-Match": "*" } }),
      tag,
      () => body,
    )
    const quotedWildcard = taggedJson(
      new Request(resource, { headers: { "If-None-Match": '"*"' } }),
      tag,
      () => body,
    )

    expect(conditional.status).toBe(304)
    expect(await conditional.text()).toBe("")
    expect(conditional.headers.get("ETag")).toBe(`"${tag}"`)
    expect(quotedWildcard.status).toBe(200)
    expect(await quotedWildcard.json()).toEqual(body)
  },
)
