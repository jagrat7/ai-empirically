import { RiChat3Line, RiCodeSSlashLine, RiStackLine } from "@remixicon/react"
import { noop, useQueryClient, useSuspenseQueries, useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { z } from "zod"

import {
  VERCEL_TEXT_USAGE_METRICS,
  VERCEL_TEXT_USAGE_UNITS,
  type VercelTextUsageMetric,
} from "#/packages/contracts"
import type {
  RankedBoard,
  RankedRow,
  UsageBoardKey,
  UsageIndex,
  UsageModel,
  UsageSourceInfo,
  UsageSourceName,
} from "#/server/api"
import type { PickableModel } from "#/ui/lib/model-view"

import { CategoryTabs } from "#/ui/components/category-tabs"
import { DataState } from "#/ui/components/data-state"
import { ModelPicker } from "#/ui/components/model-picker"
import { PageShell } from "#/ui/components/page-shell"
import { SourceLogo } from "#/ui/components/source-logo"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/ui/components/ui/select"
import { Separator } from "#/ui/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "#/ui/components/ui/toggle-group"
import { UsageBoard, type RowLook } from "#/ui/components/usage-board"
import { APP_NAME } from "#/ui/lib/app-meta"
import {
  CATEGORY_GRAPHS,
  isCategoryKey,
  parseCategoryList,
  type CategoryKey,
} from "#/ui/lib/category-graphs"
import { logoDataUrl, vendorColor, vendorLabel } from "#/ui/lib/model-view"
import { useMarkRouteHydrated } from "#/ui/lib/route-hydration"
import {
  categoriesWithout,
  chooseBoard,
  isUsageMeasure,
  isVercelTextBoard,
  OPENING_BOARD,
  usageBoardQuery,
  usageMetricBoard,
  usageQuery,
  type UsageMeasure,
  type ViaOption,
} from "#/ui/lib/usage"
import { whenIdle } from "#/ui/lib/when-idle"

const CATEGORY_KEYS: ReadonlyArray<CategoryKey> = CATEGORY_GRAPHS.map((graph) => graph.key)

const usageSearchSchema = z.object({
  /** The open chips in the order they were picked; absent, every model's board. */
  category: z.catch(
    z.pipe(
      z.transform(parseCategoryList),
      z.optional(z.array(z.custom<CategoryKey>(isCategoryKey))),
    ),
    undefined,
  ),
  measure: z.catch(z.optional(z.custom<UsageMeasure>(isUsageMeasure)), undefined),
  via: z.catch(z.optional(z.string()), undefined),
  metric: z.catch(z.optional(z.enum(VERCEL_TEXT_USAGE_METRICS)), undefined),
  models: z.catch(
    z.pipe(
      z.transform((value: unknown) => (typeof value === "string" ? [value] : value)),
      z.optional(z.array(z.string())),
    ),
    undefined,
  ),
})

export const Route = createFileRoute("/usage")({
  validateSearch: (search) => usageSearchSchema.parse(search),
  loaderDeps: ({ search: { category, measure, via } }) => ({ category, measure, via }),
  loader: async ({ context: { queryClient }, deps }) => {
    const loadBoard = (board: UsageBoardKey) =>
      queryClient.query({ ...usageBoardQuery(board), staleTime: "static" })
    const nothingChosen = deps.category == null && deps.measure == null && deps.via == null
    if (nothingChosen) void loadBoard(OPENING_BOARD).catch(noop)
    const view = await queryClient.query({ ...usageQuery, staleTime: "static" })
    await Promise.all(chooseBoard(view, deps).boards.map(loadBoard))
  },
  head: () => ({ meta: [{ title: `Usage — ${APP_NAME}` }] }),
  component: UsagePage,
})

const MEASURES = [
  { measure: "api", label: "API usage", Icon: RiCodeSSlashLine },
  { measure: "mentions", label: "Mentions", Icon: RiChat3Line },
] as const

const METRIC_LABELS = {
  tokens: "Tokens",
  requests: "Requests",
  spend: "Spend",
} satisfies Record<VercelTextUsageMetric, string>

/**
 * A segment of the switch: muted at rest, and the pick raised on the card colour. Under 384px the
 * switch and the source picker beside it tighten, so the longest source name still fits whole.
 */
const MEASURE_ITEM_CLASS =
  "h-control-lg text-muted-foreground hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:ring-border/70 gap-1.5 px-3 hover:bg-transparent aria-pressed:shadow-xs aria-pressed:ring-1 max-[24rem]:px-2 max-[24rem]:text-xs [&_svg]:size-3.5! max-sm:[&_svg]:hidden"

function pickable(model: UsageModel, logo: string | undefined): PickableModel {
  return {
    model: model.id,
    displayName: model.name,
    vendor: model.vendor,
    releaseDate: null,
    chartColor: vendorColor(model),
    logoUrl: logoDataUrl(logo),
  }
}

/** Words a reader types match a name whatever its dashes and spacing. */
function searchable(text: string) {
  return text
    .toLowerCase()
    .replaceAll(/[-_\s]+/g, " ")
    .trim()
}

function usePrefetchedBoards(view: UsageIndex | null) {
  const queryClient = useQueryClient()
  useEffect(
    () =>
      whenIdle(() => {
        for (const board of view?.boards ?? [])
          void queryClient.query(usageBoardQuery(board)).catch(noop)
      }),
    [view, queryClient],
  )
}

function UsagePage() {
  useMarkRouteHydrated()
  const { data: view } = useSuspenseQuery(usageQuery)
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const [query, setQuery] = useState("")
  const choice = chooseBoard(view, search)
  const loaded = useSuspenseQueries({
    queries: choice.boards.map(usageBoardQuery),
    combine: (results) => results.flatMap((result) => result.data ?? []),
  })
  const vercelText = loaded.find(isVercelTextBoard)
  const units = new Set([
    vercelText?.unit,
    ...(vercelText?.alternatives?.map((board) => board.unit) ?? []),
  ])
  const metrics = VERCEL_TEXT_USAGE_METRICS.filter((metric) =>
    units.has(VERCEL_TEXT_USAGE_UNITS[metric]),
  )
  const metric = metrics.find((available) => available === search.metric) ?? metrics[0]
  const boards = loaded.map((board) => usageMetricBoard(board, metric))
  usePrefetchedBoards(view)
  const models = new Map((view?.models ?? []).map((model) => [model.id, model]))
  const sources = new Map((view?.sources ?? []).map((source) => [source.name, source]))
  const picked = search.models ?? []
  const logoOf = (model: UsageModel | undefined) =>
    model?.vendor == null ? undefined : view?.logos[model.vendor]

  function update(next: Partial<typeof search>) {
    void navigate({
      search: (previous) => ({ ...previous, ...next }),
      replace: true,
      resetScroll: false,
    })
  }

  // The boards' own models, plus any picked elsewhere, so a pick can still be seen and dropped.
  const offered = [
    ...new Set([...boards.flatMap((board) => board.rows.map((row) => row.model)), ...picked]),
  ].flatMap((id) => {
    const model = models.get(id)
    return model ? [pickable(model, logoOf(model))] : []
  })
  const words = searchable(query)
  const rowsOf = (board: RankedBoard) =>
    board.rows.filter(
      (row) =>
        (picked.length === 0 || picked.includes(row.model)) &&
        (words === "" || searchable(`${row.name} ${row.version ?? ""}`).includes(words)),
    )
  const looks = (row: RankedRow): RowLook => {
    const model = models.get(row.model)
    return {
      color: vendorColor(model ?? { hue: null }),
      logoUrl: logoDataUrl(logoOf(model)),
      vendorLabel: model?.vendor == null ? null : vendorLabel(model.vendor),
    }
  }

  return (
    <PageShell className="flex flex-col pt-5 pb-12 max-sm:pt-3">
      <h1 className="sr-only">Usage</h1>
      {/* The controls set the block's width and the chips take it, paging past it, as on the
          Graphs page. A phone gives the switch and the source one row and the search the next. */}
      <div className="mx-auto mb-6 w-full max-w-full max-sm:mb-4 sm:w-fit">
        <CategoryTabs
          target="usage"
          open={choice.categories}
          unavailable={categoriesWithout(view, CATEGORY_KEYS)}
          className="sm:w-0 sm:min-w-full"
        />
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 max-sm:gap-x-2">
          <ToggleGroup
            aria-label="Measure"
            spacing={0.5}
            value={[choice.measure]}
            onValueChange={(values) => {
              const next = values[0]
              if (isUsageMeasure(next)) {
                update({
                  measure: next === "api" ? undefined : next,
                  via: undefined,
                  metric: undefined,
                })
              }
            }}
            className="bg-foreground/6 rounded-md p-0.5"
          >
            {MEASURES.map(({ measure, label, Icon }) => {
              const off = measure === "mentions" && !choice.mentionsOffered
              return (
                <ToggleGroupItem
                  key={measure}
                  value={measure}
                  disabled={off}
                  title={
                    off
                      ? choice.categories.length === 0
                        ? "No mentions right now"
                        : "Mentions aren't split by category"
                      : undefined
                  }
                  className={MEASURE_ITEM_CLASS}
                >
                  <Icon aria-hidden="true" />
                  {label}
                </ToggleGroupItem>
              )
            })}
          </ToggleGroup>
          <ViaSelect
            options={choice.options}
            value={choice.via}
            sources={sources}
            onChange={(via) => update({ via: via === "all" ? undefined : via, metric: undefined })}
          />
          <div className="flex min-w-0 items-center gap-x-5 max-sm:w-full max-sm:items-start max-sm:gap-x-2">
            {metric != null && metrics.length > 1 ? (
              <Select
                value={metric}
                onValueChange={(next) => {
                  if (next != null) update({ metric: next === "tokens" ? undefined : next })
                }}
              >
                <SelectTrigger
                  aria-label="Usage metric"
                  data-metrics={metrics.join(" ")}
                  size="lg"
                  className="text-foreground hover:border-input hover:bg-muted! border-transparent bg-transparent! px-2 shadow-none max-[24rem]:px-1 max-[24rem]:text-xs"
                >
                  <SelectValue>{METRIC_LABELS[metric]}</SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} align="start">
                  {metrics.map((value) => (
                    <SelectItem key={value} value={value}>
                      {METRIC_LABELS[value]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}
            <Separator orientation="vertical" className="h-7 self-center max-lg:hidden" />
            <ModelPicker
              models={offered}
              selected={picked}
              onChange={(next) => update({ models: next.length > 0 ? next : undefined })}
              onQueryChange={setQuery}
              shortcut
              emptyMeansAll
              placeholder="Search models"
              className="w-75 max-sm:min-w-0 max-sm:flex-1"
            />
          </div>
        </div>
      </div>
      {view == null ? (
        <DataState className="min-h-80" title="Usage isn't loading right now." />
      ) : boards.length === 0 ? (
        <DataState className="min-h-80" title="No usage data yet." />
      ) : (
        <div className="mx-auto flex w-full max-w-248 flex-col gap-10">
          {boards.map((board, place) => (
            <UsageBoard
              key={`${board.source}:${board.kind}:${board.category ?? ""}:${board.unit}`}
              place={place}
              board={board}
              rows={rowsOf(board)}
              looks={looks}
              sources={view.sources}
              empty={
                words === ""
                  ? "None of the picked models are on this board."
                  : `No model matches “${query.trim()}”.`
              }
            />
          ))}
        </div>
      )}
    </PageShell>
  )
}

function ViaMark({ via }: { via: UsageSourceName | "all" }) {
  return via === "all" ? (
    <RiStackLine aria-hidden="true" className="size-3.5" />
  ) : (
    <SourceLogo source={via} className="size-3.5" />
  )
}

/** "via" and the source the board comes from, as the Graphs page's axes read. */
function ViaSelect({
  options,
  value,
  sources,
  onChange,
}: {
  options: ReadonlyArray<ViaOption>
  value: UsageSourceName | "all" | null
  sources: ReadonlyMap<UsageSourceName, UsageSourceInfo>
  onChange: (via: UsageSourceName | "all") => void
}) {
  const label = (via: UsageSourceName | "all") =>
    via === "all" ? "All" : (sources.get(via)?.displayName ?? via)
  return (
    <p className="text-muted-foreground text-control flex items-center gap-1.5 max-sm:min-w-0 max-sm:flex-1 max-sm:justify-end">
      <span aria-hidden="true" className="max-[24rem]:hidden">
        via
      </span>
      <Select
        value={value}
        onValueChange={(next) => {
          const option = options.find((each) => each.via === next)
          if (option != null && option.boards.length > 0) onChange(option.via)
        }}
      >
        {/* Bare until hovered, as the Graphs page's source picker is. */}
        <SelectTrigger
          size="lg"
          aria-label="Usage source"
          className="text-foreground hover:border-input hover:bg-muted! min-w-0 gap-1.5 border-transparent bg-transparent! px-2 shadow-none max-[24rem]:px-1 max-[24rem]:text-xs"
        >
          <SelectValue className="min-w-0">
            {(selected: UsageSourceName | "all" | null) =>
              selected == null ? null : (
                <>
                  <ViaMark via={selected} />
                  <span className="truncate">{label(selected)}</span>
                </>
              )
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          align="start"
          className="w-max max-w-(--available-width) min-w-(--anchor-width)"
        >
          {options.map((option) => {
            const note = option.boards.length === 0 ? "no data" : null
            return (
              <SelectItem
                key={option.via}
                value={option.via}
                disabled={option.boards.length === 0}
                className="pr-8"
              >
                <ViaMark via={option.via} />
                {label(option.via)}
                {note == null ? null : (
                  <small className="text-muted-foreground text-2xs ms-auto ps-4">{note}</small>
                )}
              </SelectItem>
            )
          })}
        </SelectContent>
      </Select>
    </p>
  )
}
