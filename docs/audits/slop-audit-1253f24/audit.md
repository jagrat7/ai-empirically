# LLM Graphs code audit
Commit `1253f24b249eb4779a31f9d6c762826c9bf30841`. Read-only review.
## Estimated net lines removable
| Group | Low | Medium | High | Total |
|---|---:|---:|---:|---:|
| Redundant checks | 5 | 0 | 0 | 5 |
| Unused code | 28 | 1 | 0 | 29 |
| Duplicate logic and setup | 85 | 33 | 0 | 118 |
| Weak or redundant tests | 36 | 11 | 0 | 47 |
| Stale or obvious comments | 10 | 0 | 0 | 10 |
| Obsolete compatibility | 0 | 0 | 0 | 0 |
| Pass-through wrappers | 7 | 0 | 0 | 7 |
| Other simplifications | 4 | 0 | 0 | 4 |
| Total | 175 | 45 | 0 | 220 |

The [decision log](decisions.tsv) records 187 submissions. Two repeat another finding. Of the 185 distinct candidates, 117 were accepted, 45 rejected and 23 held for more evidence. Only 43 contribute line savings. The decision log shows each original claim under **why** and the final assessment under **evidence**. Rejected and held claims remain in the log for traceability. The 41 defect locations include synthetic edge cases and related failures at multiple sites. They are not a count of production incidents.

The [coverage manifest](coverage.tsv) lists 441 source files and 100 test files covering 70,393 lines, plus 22 configuration and fixture files. Reviewers also parsed the remaining tracked JSON, JSONL and Parquet data separately. Source links point to the audited commit.

## What counted

I searched merged GitHub changes for examples and used the following tests for each candidate. The examples establish observable patterns. They cannot establish who wrote a particular line here.

