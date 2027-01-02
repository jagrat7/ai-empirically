import { expect, it } from "vitest"
import { aggregateModels } from "#/server/services/model-aggregator/derive"
import { allFixtureInputs } from "#/server/services/model-aggregator/fixture-inputs"
import { ProvidersService } from "#/server/services/providers"
import { compatibleComparison, hasMeaningfulComparison } from "./graph-state"

it("keeps existing picks when Epoch scores arrive and offers each on the same chart", () => {
  const sources = ["frontierMath", "gpqaDiamond", "chessPuzzles", "mirrorCode"] as const
  const inputs = allFixtureInputs()
  const info = ProvidersService.info()
  const { snapshot } = aggregateModels(inputs)
  const previous = aggregateModels({
    ...inputs,
    metricSources: inputs.metricSources.filter(
      ({ name }) => !sources.some((source) => source === name),
    ),
  }).snapshot
  const names = new Map(snapshot.entries.map(({ id, name }) => [id, name]))
  for (const entry of previous.entries) expect(names.get(entry.id), entry.id).toBe(entry.name)
  for (const ySource of sources) {
    const next = compatibleComparison({ x: "cost", y: "score", ySource }, info, snapshot)
    expect(next).toMatchObject({ x: "price", y: "score", ySource })
    expect(hasMeaningfulComparison(next, info, snapshot)).toBe(true)
  }
})
