import type { CachedPayload } from "../cache/cache"
import type { ArtificialAnalysisPayload, ModelsDevPayload } from "../providers"
import type { AggregatorInputs } from "./model-aggregator.types"
import type { AutomationBenchPayload } from "../providers/automation-bench/automation-bench"

import { ProvidersService } from "../providers"
import artificialAnalysisFixture from "./fixtures/artificial-analysis.json"
import arenaFixture from "./fixtures/arena.json"
import automationBenchFixture from "./fixtures/automation-bench.json"
import terminalBenchFixture from "./fixtures/terminal-bench.json"
import terminalBenchScienceFixture from "./fixtures/terminal-bench-science.json"
import modelsDevFixture from "./fixtures/models-dev.json"
import modelsDevListingFixture from "./fixtures/models-dev-listing.json"
import frontierMathFixture from "./fixtures/frontier-math.json"
import frontierMathTier4Fixture from "./fixtures/frontier-math-tier4.json"
import gpqaDiamondFixture from "./fixtures/gpqa-diamond.json"
import simpleQaVerifiedFixture from "./fixtures/simple-qa-verified.json"
import chessPuzzlesFixture from "./fixtures/chess-puzzles.json"
import mysteryGamePuzzlesFixture from "./fixtures/mystery-game-puzzles.json"
import mirrorCodeFixture from "./fixtures/mirror-code.json"
import arcPrizeFixture from "./fixtures/arc-prize.json"
import cursorBenchFixture from "./fixtures/cursor-bench.json"
import frontierCodeFixture from "./fixtures/frontier-code.json"
import reactBenchFixture from "./fixtures/react-bench.json"
import designArenaFixture from "./fixtures/design-arena.json"
import designArenaVideoFixture from "./fixtures/design-arena-video.json"
import designArenaTtsFixture from "./fixtures/design-arena-tts.json"
import higgsfieldArenaImageFixture from "./fixtures/higgsfield-arena-image.json"
import higgsfieldArenaVideoFixture from "./fixtures/higgsfield-arena-video.json"
import budgetPixelArenaFixture from "./fixtures/budgetpixel-arena.json"
import aaTextToImageFixture from "./fixtures/aa-text-to-image.json"
import aaTextToVideoFixture from "./fixtures/aa-text-to-video.json"
import aaTextToSpeechFixture from "./fixtures/aa-text-to-speech.json"
import artificialAnalysisSpeechToTextFixture from "./fixtures/artificial-analysis-speech-to-text.json"
import artificialAnalysisSpeechToSpeechFixture from "./fixtures/artificial-analysis-speech-to-speech.json"
import { catalogInput, metricSourceInput } from "./inputs"

export const fixtures = {
  designArena: designArenaFixture,
  designArenaVideo: designArenaVideoFixture,
  designArenaTts: designArenaTtsFixture,
  higgsfieldArenaImage: higgsfieldArenaImageFixture,
  higgsfieldArenaVideo: higgsfieldArenaVideoFixture,
  budgetPixelArena: budgetPixelArenaFixture,
  artificialAnalysisImage: aaTextToImageFixture,
  artificialAnalysisVideo: aaTextToVideoFixture,
  artificialAnalysisTts: aaTextToSpeechFixture,
  artificialAnalysisSpeechToText: artificialAnalysisSpeechToTextFixture,
  bigBenchAudio: artificialAnalysisSpeechToSpeechFixture,
  fullDuplexBench: artificialAnalysisSpeechToSpeechFixture,
  tauVoice: artificialAnalysisSpeechToSpeechFixture,
  cursorBench: cursorBenchFixture,
  frontierCode: frontierCodeFixture,
  reactBench: reactBenchFixture,
  frontierMath: frontierMathFixture,
  frontierMathTier4: frontierMathTier4Fixture,
  gpqaDiamond: gpqaDiamondFixture,
  simpleQaVerified: simpleQaVerifiedFixture,
  chessPuzzles: chessPuzzlesFixture,
  mysteryGamePuzzles: mysteryGamePuzzlesFixture,
  mirrorCode: mirrorCodeFixture,
  arcPrize: arcPrizeFixture,
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- JSON widens reasoning modes to string; editions.integration.test.ts checks it against a fresh read
  automationBench: automationBenchFixture as CachedPayload<AutomationBenchPayload>,
  terminalBench: terminalBenchFixture,
  terminalBenchScience: terminalBenchScienceFixture,
  arena: arenaFixture,
  artificialAnalysis: artificialAnalysisFixture satisfies CachedPayload<ArtificialAnalysisPayload>,
  modelsDev: modelsDevFixture satisfies CachedPayload<ModelsDevPayload>,
  modelsDevListing: modelsDevListingFixture,
}

