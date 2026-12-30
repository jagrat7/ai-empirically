import { expect, it, vi } from "vitest"

import { CHANGE_RECORDS } from "#/packages/contracts"

import { MemoryStore, SourceCache, useSourceCache } from "../cache/cache"
import { selectRevision } from "../db/revisions"
import { useTestDatabase } from "../db/test-database"
import { XPostsService } from "./index"
import { xStatus } from "./test-network"
import { releasesOf } from "./test-releases"
import { forgetView } from "./view"

function gate() {
  let open!: () => void
  const wait = new Promise<void>((resolve) => {
    open = resolve
  })
  return { open, wait }
}

it("counts only the winner when two submissions try to keep the same post", async () => {
  const { db } = await useTestDatabase()
  useSourceCache(new SourceCache(new MemoryStore()))
  forgetView()

  const firstAtProvider = gate()
  const secondAtProvider = gate()
  const allowFirst = gate()
  const allowSecond = gate()
  const id = "2059000000000000101"
  const model = {
    id: "veo-3-1",
    name: "Veo 3.1",
    vendor: null,
    releaseDate: "2026-10-01",
    makes: "video" as const,
  }
  const releases = releasesOf([model])
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockImplementationOnce(async () => {
        firstAtProvider.open()
        await allowFirst.wait
        return Response.json({ status: xStatus(id) })
      })
      .mockImplementationOnce(async () => {
        secondAtProvider.open()
        await allowSecond.wait
        return Response.json({ status: xStatus(id) })
      }),
  )

  try {
    const first = XPostsService.submit([id], model.id, releases, { from: "user" })
    await firstAtProvider.wait
    const second = XPostsService.submit([id], model.id, releases, { from: "user" })
    await secondAtProvider.wait

    // Both requests have read the database. Finish the first before the second tries to insert.
    allowFirst.open()
    const winner = await first
    allowSecond.open()
    const loser = await second

    expect(winner.accepted).toHaveLength(1)
    expect(loser).toMatchObject({ candidates: 1, screened: 1, accepted: [] })
    expect(await XPostsService.stats()).toMatchObject({
      kept: 1,
      runs: [{ accepted: 0 }, { accepted: 1 }],
    })
    expect(await selectRevision(db, CHANGE_RECORDS.examples)).toEqual([{ revision: 1 }])
  } finally {
    allowFirst.open()
    allowSecond.open()
    vi.unstubAllGlobals()
    useSourceCache(undefined)
    forgetView()
  }
})