| Pattern | Example from a merged change | Decision rule |
|---|---|---|
| Weak tests | [sionrbot-studio/blog #265](https://github.com/sionrbot-studio/blog/pull/265) removed length assertions guaranteed by the string builder and an existence check subsumed by another assertion. | Identify a production change the assertion alone catches. Preserve independent oracles, public schemas, and valuable regressions. |
| Empty wrappers | [wcstack #1065](https://github.com/wcstack/wcstack/pull/1065) removed a pathKeyOf wrapper. | Trace what the call adds, including binding, lazy loading, type boundaries, dispatch and public names. |
| Narrative or stale comments | [TheTree #676](https://github.com/TrieOH/TheTree/pull/676) removed narration and corrected references to nonexistent tools. | Preserve rationale, units, failure modes and nonobvious constraints. |
| Obsolete compatibility | [open-web-corpus #392](https://github.com/ekkuleivonen/open-web-corpus/pull/392) retired migration and snapshot fallbacks for unused old folder formats. | Look for old links, stored rows, client schemas, upgrades and documented rollback before assuming no users. |
| Impossible defenses | [blog #265](https://github.com/sionrbot-studio/blog/pull/265) removed a second unreachable version check and a dead launcher branch. | Require a guarantee on every path, including runtime inputs from storage and the network. |
| Duplicated behavior | [devsy #2540](https://github.com/devsy-org/devsy/pull/2540) shared repeated Compose probes and port forwarding. | Compare defaults, side effects and change ownership. Deduct the cost of the common implementation. |
| Dead code and suppressed failures | [wcstack #1065](https://github.com/wcstack/wcstack/pull/1065) found ignored loader errors and a leaked object URL. [kyber-weave #802](https://github.com/dpalfery/kyber-weave/pull/802) documented intentional empty catches. | Trace entry points and failure contracts. Missing behavior belongs in the bug list and saves zero lines. |

## Coverage and limits

The file manifest records the assigned paths, physical lines, and content hashes. It includes source and tests in hidden folders, shell entry points, stylesheets, migrations, dev scripts, and the separate Remotion package. Static images, fonts, lockfiles, prose, data-only fixtures, generated snapshots, and database metadata are outside the source count. The minified provider module fixture was included because it contains executable text. Two skill symlinks resolve to the same files.

The root package is private. GitHub reported zero public forks when checked. Private clones, copied files, deployed clients and old bookmarks cannot be ruled out. The review considered package scripts, CI, Vite and Nitro registration, generated routes, Vitest discovery, design gallery globs and raw source imports, verification journeys, published MCP inputs and stored data. In particular, old chart links and the MCP screen parameter are reachable outside the current import graph.

Net lines are estimates after replacement code. A moved helper is charged once. Line numbers refer to the original commit. Overlaps are excluded from subsequent claims. Risk is the risk of the proposed change, or impact for a bug. Low means local and easy to verify. Medium needs focused regression coverage. High affects persistent data, externally visible behavior or operational safety. Rejected or uncertain claims and defect fixes contribute zero. The audit changed no source or test files.

## Verification

- In a clean archive of the audited commit, installed the frozen root lockfile and ran `bun run check:quick`. The static checks passed. The commit matched origin/main, so Vitest selected no changed tests.
- Ran the full root suite. One checklist property timed out after 30 seconds. The same seed (1459507318) passed alone in 10.3 seconds. Repeating the full suite with four workers passed all 502 tests in 100 files. This supports a timing explanation, without establishing the cause.
- Local probes used synthetic inputs and existing functions. Two different DID URLs ending in `3kabcdefg2345` returned that same bare ID. A numeric X status ID followed by `abc` was accepted as the numeric prefix. `taggedJson` returned 200 for a GET with `If-None-Match: *`. A three-mount React harness that returned a fresh MediaQueryList for each call left three change listeners after unmount. The existing fake returns the same object for every call.
- Using an Arena fixture row with only its name varied, `Model (Non-Thinking)` produced the expected off mode. `Model-Non-Thinking` yielded on mode and the ID `Model-Non`. This shows what the parser does with those spellings. It does not imply that the current feed uses the failing spelling. Likewise `constructor` as an effort yielded a function, and a synthetic axis from 0 to 1e-110 threw a precision error. These are input-boundary cases.
- The isolated production build passed. Its output contains the two scheduled post tasks, the design page in both client and server bundles, and the MCP submit_posts handler. They remain entry points even without a normal import from a page.


## Defect evidence by location

### 2.38 · High risk

[src/server/services/providers/arena/arena.ts L73-77](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/arena/arena.ts#L73)

Trailing qualifier extraction splits at the last dash, so a negative reasoning marker flips to on. Reproduced via public toMetricRows with modelName 'model-non-thinking': raw ID is preserved, sourceModelId becomes 'model-non' and mode 'on'. Match complete multiword marker including the non- prefix before extracting the ID.

**Independent review.** The trailing parser sees the final token of non-thinking as thinking and assigns mode on while also truncating the id. The complete multiword marker must be matched first.

### 2.35 · High risk

[src/server/services/providers/artificial-analysis/media-arena.ts L151-155](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/media-arena.ts#L151)

creator('constructor') returns inherited Object constructor through CREATORS, corrupting metadata. Use an own-key lookup, retaining HOSTS suppression.

**Independent review.** CREATORS.constructor returns Object and corrupts media-arena metadata for a valid creator string.

### 2.41 · High risk

[src/server/services/providers/artificial-analysis/speech-to-text.ts L116-125](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/speech-to-text.ts#L116)

speechToTextModel('constructor','OpenAI') returns the Object constructor as name inherited from ALIASES, and toMetricRows later calls name.replaceAll. Use an own-key lookup.

**Independent review.** ALIASES.constructor resolves to Object and speechToTextModel later treats the returned name as a string, causing incorrect metadata or a replaceAll failure.

### 2.46 · High risk

[src/server/services/providers/automation-bench/automation-bench.ts L105-111](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/automation-bench/automation-bench.ts#L105)

readOriginal searches for any semver followed by a matching old-board tuple then rejects if the first result isn't 1.0.6. Repro by prefixing the valid route module with `W=` + '`9.9.9`' + `,G=1,K=[[1,` + '`Other`,`2%`,`$1`' + `]]` before valid tables. The 1.0.6 table is still present but can't be found. Anchor the regex to literal ORIGINAL.

**Independent review.** The regex accepts an unrelated first semver table and then returns null before reaching the valid ORIGINAL table. Anchoring on the literal ORIGINAL marker fixes this reachable prefix case.

### 2.33 · High risk

[src/server/services/providers/budgetpixel-arena/budgetpixel-arena.ts L65-66](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/budgetpixel-arena/budgetpixel-arena.ts#L65)

budgetPixelModelName('constructor') returns inherited Object constructor from OTHER_SOURCES_NAMES instead of a string. Use an own-key lookup before falling back to name.replace.

**Independent review.** OTHER_SOURCES_NAMES.constructor resolves to Object through the prototype chain, returning a function instead of a model string for reachable input.

### 2.40 · High risk

[src/server/services/providers/budgetpixel-arena/budgetpixel-arena.ts L128](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/budgetpixel-arena/budgetpixel-arena.ts#L128)

A valid maker string 'constructor' populates metadata.creator with Object constructor from CREATORS. Repro with any ranked input and maker:'constructor', compare typeof output creator. Guard own lookup.

**Independent review.** The BudgetPixel creator map is a plain object, so maker=constructor yields Object in metadata.

### 2.55 · High risk

[src/server/services/providers/cursor-bench/cursor-bench.ts L28-30](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/cursor-bench/cursor-bench.ts#L28)

A numeric HTML entity outside Unicode range triggers RangeError and fails the entire board. Repro parseCursorBenchPage with valid heading/headers and one cell containing &#99999999;. Replace invalid numeric entities with U+FFFD, following HTML decoding behavior.

**Independent review.** Number("99999999") passed to String.fromCodePoint throws RangeError. A malformed numeric entity can therefore abort an otherwise parseable page instead of decoding with replacement.

### 2.36 · High risk

[src/server/services/providers/design-arena/design-arena.ts L236-238](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/design-arena/design-arena.ts#L236)

creator('constructor') returns inherited Object constructor through CREATORS, corrupting metadata. Use an own-key lookup, retaining HOSTS suppression.

**Independent review.** DesignArena creator lookup has the same inherited constructor exposure for a reachable provider value.

### 2.54 · High risk

[src/server/services/providers/frontier-code/frontier-code.ts L103-104, 176](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/frontier-code/frontier-code.ts#L103)

Both harness and creator lookup are on plain objects. A row with model "constructor" and harness "constructor" returns a function in metadata and stringifies the Object constructor into configuration. Call toMetricRows directly with a valid typed row.

**Independent review.** Both maps are plain objects, so model or harness constructor values resolve to Object and leak a function or its stringification into output.

### 2.34 · High risk

[src/server/services/providers/higgsfield-arena/higgsfield-arena.ts L101-103](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/higgsfield-arena/higgsfield-arena.ts#L101)

higgsfieldModelName('constructor', null) returns inherited Object constructor from OFFICIAL_NAMES instead of a string. Use an own-key lookup before falling back.

**Independent review.** OFFICIAL_NAMES.constructor has the same inherited-property bug and can return Object as the canonical model name.

### 2.23 · High risk

[src/server/services/providers/react-bench/react-bench.ts L122-126](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/react-bench/react-bench.ts#L122)

The duplicate check treats empty strings as real IDs while rowSchema rejects them. Repro parseReactBenchPage with one well-formed run and two records id:'' throws duplicate instead of dropping those invalid rows. Exclude empty IDs from identity checks.

**Independent review.** The identity filter retains empty strings, so two invalid empty-id records trigger the duplicate guard before parseRows can drop them. Filtering nonempty ids fixes the reachable parse failure.

### 2.25 · High risk

[src/server/services/providers/react-bench/react-bench.ts L147-151](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/react-bench/react-bench.ts#L147)

CREATORS uses a plain object and fallback via ??, so a valid model 'constructor' returns a function as metadata.creator; a valid 'particle-ai/model' is fine but 'particle-ai-model' is parsed as org particle and cannot match the declared hyphenated key. Use own keys and preserve known multiword prefixes.

**Independent review.** CREATORS is a plain object, so constructor resolves to Object. The prefix split also loses the declared particle-ai key for hyphenated no-slash ids.

### 2.1 · High risk

[src/server/services/providers/utils.ts L98-103](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/utils.ts#L98)

The plain LEVEL_ALIASES record reads inherited keys. Repro normalizeLevel('constructor') returns the Object constructor rather than the input string, so reasoningFromEffort('constructor') yields an invalid level. Use an own-property lookup or Map.

**Independent review.** Plain object lookup exposes Object.prototype.constructor. A caller can supply this string through the provider effort field.

### 1.12 · High risk

[src/server/services/x-posts/bluesky.ts L152-161, 320-339](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/x-posts/bluesky.ts#L152)

Record keys identify posts only within a repository; two distinct DIDs can have the same valid rkey. Submitting links with the same rkey and different DIDs collapses them in library.ts:75–79; intake.ts:176–178 and posts.id primary key repeat the collision. Repro with two valid different DID thread responses for one rkey and assert two persisted posts and distinct client IDs. Use canonical AT identity and migrate persisted IDs/blocks/seen.

**Independent review.** Bluesky rkeys are only repository-local. intake.ts deduplicates by lead.id and posts.id is globally keyed, so identical rkeys from different DIDs can collide. Canonical DID+rkey identity is required, with a migration for existing rows.

### 1.41 · High risk

[src/server/services/x-posts/copy.ts L17, 106-122](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/x-posts/copy.ts#L17)

Legacy row parser accepts every string as a URL, then independently splits it for the post id and defaults source to X, while its report claims unreadable inputs were skipped. A complete legacy row with url='not a post' passes, persists id='not a post', and cannot subsequently be addressed by setBlocked (library.ts:95–96). Repro copyToDatabase with a malformed but otherwise complete row. Infer the source-specific id from a validated canonical URL, or document opaque import.

**Independent review.** rowsFromRedis accepts any syntactically complete URL string, derives an opaque id, and defaults non-HN sources to X. Malformed legacy links can persist unusable rows despite the unreadable report.

### 1.39 · High risk

[src/server/services/x-posts/intake.ts L214, 232-239](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/x-posts/intake.ts#L214)

Two overlapping submits for the same post both accept locally and both claim it in report/run, even when onConflictDoNothing at 234 makes one insert a no-op. Repro delay mocked provider responses until both request snapshots have read the empty store, then release both and compare accepted reports to single stored row. Record effective inserts atomically with run counters or serialize post intake.

**Independent review.** openIntake snapshots known ids before concurrent work and inserts with onConflictDoNothing. Two overlapping submissions can both report accepted despite one row being discarded. Effective insertion or serialization is needed for accurate reports and run accounting.

### 1.40 · High risk

[src/server/services/x-posts/refresh.ts L169-181](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/x-posts/refresh.ts#L169)

Refreshed content can contain a changed X handle or Bluesky handle, but authorKey and authorHandle used to filter in refresh.ts:123–125 and view/store.ts:26–27 stay frozen. Repro refresh an X post whose FxTwitter screen_name changed, block the new handle, and observe the published card still shows with the new handle. Update author identity together with refreshed content and define handling for old handle blocks.

**Independent review.** refresh updates content and scores but leaves authorKey and authorHandle frozen. Handle/DID identity changes can make block filtering and displayed identity inconsistent after refresh.

### 1.15 · High risk

[src/server/services/x-posts/view.ts L95-102, 147-153, 185-196](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/x-posts/view.ts#L95)

The envelope accepts any gzip string; malformed compressed bytes or JSON escapes readSharedCopy because its catch handles only StoreUnreachableError. Repro by setting a syntactically shaped shared envelope with invalid gzip and starting with a reachable initialized DB: examplesView rejects before Neon fallback. Treat unreadable payload as a cache miss and rebuild. Reproduced with PGlite and MemoryStore, which returned Z_DATA_ERROR instead of the database view.

**Independent review.** decode lets gunzipSync and JSON.parse throw for a malformed shared cache payload. readSharedCopy only catches StoreUnreachableError, so one corrupt cache value can reject examplesView instead of falling back to Neon.

### 5.26 · High risk

[src/ui/lib/model-view.ts L16-35, 246-260](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/model-view.ts#L16)

offeredVariants distinguishes harness in variantKey at 126–129 but toModel drops harness at 246–260. Repro with one entry and two required-source variants of same mode, level and configuration, differing only in harness (server derive.ts:581 preserves both). offeredVariants returns both but comparison-plot-data.ts:355–357 creates the same point and series IDs, and pointById at 374 silently overwrites one. Carry complete run identity local to the UI model or carry harness to the plot builder. Tests at model-view.test.ts:31–49 vary configuration, leaving harness-only differences uncovered.

**Independent review.** Confirmed derive preserves harness while toModel drops it, allowing identical UI point IDs and pointById overwrite.

### 11.3 · Medium risk

[docs/launch-video-remotion/scripts/qa/qa.py L90-102](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/docs/launch-video-remotion/scripts/qa/qa.py#L90)

Flash detection only appends a transition when the direction changes inside the loop. A monotonic run that ends at the final frame never gets closed and therefore cannot contribute its terminal event to flashes. Repro with a region whose luminance rises above the threshold, falls below it, then rises again through the last frame: the second opposing transition is absent from events, so a real end-of-video flash is not counted and the QA gate can pass incorrectly. Track and evaluate the final run after the loop.

**Independent review.** Replayed the loop on luminance [0,1,0,1,0,1], all within one second. It emits four events, yielding three flashes and no gate failure. Evaluating the terminal run yields five events and four flashes, triggering the existing gate at lines 103–107.

### 4.3 · Medium risk

[src/server/services/graph-pins/index.ts L113-124](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/graph-pins/index.ts#L113)

`set` commits Neon first, then performs the Redis hash write, and only then writes the change marker. If `writeSharedHashField` fails after the DB commit, the marker remains at its old value and other processes keep serving the old `latest` pins indefinitely. The next read does not restore because `restoreOnce` runs only when the marker is null, and the DB row now exists so Redis appears healthy. Repro: use a `SourceCache` whose `writeSharedHashField` rejects after `saveToDatabase`, call `GraphPinsService.set`, then read from a second cache instance. Persist the marker or invalidate/restore on this partial failure, or make the DB/cache/marker update recoverable as one protocol.

**Independent review.** GraphPinsService.set commits saveToDatabase before writeSharedHashField and markChanged. If the hash write rejects, marker and latest remain old, while a second process read sees the old marker and reads stale cached pins. restoreFromDatabase is only used for a null marker. The proposed partial-failure scenario is valid and needs recovery or marker invalidation.

### 15.1 · Medium risk

[src/server/services/providers/artificial-analysis/effort.ts L118-125](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/effort.ts#L118)

A known level word inside a name can be imagined as effort even if no part of the slug was removed. Reproduced namelessEffort('mistral-medium-3', parseArtificialAnalysisEffort('mistral-medium-3',''), new Set(['mistral-medium-3'])) returning mode on and level medium. Require the tentative parse to actually peel a level before accepting another named run as corroboration.

**Independent review.** Reproduced with the corroborator produced by parse('mistral-medium-3-high', 'Mistral Medium 3 (High)') and a distinct nameless raw slug. The provider builds exactly this set from named rows at artificial-analysis.ts:84–96. A same-ID match is legitimate for explicit named levels with no slug marker, but cannot substantiate inferred nameless effort when no level was removed.

### 15.3 · Medium risk

[src/server/services/providers/artificial-analysis/media-arena.ts L79-82](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/media-arena.ts#L79)

AA_TEXT_TO_SPEECH.rename('Voice','constructor') returns a string beginning with 'function Object() { [native code] }' because the speech-specific lab prefix table is a plain object and the fallback lookup accepts inherited keys. Use an own key lookup.

**Independent review.** Direct Bun repro returned 'function Object() { [native code] } Voice' for creator constructor. Provider row schema accepts every nonempty creator, and toMetricRows invokes rename at line 197. Adding an own-key lookup protects legitimate unknown labs too. The separate CREATORS lookup at line 153 has the same inherited-key issue.

### 15.5 · Medium risk

[src/server/services/providers/artificial-analysis/speech-to-speech.ts L93-94, 120](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/speech-to-speech.ts#L93)

speechModel({name:'GPT Non-Reasoning',slug:'gpt-non-reasoning'}) returns mode on because the word boundary matches after the hyphen in the negated marker. Use explicit negative recognition, with config semantics verified against the provider's current voice models.

**Independent review.** Direct repro returns mode on for GPT Non-Reasoning. A word-boundary matcher was intentionally introduced in 03b2e5a to catch Thinking voice runs and leave unstated modes unknown; keep that behavior while resolving explicit negation first. No existing provider fixture indicates the two-word negation should mean on.

### 15.6 · Medium risk

[src/server/services/providers/artificial-analysis/speech-to-text.ts L123-125](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/speech-to-text.ts#L123)

speechToTextModel('Gemini (High) (Preview)', 'Google') returns 'Gemini (High)' at high effort, deleting the preview qualifier. parseNameEffort traverses every parenthetical, but removal blindly targets the last parenthetical. Remove the recognized effort token at its own location and preserve unrelated qualifiers.

**Independent review.** Bun returned Gemini (High) at level high from Gemini (High) (Preview). Provider toMetricRows:168–188 uses that name for display and grouping, so this can change model identity. Preserve qualifiers and remove the actual level token. Do not narrow parseNameEffort to the terminal group since the language provider intentionally reads all groups.

### 15.7 · Medium risk

[src/server/services/providers/artificial-analysis/speech-to-text.ts L97-101](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/speech-to-text.ts#L97)

One invalid row with id '' shadows other blank-ID malformed rows before rowSchema can diagnose each; deduplication also lets an invalid selected object shadow a usable full-list object with the same id. Repro defaultSelected=[{id:'x'}], hostModels=[valid row with id:'x']; parser throws no parseable rows. Deduplicate valid rows by ID, retaining per-row rejection diagnostics.

**Independent review.** Bun reproduced failure with a partial object in defaultSelected and a complete parsed row with the same id in hostModels. Keep default-selected precedence among valid duplicates and keep Flight reference handling. The second list already supports complete objects, so using valid fallback rows matches the parser contract.

### 2.24 · Medium risk

[src/server/services/providers/react-bench/react-bench.ts L191-208](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/react-bench/react-bench.ts#L191)

A row with hasEstimatedUsage:true and avgOutTokens:123 still displays 'Mean output tokens/rollout: 123' in score detail although the metric reader suppresses that estimate. Apply the same predicate or explicitly badge it as estimated.

**Independent review.** describe currently prints avgOutTokens even when hasEstimatedUsage makes the metric unavailable. Detail and metric output can disagree for a reachable valid row.

### 2.2 · Medium risk

[src/server/services/providers/utils.ts L125-128](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/utils.ts#L125)

reasoningFromEffort('--_') produces on/empty because raw trim is nonempty but normalization consumes all characters. Use normalized emptiness, with the documented fallback mode.

**Independent review.** Normalization can produce an empty level from nonempty punctuation. The fallback currently returns on with an invalid empty level.

### 1.37 · Medium risk

[src/server/services/x-posts/bluesky.ts L207-217](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/x-posts/bluesky.ts#L207)

Direct media playlists are valid HLS but parser always fetches the first non-comment URI as a child playlist. Given an initial response containing EXTINF records directly, requests segment bytes and returns null instead of computing the duration. Detect EXTINF in the initial response and sum it before looking for a child playlist. Reproduced with a fake fetch returning #EXTINF:3.5: the helper returned null.

**Independent review.** playlistDurationMs assumes the first non-comment line is a child playlist. A valid media playlist with EXTINF lines directly causes it to fetch a segment as a playlist and return null.

### 1.22 · Medium risk

[src/server/services/x-posts/hn-posts.ts L158-171](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/x-posts/hn-posts.ts#L158)

The <meta ...> matcher stops at > inside quoted attributes. Repro metaTags('<meta property="og:image:alt" content="A > B">') returning no alt, or a quoted image URL with > being truncated. Match the HTML tag with quote-aware parsing. Reproduced directly with metaTags, which returned a map of size 0.

**Independent review.** The meta tag scanner uses /<meta\b[^>]*>/, which terminates at > inside quoted attributes. Valid metadata containing a quoted > is skipped or truncated.

### 1.16 · Medium risk

[src/server/services/x-posts/library.ts L127-144](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/x-posts/library.ts#L127)

Refiling selects distinct (id,name) pairs but updates every row matching id. If one legacy id has two stored names that match different current entries, multiple updates target the same old id and the first wins for every row. Repro seed two posts sharing old id with distinct model names and distinct exact newer matches. Scope each update by old id and name and count distinct moves as the API promises.

**Independent review.** refilePosts selects distinct (id,name) pairs but updates by id alone. Two legacy rows sharing an id with different names can be moved by the first update and counted incorrectly.

### 1.36 · Medium risk

[src/server/services/x-posts/screening.ts L120-125, 197-202](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/x-posts/screening.ts#L120)

A needed first preview normally throws on network failure, but when downloaded bytes are unsupported or impossible to fit shown returns [] even for required previews. Repro as a lead image of unsupported format and positive Jev response: it is judged without its required evidence. Enforce the preview.needed contract for no-image results as well, or explicitly redefine that field.

**Independent review.** When preview.needed is true, shown catches unsupported or unloadable media and returns an empty list. The request then proceeds without required evidence, violating the field's apparent contract.

### 1.14 · Medium risk

[src/server/services/x-posts/x-posts.ts L18-19](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/x-posts/x-posts.ts#L18)

POST_LINK guards only against one more digit. leadTo('https://x.com/maker/status/12345abc') resolves 12345 and can act on a different post. Require a path/query/hash boundary after the complete ID; apply analogous scrutiny to Bluesky path tails. Reproduced directly with x.lead.

**Independent review.** POST_LINK accepts a valid numeric prefix followed by arbitrary letters because the negative lookahead checks only another digit. A path/query/hash boundary is needed before extracting the id.

### 1.38 · Medium risk

[src/server/services/x-posts/x-posts.ts L127-134](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/x-posts/x-posts.ts#L127)

sizes appends ?name to every pbs URL. FxTwitter video thumbnails retain their query parameters through readMedia line 73, so an input like https://pbs.twimg.com/media/a.jpg?format=jpg yields '?format=jpg?name=large' without a name parameter. Use URL.searchParams.set to preserve existing query parameters.

**Independent review.** sizes appends '?name=...' to a URL that may already contain a query string, producing malformed parameters. URL.searchParams.set preserves existing parameters.

### 5.4 · Medium risk

[src/ui/lib/chart-markdown.ts L90-104](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/chart-markdown.ts#L90)

The answer says all task source parameters are ignored and names the Score benchmark even when no Score axis exists. Repro request with Accept: text/markdown and /?x=cost&y=duration&xSource=designArena (choose any source publishing both metrics). graph-state.ts:41–56 and 67–71 use that source when no Score axis exists. Use actual scoreSourceOf to determine whether the task metric follows Score, and describe the resolved task benchmark on a score-free chart.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 5.3 · Medium risk

[src/ui/lib/theme-colors.ts L64-80, 121-132](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/theme-colors.ts#L64)

Cache survives the last unsubscribe (129–132), and starting a new observer does not clear it or increment the version. Repro on a page with a mounted 3D chart: open in light mode, leave 3D so the last consumer in comparison-chart-3d.tsx:1435 unmounts, toggle dark, revisit 3D. Reads before subscribe bypass the stale cache, but subsequent resolve calls with the observer active can reuse light-mode colors from the same version. Invalidate cache on stop or start. Also avoid caching per-call fallbacks under a value-only cache key, since chart-image.ts:451 and 412 request the same variable with different fallbacks.

**Independent review.** Confirmed cache survives stopObserving and resolveCssColor reads the retained value after a later observer starts. Fallback values also share key.

### 5.30 · Medium risk

[src/ui/lib/theme.ts L98-110](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/theme.ts#L98)

window.matchMedia creates a fresh MediaQueryList for each call, so subscribe adds the change listener to one object (100) and removes it from another (108). Repro through useTheme by mounting then unmounting the last subscriber and changing the OS color scheme with no saved preference. The original listener may still apply the theme. Keep the MQL returned at subscription startup and disconnect that instance. theme.integration.test.tsx:43 hides this because its fake returns one shared object.

**Independent review.** Confirmed separate matchMedia objects make removeEventListener ineffective when a browser returns a fresh object per call. Existing shared test mock masks this.

### 2.53 · Low risk

[src/server/services/providers/higgsfield-arena/higgsfield-arena.ts L126](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/higgsfield-arena/higgsfield-arena.ts#L126)

The interpolated copy reads "between images two anonymous models" (compare board.compares), omitting a preposition between the object and the models. Check new HiggsfieldArenaProvider().summary and its video counterpart.

**Independent review.** The generated summary says “between images two anonymous models,” which is grammatically incorrect and differs from the board’s compares value. The public summary is directly affected.

### 6.1 · Low risk

[src/ui/components/ui/input-group.tsx L59](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/components/ui/input-group.tsx#L59)

InputGroupAddon's click handler focuses only parent.querySelector('input'). InputGroupTextarea is an explicitly supported sibling (lines 129-140) and the demo uses addons/input-group controls, but clicking an addon beside a textarea leaves the textarea unfocused. Use a selector for both input and textarea (or the data-slot=input-group-control) while preserving the button guard.

**Independent review.** The sole existing textarea demo has no addon (input-group.demo.tsx:56–60), so this is a composition bug rather than a current demo failure. Put InputGroupAddon containing plain text beside InputGroupTextarea inside InputGroup and click the text: the handler searches only for input. Both supported controls declare data-slot=input-group-control. Keep the button guard.

### 5.6 · Low risk

[src/ui/lib/http-cache.ts L16-20](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/http-cache.ts#L16)

For routes using an existing representation, If-None-Match: * must match the existing representation on GET (RFC 9110 conditional request semantics). Repro GET /api/models/snapshot-index with If-None-Match: * when data exists. Handler api.models.snapshot-index.ts:16 reaches taggedJson and returns 200 because '*' does not equal the quoted ETag. Accept a trimmed standalone wildcard.

**Independent review.** HTTP conditional semantics support wildcard matching. taggedJson currently only compares exact tags, so GET If-None-Match:* fails to return 304.

### 5.5 · Low risk

[src/ui/lib/llms-txt.ts L49-53, 132-133](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/llms-txt.ts#L49)

Guide says cost/duration/tokens always follow Score. Repro with a no-Score task comparison and a source publishing all requested task metrics, e.g. cost vs duration pinned to a benchmark publishing both. graph-state.ts:41–56 and 67–71 honor a shared pinned task source. Update guidance in the live /llms.txt and markdown chart guide.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

## Redundant checks

### 2.17 · Low risk · 2 net lines

[src/server/services/providers/harbor/harbor.ts L14-19, 51](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/harbor/harbor.ts#L14)

Zod 4 z.number already enforces finiteness, so both .finite checks repeat validation.

**Independent review.** The Harbor number schemas already reject NaN and infinities in Zod 4. Both finite calls duplicate that guarantee.

### 2.18 · Low risk · 2 net lines

[src/server/services/providers/harbor/harbor.ts L166-168](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/harbor/harbor.ts#L166)

Equality to row.n_trials already implies count is an integer > 0 whenever row.n_trials is a number; the row schema validates that and null must still be excluded.

**Independent review.** row.n_trials is validated as a positive integer, so equality with it implies the count is already an integer and positive. Null exclusion remains necessary.

### 2.51 · Low risk · 1 net lines

[src/server/services/providers/frontier-code/frontier-code.test.ts L139](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/frontier-code/frontier-code.test.ts#L139)

valid is already filtered to measured.kind === 'measured'; arrange the filter to retain the narrowed discriminant type (using the type-predicate result or a flatMap) and delete the unreachable throw.

**Independent review.** The preceding filter guarantees measured.kind is measured, making the default throw unreachable. Preserve the narrowing in the filter and remove the dead branch.

## Unused code

### 5.16 · Low risk · 13 net lines

[src/ui/components/category-tabs.tsx L29, 389-400](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/components/category-tabs.tsx#L29)

UPCOMING_CATEGORIES is an empty tuple in category-graphs.ts:63 and cannot render a soon badge. Remove the import and empty render loop together with that declaration.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 4.1 · Low risk · 7 net lines

[src/server/services/usage/boards.ts L20-26](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/usage/boards.ts#L20)

Remove the unused recentDays helper and its comment. Both callers of the underlying date logic already select the appropriate window directly.

**Independent review.** rg across source, dev, docs, scripts and build configuration finds no caller of recentDays. changeOf and combineBoards inline the same recent-day calculation. This is an unused exported helper with no repository-supported external package surface.

### 5.15 · Low risk · 4 net lines

[src/ui/lib/category-graphs.ts L62-66](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/category-graphs.ts#L62)

UPCOMING_CATEGORIES is a static empty array. The only consumer is category-tabs.tsx:389–400, where the soon badge loop never emits markup. Derive CategoryKey from CATEGORY_GRAPHS.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 5.32 · Low risk · 2 net lines

[src/ui/lib/paper-rulings.ts L1-2, 17, 21](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/paper-rulings.ts#L1)

Every call passes exactly three arguments (chart-marks.ts:466–467 and comparison-chart-3d.tsx:320), and no test overrides subdivisions. Use a private constant directly and drop the now-impossible subdivisions < 2 check.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 10.3 · Low risk · 1 net lines

[.agents/skills/verify-llm-graphs/journeys/examples-sort.mjs L49](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/.agents/skills/verify-llm-graphs/journeys/examples-sort.mjs#L49)

`models` is declared as a Set helper and has no references anywhere in the journey. It is dead code and should be removed.

**Independent review.** examples-sort.mjs:49 declares a local function that has no references. Displayed model results use modelOrder and other occurrences of models are object properties, fixture properties, or text. The skill runner imports only the default journey (browse.mjs:100).

### 2.12 · Medium risk · 1 net lines

[src/server/services/providers/models-dev/listing.ts L4, 122](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/models-dev/listing.ts#L4)

None of the fixed readers at lines 72–91 defines describe, so this always serializes an empty measurements object. MetricRow permits absence and the consumers use optional measurements.

**Independent review.** No fixed reader defines describe, so describeMetrics always returns an empty object here. The import and call can be removed while optional measurements remain valid.

### 5.20 · Low risk · 1 net lines

[src/ui/lib/chart-styles.ts L40](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/chart-styles.ts#L40)

CHART_EASE is defined here and has no repo caller. rg found no references from source, build config, docs or dev scripts. Existing animation implementations use their own easing values.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

## Duplicate logic and setup

### 2.20 · Medium risk · 19 net lines

[src/server/services/providers/react-bench/react-bench.ts L17-18, 85-104](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/react-bench/react-bench.ts#L17)

Identical Next Flight chunk decode in design-arena.ts:135–150 and speech-to-text.ts:49–64, including malformed-script isolation. Extract one utility and reuse existing damage regression cases.

**Independent review.** ReactBench, DesignArena, and speech-to-text contain the same per-script Next Flight decoding and malformed-script isolation. One helper can preserve the existing behavior and remove the duplicate implementations. Net is recorded once here.

### 5.36 · Low risk · 15 net lines

[src/ui/lib/chart-share.test.ts L11, 16-44](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/chart-share.test.ts#L11)

Local makeModel repeats the shared chart-test-arbitraries.ts:24–45 fixture builder and overrides only a few defaults. Use the shared builder, preserving OpenAI vendor and the popup display name default.

**Independent review.** The independent review confirmed the shared factory can supply the common fields. Use the lower estimate from 14.4 to allow for CSV-specific vendor, display name, null values and source overrides.

### 14.1 · Low risk · 14 net lines

[src/server/api/mcp.ts L25-39](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/api/mcp.ts#L25)

Use CATEGORIES and MEDIA_CATEGORIES (alias MEDIA) from x-posts/examples.ts:4-18. The MCP enums repeat the same values and order, including speech-to-text. Preserve tool input schemas.

**Independent review.** The MCP schema literals at mcp.ts:25-39 are byte-for-byte the same values and order as x-posts/examples.ts:4-18. mcp.ts already imports XPostsService from that subsystem, so importing the exported constants does not create a new architectural boundary or alter the public zod enum. MEDIA can be an alias of MEDIA_CATEGORIES. Keep the schema behavior while removing the second source of truth.

### 2.42 · Medium risk · 12 net lines

[src/server/services/providers/artificial-analysis/speech-to-text.ts L66-81](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/speech-to-text.ts#L66)

The scan for escaped strings and a balanced JSON slice duplicates design-arena.ts:152–166. One helper can accept either array or object and preserve caller error context. Count shared helper addition only once.

**Independent review.** The escaped-string Flight scan and balanced JSON reader duplicate DesignArena logic. A generic helper accepting array or object roots can preserve both callers. Net is counted once here.

### 5.2 · Low risk · 11 net lines

[src/ui/lib/model-snapshot.ts L10-14, 176-184](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/model-snapshot.ts#L10)

Local whenIdle repeats when-idle.ts:2–9, including the cancel semantics and 200 ms fallback. Both callback deadlines are 2000 ms (contracts/snapshot.ts:22). Share the helper with snapshot, usage.tsx:126, and show-more.tsx:63. Keep the contract deadline if this timeout should remain shared.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 14.5 · Low risk · 10 net lines

[src/ui/components/comparison-chart.integration.test.tsx L43-72](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/components/comparison-chart.integration.test.tsx#L43)

Use chart-test-arbitraries.ts:24-45 for base model, effort mode, level, metricRecord and null sources. Preserve the chart-specific terminalBench sources, capitalized name and numeric defaults.

**Independent review.** comparison-chart.integration.test.tsx:43-72 duplicates chart-test-arbitraries.makeModel. Its capitalized displayName, vendor=model, terminalBench source fields, and numeric defaults can all be passed as explicit overrides to the shared helper. The chart-specific terminalBench setup and fixed regression models remain, while the duplicated metricRecord/model metadata construction disappears.

### 14.2 · Low risk · 8 net lines

[src/server/api/unlisted-models.integration.test.ts L27-35](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/api/unlisted-models.integration.test.ts#L27)

Move mcp.integration.test.ts:37-45 to fixture-inputs.ts and import the payloads and start. Same fixture set and minimum fetch time. Keep this suite’s separate cache, network and database setup. Cost of moving the original allowed for here.

**Independent review.** The three suites build the same unfiltered payloads and earliest timestamp. Keep the common setup unfiltered. The existing fixture-service helper selects only active sources, so do not substitute that filtered set without checking equivalence.

### 15.9 · Low risk · 8 net lines

[src/server/services/providers/design-arena/design-arena.test.ts L13-17, 26-38](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/design-arena/design-arena.test.ts#L13)

Next Flight fixture scripts, arbitrary chunk slicing, and broken script insertion duplicate react-bench.test.ts:15–20,40–50 and much of speech-to-text.test.ts:24–39. Pass independently constructed Flight text to a shared test helper. Preserve Next's literal '<' escaping from speech-to-text tests. Net counts the shared helper once by keeping ReactBench's implementation as the basis.

**Independent review.** The three private fixture builders share arbitrary chunking, and the DesignArena and ReactBench malformed scripts are identical. Keep benchmark-specific records and ReactBench's deliberately damaged chunk test. Count the moved helper, imports, API signature adjustment, and literal less-than escaping before crediting savings.

### 5.1 · Low risk · 8 net lines

[src/ui/lib/graph-choices.ts L5, 8, 24-31](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/graph-choices.ts#L5)

Local isCategoryKey and isMetric repeat category-graphs.ts:122–124 and metrics.ts:27–29. Import the canonical predicates. Both narrowed values here start as strings from Object.entries.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 14.3 · Low risk · 7 net lines

[src/ui/lib/graph-combinations.integration.test.ts L28-37](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/graph-combinations.integration.test.ts#L28)

Consume the same payloads and minimum timestamp extracted from mcp.integration.test.ts:37-45 into fixture-inputs.ts. Retain a clock function and the separate fetch trap.

**Independent review.** graph-combinations.integration.test.ts:29-37 repeats the same ProvidersService-to-fixtures mapping already used by the two API integration suites. Its clock is only the minimum fetchedAt, matching the shared start helper. Importing the shared values leaves the fetch trap and MemoryStore construction local, so the test's isolation and assertion remain intact.

### 2.26 · Low risk · 4 net lines

[src/server/services/providers/artificial-analysis/metrics.ts L22, 30, 65-67](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/metrics.ts#L22)

MetricProvider.readMetrics delegates to utils.ts:79–90, which already rejects nonfinite or negative scores and costs. rg confirms this reader object is imported only by ArtificialAnalysisProvider.

**Independent review.** The AA metrics reader duplicates generic finite/nonnegative sanitization already performed by utils.readMetrics. It is only consumed through ArtificialAnalysisProvider.

### 2.15 · Medium risk · 2 net lines

[src/server/services/providers/models-dev/listing.ts L9-11, 26, 130-134](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/models-dev/listing.ts#L9)

models-dev.ts:8–10,16,30–32,49–52 repeat upstream base URL, timeout, model ID schema, and endpoint pair. Share lightweight upstream declarations without combining cache keys or payloads.

**Independent review.** The two models.dev adapters repeat the same upstream URL, timeout, id schema, and endpoint pair. A small shared declaration reduces drift without merging cache keys or payload formats.

## Weak or redundant tests

### 2.48 · Medium risk · 11 net lines

[src/server/services/providers/artificial-analysis/artificial-analysis.integration.test.ts L23-35, 194-210](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/artificial-analysis.integration.test.ts#L23)

The property only exercises public in-memory validatePayload and never fetches, decodes, or caches a response. It duplicates the measured helper from artificial-analysis.test.ts:9–21. Move the test body to the unit suite and use its helper, or drive SourceCache.refreshNow here if preserving an integration check.

**Independent review.** The integration property only calls in-memory validatePayload and does not exercise fetch, decoding, or cache behavior. It duplicates a unit helper and should be moved or made a real refresh integration.

### 5.37 · Low risk · 10 net lines

[src/ui/lib/chart-share.test.ts L166-175](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/chart-share.test.ts#L166)

Both assertions inspect data.series/points from buildPlotData and never inspect exported rows. comparison-plot-data.test.ts:146–165 already checks series membership and effort sorting. Actual output row order is asserted at 187–203; remove this repeated buildPlotData check.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 5.41 · Low risk · 10 net lines

[src/ui/lib/graph-state.test.ts L136-145](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/graph-state.test.ts#L136)

The test says it checks measured values, but compares only offered model.sources to the input binding; model-view.ts:241 assigns that field directly. graph-combinations.integration.test.ts:114–128 checks actual measured values and declared source, and model-view.test.ts:215–255 already has a provenance property.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 5.45 · Low risk · 9 net lines

[src/ui/lib/comparison-view.test.ts L107-115](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/comparison-view.test.ts#L107)

comparisonSources test asserts it appends metricProviders("score") by calculating the same list as comparison-view.ts:29. The preceding functional comparison anchored on full-snapshot opening output covers required sources. Keep the list assertion only if deliberately enforcing fetch planning as an independent contract.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 15.10 · Low risk · 4 net lines

[src/server/services/providers/react-bench/react-bench.test.ts L7-9, 13](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/react-bench/react-bench.test.ts#L7)

The fake SOURCE fields modelFamilies, configurations, trials and maxTasksPerRepository are stripped by versionSchema at react-bench.ts:38–46. The property never checks stripping. Remove them or explicitly assert that extra metadata is excluded if that is the intended regression.

**Independent review.** SOURCE is local test data and react-bench.ts:38–46 allows exactly tasks/repositories/writeTasks/fixTasks for extraction. The four extras simulate tolerated metadata but the test checks no strip contract and dedicated independent fixture ingestion exercises real provider payloads. Remove only those four declarations.

### 2.47 · Low risk · 2 net lines

[src/server/services/providers/artificial-analysis/artificial-analysis.test.ts L88-89](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/artificial-analysis.test.ts#L88)

These two assertions retest generic finite/nonnegative validation covered by utils.test.ts:184–205. Keep speed's zero-specific assertion and verify the score/cost fields' wiring in the feed property.

**Independent review.** These assertions duplicate generic finite/nonnegative validation already covered by utils tests. The suite should retain source-specific wiring and speed behavior.

### 15.12 · Low risk · 1 net lines

[src/server/services/providers/higgsfield-arena/higgsfield-arena.test.ts L7, 102-104, 118-120](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/higgsfield-arena/higgsfield-arena.test.ts#L7)

Regression imports the same fixture both directly and via fixture-inputs. It identifies the run by an arbitrary rating that need not be unique. Find the produced variant by its canonical entryId and assert the source rating is present, or use the raw ID if surfaced publicly.

**Independent review.** fixture-inputs.ts:21,35 imports the same file. ModelVariant has no rawId, so entryId-only selection could pass if another nickname mapped there; preserve identity by using a single-row input for the target fixture or matching score plus canonical id with a uniqueness condition. Credit only duplicate import removal.

## Stale or obvious comments

### 5.27 · Low risk · 2 net lines

[src/ui/lib/comparison-plot-data.ts L317-325](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/comparison-plot-data.ts#L317)

Claim of one O(n) pass is false. There are subsequent point and series passes and nested name scanning at 426–427. Retain the input semantics at 323–325 and remove the misleading performance description.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 2.44 · Low risk · 1 net lines

[src/server/services/providers/artificial-analysis/artificial-analysis.ts L78](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/artificial-analysis.ts#L78)

Restates the value directly below.

**Independent review.** The comment repeats the value immediately below and adds no interpretation.

### 2.9 · Low risk · 1 net lines

[src/server/services/providers/index.ts L122](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/index.ts#L122)

Duplicates DEFAULT_SOURCES documentation at line 46 and the chained defaultRank call.

**Independent review.** The inline comment repeats the DEFAULT_SOURCES purpose already stated above and obscures the simple sort expression.

### 2.5 · Low risk · 1 net lines

[src/server/services/providers/metric-provider.ts L11](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/metric-provider.ts#L11)

The claim that each adapter only declares readers and a parser is stale: every concrete adapter must also implement toMetricRows and fetchPayload.

**Independent review.** MetricProvider requires metrics, toMetricRows, and fetchPayload. The comment describes only two of those required responsibilities.

### 2.11 · Low risk · 1 net lines

[src/server/services/providers/models-dev/listing.ts L110](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/models-dev/listing.ts#L110)

Restates the following refresh window and duplicates the same comment in models-dev.ts:45.

**Independent review.** The comment merely restates the refresh window and is duplicated in the provider implementation.

### 2.13 · Low risk · 1 net lines

[src/server/services/providers/models-dev/models-dev.ts L45](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/models-dev/models-dev.ts#L45)

Restates the following refresh window.

**Independent review.** This repeats the following refresh-window declaration and adds no separate constraint.

### 2.4 · Low risk · 1 net lines

[src/server/services/providers/utils.ts L78](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/utils.ts#L78)

Repeats the function signature without describing non-negative filtering, which is the actual behavior worth documenting.

**Independent review.** The comment omits the function’s nonnegative filtering, which is the behavior callers need to know.

### 5.23 · Low risk · 1 net lines

[src/ui/lib/chart-marks.ts L439](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/chart-marks.ts#L439)

The dashed-frontier comment is attached to the solid minor ruling style. PARETO_STYLE at 508–513 sets the dashed frontier and has a nearby mark explanation.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 5.9 · Low risk · 1 net lines

[src/ui/lib/usage.ts L145](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/usage.ts#L145)

Claims three significant figures, but 0.123 becomes 0.12%, and 100 becomes 100.0%. Delete misleading rounding claim or document the decimal-place rule.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

## Pass-through wrappers

### 5.21 · Low risk · 4 net lines

[src/ui/lib/chart-image.ts L433-435, 441, 457](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/chart-image.ts#L433)

ShareCardText only wraps title, has no independent users, and every caller in chart-share-menu.tsx can pass a string directly.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 2.8 · Low risk · 2 net lines

[src/server/services/providers/index.ts L90-93, 135](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/index.ts#L90)

taskCosts has one caller and only builds an optional object around taskCostsFrom; inline the property in the source info callback while retaining omission semantics.

**Independent review.** taskCosts has one caller and only conditionally wraps taskCostsFrom. Inlining preserves omission when no source borrows costs.

### 2.3 · Low risk · 1 net lines

[src/server/services/providers/utils.ts L131, 138, 150-159](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/utils.ts#L131)

LEVEL_ORDER is a readonly alias of KNOWN_LEVELS solely to widen .indexOf. Type the tuple as a readonly string array where needed, keeping KNOWN_LEVELS as the single table.

**Independent review.** LEVEL_ORDER adds no behavior and only widens the tuple for indexOf. Reusing KNOWN_LEVELS with an appropriate readonly type preserves ordering.

## Other simplifications

### 5.24 · Low risk · 2 net lines

[src/ui/lib/chart-marks.ts L532-536, 540](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/chart-marks.ts#L532)

paretoFrontierMark builds {point, position} pairs then maps position only. Project each found position to the coordinate tuple directly and keep the existing two-point cutoff.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 5.35 · Low risk · 2 net lines

[src/ui/lib/plot-labels.ts L469-476](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/plot-labels.ts#L469)

In the ordinary attempt without settled, settledNames is empty, undisturbing equals beside, and the find walks a concatenation with each candidate twice. Reuse beside directly unless there is a settled attempt to preserve.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

## Additional observations without net line savings

### 10.1 · Medium risk

[.agents/skills/verify-llm-graphs/journeys/usage-boards.mjs L28-41](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/.agents/skills/verify-llm-graphs/journeys/usage-boards.mjs#L28)

The journey claims to prove that each lazy Usage board is downloaded exactly once, but `arrived` counts every finished request whose URL merely contains `/_serverFn/`. It never records board identity or checks that the requests correspond to the expected boards. Any unrelated server-function request can make `boards > 1`, and duplicate requests for one board still pass as long as no request arrives during the second 3-second window. Track the board/server-function key and assert the expected set has one request each.

**Independent review.** SKILL.md:131 explicitly promises once per board. The test has meaningful separate assertions for opening boards offline, but usage-boards.mjs:28–41 counts all matching server functions without checking unique request keys. Repeat an early board request before the first sample and the aggregate count assertion still passes. Match the board function and serialized board identity or narrow the claim to the idle request burst.

### 11.1 · Low risk

[docs/launch-video-remotion/scripts/derive-data.mjs L118](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/docs/launch-video-remotion/scripts/derive-data.mjs#L118)

fmt.usd returns the identical expression in both branches of its ternary. Replace the conditional with a direct toFixed(2) formatter to remove the no-op branch. All four call sites use this formatter and there is no behavior difference.

**Independent review.** Both ternary arms are byte-for-byte identical. All four call sites consume the same string; a one-line simplification saves no physical lines.

### 11.2 · Low risk

[docs/launch-video-remotion/scripts/qa/qa.py L179](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/docs/launch-video-remotion/scripts/qa/qa.py#L179)

The report writes seconds and bar_line_seconds from the same cut / FPS expression for every transition. bar_line_seconds has no readers in the repository, so it is a duplicate, dead output field. Remove it or give it a distinct computed meaning.

**Independent review.** Both fields equal round(cut / FPS, 3). The local artifacts.py report consumer reads other transition keys; no repo reference or documented field contract names bar_line_seconds. Removing one field from the existing line saves zero physical lines.

### 2.37 · Low risk

[src/server/services/providers/arc-prize/arc-prize.ts L123-129, 132-149, 153-159](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/arc-prize/arc-prize.ts#L123)

configuration(row) runs three times per output row through toMetricRows and the two identical describe calls. Compute the run and its shared measurement once per row, wiring both score and cost to it with the same metadata.

**Independent review.** configuration(row) is pure but is recomputed for source id and both descriptions. Computing one run per row preserves values and avoids repeated parsing.

### 2.28 · Low risk

[src/server/services/providers/artificial-analysis/artificial-analysis.ts L51](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/artificial-analysis.ts#L51)

model_creator schema already projects exactly {name}; use row.model_creator ?? null.

**Independent review.** The schema transform creates exactly {name}; row.model_creator already has that shape or is null. Direct use preserves output.

### 15.2 · Low risk

[src/server/services/providers/artificial-analysis/effort.ts L83-90](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/effort.ts#L83)

When trailingDateLength is positive, it already leaves at least one leading word (utils.ts:226–250). A one-word remaining head is left alone by peelMarkers itself (line 54). Remove the redundant extra head length gate.

**Independent review.** utils.ts:220–250 only recognizes a suffix with at least one head word. The one-head case produces copied but value-identical arrays and null mode because peelMarkers loops only above length one. Keep the positive date check and simplify the predicate at line 86; this is a same-line replacement.

### 2.27 · Low risk

[src/server/services/providers/artificial-analysis/metrics.ts L25-27, 32-34](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/metrics.ts#L25)

Identical index-version label readers can share one description function.

**Independent review.** The two index-version readers are identical and can share one description callback without changing output.

### 2.22 · Medium risk

[src/server/services/providers/artificial-analysis/speech-to-text.ts L49-64](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/artificial-analysis/speech-to-text.ts#L49)

Replace this local Flight decoder with shared utility extracted from react-bench.ts:85–104. Keep its parser's independent record scanning.

**Independent review.** This is the third copy of the shared Flight decoder. Replacement cost is counted in item 20, so this range has zero additional net.

### 2.45 · Low risk

[src/server/services/providers/automation-bench/automation-bench.ts L37-38](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/automation-bench/automation-bench.ts#L37)

These repeat Zod 4 z.number finite validation.

**Independent review.** Zod 4 z.number already rejects non-finite values, making these finite calls redundant.

### 2.29 · Medium risk

[src/server/services/providers/budgetpixel-arena/budgetpixel-arena.test.ts L71](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/budgetpixel-arena/budgetpixel-arena.test.ts#L71)

Property takes sourceModelId expected value from the production helper used by the adapter, so regressions in display-name mapping pass this assertion. Use an independent literal table for the four generated display names.

**Independent review.** The property expected values are generated by budgetPixelModelName itself, so a regression in that helper can satisfy the test. Independent literals make the assertion meaningful.

### 2.39 · Low risk

[src/server/services/providers/budgetpixel-arena/budgetpixel-arena.ts L108-112](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/budgetpixel-arena/budgetpixel-arena.ts#L108)

Higgsfield arena lines 147–153 have the same vote-count, win-rate (fraction to one decimal percent), optional rank formatting. Extract the string formatter across these two boards, keeping timestamps and labels local.

**Independent review.** BudgetPixel and Higgsfield use the same vote, percentage, and optional-rank detail formatting. A shared formatter can preserve board labels and timestamps at the callers.

### 15.8 · Low risk

[src/server/services/providers/design-arena/design-arena.test.ts L122-129](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/design-arena/design-arena.test.ts#L122)

The integration within this property uses the production designArenaModel helper as the expected naming/configuration oracle. Cases at lines 60–67 should carry independent expected values, or leave naming to the dedicated property below and just check parser wiring with one independent example.

**Independent review.** Calling designArenaModel as its oracle still catches toMetricRows wiring, so preserve the naming/configuration assertions with independently declared values. The actual transformations are covered below in the standalone property. This is a test quality change, not a net deletion.

### 2.21 · Medium risk

[src/server/services/providers/design-arena/design-arena.ts L135-150](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/design-arena/design-arena.ts#L135)

Replace this local Flight decoder with a call to the shared utility extracted from react-bench.ts:85–104. Speech-to-text.ts:49–64 is another exact decoder.

**Independent review.** This is the second copy of the shared Flight decoder. Replacement cost is counted in item 20, so this range has zero additional net.

### 2.43 · Medium risk

[src/server/services/providers/design-arena/design-arena.ts L152-166](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/design-arena/design-arena.ts#L152)

Share balanced JSON slice reader with speech-to-text.ts:66–81. Net here is zero to keep shared helper counted only in its counterpart.

**Independent review.** This is the counterpart balanced-reader copy. The shared-helper addition is counted in item 42, leaving zero additional net here.

### 2.32 · Low risk

[src/server/services/providers/frontier-code/frontier-code.ts L99-101](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/frontier-code/frontier-code.ts#L99)

Single-purpose wrapper only maps the provider's 'na' sentinel to null before calling shared reasoningFromEffort. Keep the provider-specific behavior but apply it at the sole caller.

**Independent review.** The wrapper only converts FrontierCode’s provider-specific na sentinel before the shared helper. Inlining at the sole call preserves that behavior.

### 15.13 · Low risk

[src/server/services/providers/harbor/harbor.test.ts L52-62](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/harbor/harbor.test.ts#L52)

The guards never assert a complete coverage ratio equal to both trial totals is accepted, nor reject internally equal ratios inconsistent with the trial count. Generate coverage labels together with their semantic condition and assert price exactly when all three counts agree.

**Independent review.** harbor.ts:174–178 compares both ratio parts and row.n_trials, but the property uses independently generated counts and its branches omit both acceptance on equal matching ratios and rejection on equal mismatching ratios. Generate correlated inputs and preserve known-incomplete run regression and independent score assertion.

### 15.11 · Low risk

[src/server/services/providers/higgsfield-arena/higgsfield-arena.test.ts L69-71](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/higgsfield-arena/higgsfield-arena.test.ts#L69)

Oracle calls the production helper for expected sourceModelId. The dedicated property at lines 87–98 covers prefix behavior and the aggregation regression below covers aliases. Use an independent known-name result or omit this self-check.

**Independent review.** The expected ID uses the same production helper used by provider conversion, but that assertion catches wiring. Keep its contract with an independent expected name keyed to the synthetic cases. The adjacent dedicated property checks bare Claude names and the aggregation regression checks Nano Banana. A meaningful replacement need not save a line.

### 2.6 · Medium risk

[src/server/services/providers/metric-provider.ts L28](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/metric-provider.ts#L28)

The score/conversationalDynamics list duplicates benchmark-activity.ts:9. Centralize which metrics count, so refreshing a new qualifying axis cannot be skipped here while detected there.

**Independent review.** trackActivity hard-codes the same qualifying metric set as benchmark-activity. A new qualifying metric can diverge between detection and activity tracking.

### 2.49 · Medium risk

[src/server/services/providers/models-dev/listing.test.ts L48-56, 69](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/models-dev/listing.test.ts#L48)

The oracle mirrors the production qualification at listing.ts:13–16,30–40. Generate prices by policy classes with independent expected results, including a free input or output separately, to avoid risking synchronized mistakes.

**Independent review.** The test oracle repeats the production qualification policy, allowing synchronized mistakes. Independent policy-class inputs and expected results avoid that coupling.

### 2.10 · Low risk

[src/server/services/providers/models-dev/listing.ts L13](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/models-dev/listing.ts#L13)

Zod 4 number rejects infinities already. Drop .finite() while keeping nonnegative.

**Independent review.** Zod 4 z.number rejects non-finite values, so finite() is redundant while nonnegative remains meaningful.

### 2.14 · Low risk

[src/server/services/providers/models-dev/models-dev.ts L60](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/models-dev/models-dev.ts#L60)

Zod providerSchema at line 28 already strips the object to id and name, so append parsed.data directly.

**Independent review.** providerSchema already projects id and name. Spreading parsed.data is equivalent and removes a no-op reconstruction.

### 2.50 · Medium risk

[src/server/services/providers/react-bench/react-bench.test.ts L160-169](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/react-bench/react-bench.test.ts#L160)

The generated rows can already have identical IDs, and replacement passRate can equal the duplicated row's original score. Use a unique array keyed by ID and guarantee a different replacement score, so the property isolates the injected duplicate under the stated scenario.

**Independent review.** Generated rows may already share ids and the replacement score may equal the original, so the property does not isolate the injected duplicate. Unique ids and a guaranteed changed score are needed.

### 2.56 · Medium risk

[src/server/services/providers/terminal-bench/terminal-bench.ts L58-66](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/terminal-bench/terminal-bench.ts#L58)

If discovery of the page falls back to the existing edition at line 57 and reading that edition fails, refreshServed repeats the same network request immediately. Reuse the existing request promise when published and current coincide, preserving fallback requests for a different published edition.

**Independent review.** When published and current editions coincide, discover() reads current and refreshServed’s fallback reads current again after a failure. Reusing the in-flight promise removes the duplicate request while retaining different-edition fallback.

### 2.30 · Medium risk

[src/server/services/providers/utils.test.ts L39, 103, 120](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/providers/utils.test.ts#L39)

Ordering property derives the expected sequence from the implementation KNOWN_LEVELS array, so changing the actual order (e.g. swapping low and high) keeps the property green. Declare the public level hierarchy independently in the property.

**Independent review.** The property derives its expected ordering from KNOWN_LEVELS, so swapping the implementation order would remain green. An independent hierarchy is required.

### 1.4 · Medium risk

[src/server/services/x-posts/hn-posts.ts L289](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/x-posts/hn-posts.ts#L289)

The comment is truncated and repeats the helper name and implementation.

**Independent review.** Line 289 is visibly malformed English and can be corrected without behavior change.

### 1.49 · Medium risk

[src/server/services/x-posts/shown.test.ts L115-125](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/x-posts/shown.test.ts#L115)

The independent mirror regex misses the selfhosted.social pattern in examples.ts:52 and only asserts against authorHandle although production checks authorKey too. Include such fixtures in both fields. Do not remove this assertion or merge it into an oracle that calls blocklist.

**Independent review.** The mirror regex omits the selfhosted.social pattern and the test only varies authorHandle while production checks authorKey and authorHandle. The test can miss a real blocked-author regression.

### 1.19 · Medium risk

[src/server/services/x-posts/test-network.ts L3-7, 50](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/server/services/x-posts/test-network.ts#L3)

Header claims oEmbed coverage, but fetch only handles FxTwitter at 120–123 then falls through; xStatus documentation claims one video although it supports photo since the type option. Update or remove the stale descriptions.

**Independent review.** The comments claim broader oEmbed and media behavior than the implementation provides. They should be corrected to avoid misleading maintainers.

### 5.11 · Low risk

[src/ui/lib/chart-image.ts L221](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/chart-image.ts#L221)

Drop export from standaloneChartSvg. All calls are in this file, and chart-frame.tsx consumes svgPlotImage.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 5.12 · Low risk

[src/ui/lib/chart-marks.ts L36, 40](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/chart-marks.ts#L36)

LOGO_SIZE and CHART_LABEL_CLASS are used internally only. Remove exports.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 5.13 · Low risk

[src/ui/lib/chart-tooltip.ts L18](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/chart-tooltip.ts#L18)

pointTooltipContent is only called by the local chartTooltip. Remove its export.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 5.14 · Low risk

[src/ui/lib/comparison-plot-data.ts L6-7, 12](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/comparison-plot-data.ts#L6)

PLOT_AXES_2D, PLOT_AXES_3D and PlotMetrics are internal only. Remove exports.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.

### 5.10 · Low risk

[src/ui/lib/route-hydration.ts L14-15](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/route-hydration.ts#L14)

The comment says fixed upstream. GitHub API for TanStack/router#8576 reports it unmerged. Keep the workaround and describe the open upstream PR.

**Independent review.** GitHub PR 8576 remains open and unmerged, so workaround comment must not claim fixed upstream.

### 5.31 · Low risk

[src/ui/lib/theme-colors.ts L162](https://github.com/jagrat7/ai-empirically/blob/1253f24b249eb4779a31f9d6c762826c9bf30841/src/ui/lib/theme-colors.ts#L162)

The only caller, comparison-chart-3d.tsx:1435, destructures colors and resolve. version is required internally to refresh them, but is unused in the public return object.

**Independent review.** Source and callers reviewed. The proposed cleanup/bug fix is supported by the cited lines.