/** The aggregator's inputs built from the committed fixtures, for tests. */
export function fixtureInputs(
  artificialAnalysis: CachedPayload<ArtificialAnalysisPayload> = fixtures.artificialAnalysis,
): AggregatorInputs {
  return {
    metricSources: [
      metricSourceInput(ProvidersService.metricSources.artificialAnalysis, artificialAnalysis),
      metricSourceInput(ProvidersService.metricSources.terminalBench, fixtures.terminalBench),
    ],
    catalog: catalogInput(fixtures.modelsDev),
  }
}

export function allFixtureInputs(): AggregatorInputs {
  const inputs = fixtureInputs()
  inputs.metricSources.push(
    metricSourceInput(ProvidersService.metricSources.designArena, fixtures.designArena),
    metricSourceInput(ProvidersService.metricSources.designArenaVideo, fixtures.designArenaVideo),
    metricSourceInput(ProvidersService.metricSources.designArenaTts, fixtures.designArenaTts),
    metricSourceInput(
      ProvidersService.metricSources.higgsfieldArenaImage,
      fixtures.higgsfieldArenaImage,
    ),
    metricSourceInput(
      ProvidersService.metricSources.higgsfieldArenaVideo,
      fixtures.higgsfieldArenaVideo,
    ),
    metricSourceInput(
      ProvidersService.metricSources.artificialAnalysisImage,
      fixtures.artificialAnalysisImage,
    ),
    metricSourceInput(ProvidersService.metricSources.budgetPixelArena, fixtures.budgetPixelArena),
    metricSourceInput(
      ProvidersService.metricSources.artificialAnalysisVideo,
      fixtures.artificialAnalysisVideo,
    ),
    metricSourceInput(
      ProvidersService.metricSources.artificialAnalysisTts,
      fixtures.artificialAnalysisTts,
    ),
    metricSourceInput(
      ProvidersService.metricSources.artificialAnalysisSpeechToText,
      fixtures.artificialAnalysisSpeechToText,
    ),
    metricSourceInput(ProvidersService.metricSources.bigBenchAudio, fixtures.bigBenchAudio),
    metricSourceInput(ProvidersService.metricSources.fullDuplexBench, fixtures.fullDuplexBench),
    metricSourceInput(ProvidersService.metricSources.tauVoice, fixtures.tauVoice),
    metricSourceInput(ProvidersService.metricSources.cursorBench, fixtures.cursorBench),
    metricSourceInput(ProvidersService.metricSources.frontierCode, fixtures.frontierCode),
    metricSourceInput(ProvidersService.metricSources.reactBench, fixtures.reactBench),
    metricSourceInput(ProvidersService.metricSources.arcPrize, fixtures.arcPrize),
    metricSourceInput(ProvidersService.metricSources.arena, fixtures.arena),
    metricSourceInput(ProvidersService.metricSources.automationBench, fixtures.automationBench),
    metricSourceInput(
      ProvidersService.metricSources.terminalBenchScience,
      fixtures.terminalBenchScience,
    ),
    metricSourceInput(ProvidersService.metricSources.frontierMath, fixtures.frontierMath),
    metricSourceInput(ProvidersService.metricSources.gpqaDiamond, fixtures.gpqaDiamond),
    metricSourceInput(ProvidersService.metricSources.chessPuzzles, fixtures.chessPuzzles),
    metricSourceInput(ProvidersService.metricSources.mirrorCode, fixtures.mirrorCode),
    metricSourceInput(ProvidersService.metricSources.frontierMathTier4, fixtures.frontierMathTier4),
    metricSourceInput(ProvidersService.metricSources.simpleQaVerified, fixtures.simpleQaVerified),
    metricSourceInput(
      ProvidersService.metricSources.mysteryGamePuzzles,
      fixtures.mysteryGamePuzzles,
    ),
    metricSourceInput(ProvidersService.metricSources.modelsDevListing, fixtures.modelsDevListing),
  )
  return inputs
}
