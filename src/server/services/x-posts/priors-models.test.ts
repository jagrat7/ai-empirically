import { fc, it } from "@fast-check/vitest"
import { expect } from "vitest"

import { parsePriorsModels } from "./priors-models"

const isoDay = fc
  .date({ min: new Date("2020-01-01T00:00:00Z"), max: new Date("2028-12-31T00:00:00Z") })
  .filter((date) => !Number.isNaN(date.getTime()))
  .map((date) => date.toISOString().slice(0, 10))

const badDate = fc.constantFrom("2026-02-30", "2026-13-01", "2026-11", "soon", "")
const invalidRow = fc.oneof(
  fc.constant({}),
  fc.constant({ id: "", name: "Bad" }),
  fc.constant(null),
)

it.prop([
  fc.array(
    fc.record({
      id: fc.stringMatching(/^[a-z0-9][a-z0-9.-]{1,20}$/),
      family: fc.constantFrom("Opus 5.6", "Fable 5.2", "Mythos Preview", "Claude Sonnet 5.5"),
      anthropic: fc.boolean(),
      date: fc.oneof(isoDay, badDate, fc.constant(null), fc.constant(undefined)),
    }),
    { minLength: 1, maxLength: 12 },
  ),
  fc.array(invalidRow, { maxLength: 4 }),
])(
  "parses valid Priors models, prefixes non-Claude Anthropic names, drops invalid dates, and ignores bad rows",
  (valid, invalid) => {
    const raw = {
      models: [
        ...valid.map(({ id, family, anthropic, date }) => ({
          id,
          name: family,
          lab: anthropic ? "anthropic" : "openai",
          ...(date === undefined ? {} : { released: date }),
        })),
        ...invalid,
      ],
    }

    const parsed = parsePriorsModels(raw)
    expect(parsed).toHaveLength(valid.length)
    parsed.forEach((row, index) => {
      const source = valid[index]
      const expectedName =
        source.anthropic && !source.family.startsWith("Claude")
          ? `Claude ${source.family}`
          : source.family
      const expectedDate =
        source.date &&
        /^\d{4}-\d{2}-\d{2}$/.test(source.date) &&
        source.date !== "2026-02-30" &&
        source.date !== "2026-13-01"
          ? source.date
          : null
      expect(row).toEqual({ id: source.id, name: expectedName, released: expectedDate })
    })
  },
)

it.prop([fc.array(invalidRow, { maxLength: 4 })])(
  "rejects empty or all-invalid payloads so fail-open keeps any previous good copy",
  (invalid) => {
    expect(() => parsePriorsModels({ models: invalid })).toThrow()
  },
)
