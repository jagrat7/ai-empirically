import { expect, it } from "vitest"
import { aggregateModels } from "#/server/services/model-aggregator/derive"
import { allFixtureInputs } from "#/server/services/model-aggregator/fixture-inputs"
import { ProvidersService } from "#/server/services/providers"
import { CATEGORY_GRAPHS, categoryGraphSearch, tabSources } from "./category-graphs"
import { comparisonModels } from "./comparison-view"
import { compatibleComparison, hasMeaningfulComparison } from "./graph-state"

const added = ["frontierMathTier4", "simpleQaVerified", "mysteryGamePuzzles"] as const

it("keeps existing picks when Epoch scores arrive and offers each on the same chart", () => {
  const sources = ["frontierMath", "gpqaDiamond", "chessPuzzles", "mirrorCode", ...added] as const
  const inputs = allFixtureInputs()
  const info = ProvidersService.info()
  const { snapshot } = aggregateModels(inputs)
  const previous = aggregateModels({
    ...inputs,
    metricSources: inputs.metricSources.filter(
      ({ name }) => !added.some((source) => source === name),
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

it.each([
  ["math", ["frontierMath", "frontierMathTier4"]],
  ["science", ["gpqaDiamond"]],
  ["knowledge", ["simpleQaVerified"]],
  ["games", ["chessPuzzles", "mysteryGamePuzzles"]],
] as const)(
  "opens %s on drawable benchmarks with token prices and the same model picker",
  (key, sources) => {
    const info = ProvidersService.info()
    const { snapshot } = aggregateModels(allFixtureInputs())
    const graph = CATEGORY_GRAPHS.find((candidate) => candidate.key === key)!
    const search = categoryGraphSearch(graph, info)!

    expect(search).toMatchObject({
      x: "price",
      xSource: "artificialAnalysis",
      y: "score",
      ySource: sources[0],
    })
    expect(tabSources(info.metricProviders.score, [key], info)).toEqual(sources)
    for (const ySource of sources) {
      const chosen = { ...search, ySource }
      expect(hasMeaningfulComparison(chosen, info, snapshot)).toBe(true)
      const phone = comparisonModels(snapshot, info, chosen, { hiddenProviders: [], phone: true })
      expect(phone.defaultModels.length).toBeGreaterThan(1)
    }
  },
)
