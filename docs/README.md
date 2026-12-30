<div align="center">

<img src="../public/logo192.png" alt="AI Empirically seal: a TRUST ME BRO stamp" width="120" />

# AI Empirically

**Compare AI models by benchmarks, real examples and usage.**

[**Open AI Empirically →**](https://aiempirically.fyi)

</div>

<br />

<a href="https://aiempirically.fyi/?x=cost&y=score">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/chart-dark.png" />
    <img src="images/chart-light.png" alt="Coding score plotted against task cost for nine frontier models, with the Pareto frontier drawn as a dashed line" />
  </picture>
</a>

## Why

I just want a calm way to find out which model is good at what, without digging through ten different sites and countless tables and graphs.

Every leaderboard publishes its own slice of the picture. One has coding scores, another image or video ratings, another speech accuracy, cost or speed. Answering _"which coding model gives me the best score per dollar?"_ or _"which image model is worth trying?"_ shouldn't mean opening ten tabs and doing the math yourself.

So AI Empirically pulls those benchmarks into one place, for coding, images, video, speech, automation, puzzles, writing and speed. Beside them it shows real things people made with each model, and how much models get used.

## What you can do

<table>
  <tr>
    <td width="50%" valign="top">
      <b>📈 Compare any two metrics</b><br />
      Pick a category (Coding, Image, Video, Text to speech, Speech to speech, Speech to text, Automation, Puzzles, Writing, Speed) or choose X and Y metrics like score, task cost, token price, speed, duration, output tokens and context length. Switch between scatter, bar and quadrant views, with log scale where it fits.
    </td>
    <td width="50%" valign="top">
      <b>🧊 Add a third axis</b><br />
      Set a Z metric and the chart becomes a cube you can rotate, with front and top views.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <b>🏆 See the Pareto frontier</b><br />
      On 2D scatter plots of score against a tradeoff metric like cost, duration, output tokens or speed, a dashed line joins the variants no other variant beats on both axes.
    </td>
    <td width="50%" valign="top">
      <b>🧠 Reasoning levels kept apart</b><br />
      Each effort setting (low, high, max…) stays separate as its own point or bar, and scatter and 3D views join one model's settings into a curve.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <b>🔗 Share, export, download</b><br />
      Every chart lives in its URL. Copy the link, save a PNG, or download the data as CSV.
    </td>
    <td width="50%" valign="top">
      <b>🔎 Sources on every point</b><br />
      Each axis and tooltip names its benchmark, with the date and run details where the source gives them. The Sources dialog links out to every leaderboard.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <b>📱 Works on your phone</b><br />
      Graphs, Examples and Usage all fit a mobile screen.
    </td>
    <td width="50%" valign="top">
      <b>🌗 Light and dark</b><br />
      Follows your system theme, or pick one.
    </td>
  </tr>
</table>

<table>
  <tr>
    <td valign="top">
      <a href="https://aiempirically.fyi/?x=cost&y=score&z=duration&ySource=terminalBench">
        <img src="images/chart-3d.png" width="620" alt="3D chart of score, task cost and task duration" />
      </a>
      <p align="center"><sub>Score, cost and duration in 3D</sub></p>
    </td>
    <td valign="top">
      <a href="https://aiempirically.fyi/?x=cost&y=score">
        <img src="images/mobile.png" width="196" alt="The chart on a phone-sized screen" />
      </a>
      <p align="center"><sub>On a phone</sub></p>
    </td>
  </tr>
</table>

## Examples

Numbers only tell part of the story. [Examples](https://aiempirically.fyi/examples) collects posts from X, Bluesky and Hacker News showing things people actually made with each model, with images, videos and writing excerpts.

Each category sits beside its ranked model list and a **Chart** button that opens those models on the graph. Filter by category (Shift-click to combine more than one) or by model, and sort by **Newest** or **Most liked**. When there are posts for the models on a chart, its **Examples** button and point tooltips jump straight to them.

<a href="https://aiempirically.fyi/examples">
  <img src="images/examples.webp" alt="Examples page showing coding posts with media beside the FrontierCode 2.0 model ranking" />
</a>

## Usage

[Usage](https://aiempirically.fyi/usage) tracks which models people are actually running and talking about.

- **API usage** ranks models by share of API tokens over the last 7 days across OpenRouter and Vercel AI Gateway, with trend sparklines and 7-day change. Switch sources with the **via** picker, or filter by **Coding** (OpenRouter weekly token share), **Image** (Vercel image generations) or **Video** (Vercel video generations).
- **Mentions** counts posts naming each recent model over the last 7 days on Bluesky and Hacker News, combined or per site.

Search or pick models to narrow the board. Click an API usage row for its full trend chart, or a Mentions row for its count on each site.

<a href="https://aiempirically.fyi/usage">
  <img src="images/usage.webp" alt="Usage page ranking models by share of API tokens over the last 7 days, with trend sparklines and 7-day change" />
</a>

## Try these

| Question                                                          | Link                                                                                                                        |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Which coding model gives the most for its cost?                   | [Score vs task cost on FrontierCode](https://aiempirically.fyi/?x=cost&y=score&ySource=frontierCode)                        |
| Which image model gives the best rating per dollar?               | [Image rating vs cost per image on DesignArena](https://aiempirically.fyi/?x=cost&y=score&ySource=designArena)              |
| Do people prefer the expensive models?                            | [Arena rating vs token price](https://aiempirically.fyi/?x=price&y=score&ySource=arena)                                     |
| What's the tradeoff between quality, cost and speed on agent work? | [Terminal-Bench score, cost and duration in 3D](https://aiempirically.fyi/?x=cost&y=score&z=duration&ySource=terminalBench) |
| What are people actually making with each model?                  | [Browse examples by category](https://aiempirically.fyi/examples)                                                           |
| Which models are getting the most API traffic and mentions?       | [See usage trends](https://aiempirically.fyi/usage)                                                                         |

<a href="https://aiempirically.fyi/?x=price&y=score&ySource=arena">
  <img src="images/chart-arena.png" alt="Arena Text preference rating plotted against blended token price" />
</a>

## Where the data comes from

| Source                                                                                                                                                                                                                               | What it adds                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| [Artificial Analysis](https://artificialanalysis.ai/)                                                                                                                                                                                | Intelligence Index, task cost, token prices, output speed                       |
| Artificial Analysis [Image](https://artificialanalysis.ai/text-to-image/arena), [Video](https://artificialanalysis.ai/text-to-video/arena) and [Speech](https://artificialanalysis.ai/text-to-speech/arena) Arenas                   | Human preference ratings for image, video and text-to-speech models             |
| [Artificial Analysis Speech to Text](https://artificialanalysis.ai/speech-to-text/non-streaming)                                                                                                                                     | Word accuracy and price per 1,000 minutes of audio                              |
| [Artificial Analysis Speech to Speech](https://artificialanalysis.ai/speech-to-speech) (Big Bench Audio, Full Duplex Bench, τ-Voice)                                                                                                 | Speech reasoning, conversational dynamics and voice agent scores                |
| [FrontierCode](https://cognition.com/frontiercode)                                                                                                                                                                                   | Coding scores, task cost, output tokens per task                                |
| [Terminal-Bench 4.1](https://www.tbench.ai/) | Terminal task scores, task cost, task duration |
| [Terminal-Bench Science](https://www.terminal-bench-science.ai/) | Scientific task scores, task cost |
| [CursorBench](https://cursor.com/evals)                                                                                                                                                                                              | Coding scores in Cursor, task cost, output tokens per task                      |
| [ReactBench](https://www.reactbench.com/)                                                                                                                                                                                            | React coding scores, task cost, output tokens per task                          |
| DesignArena ([Image](https://intelligence.ai/leaderboard/image/image), [Video](https://intelligence.ai/leaderboard/video/video), [Text to Speech](https://intelligence.ai/leaderboard/audio/tts))                                    | Preference ratings, time per generation, vote counts, and cost for images and videos                   |
| [Higgsfield Arena](https://higgsfield.ai/arena) (Image and Video)                                                                                                                                                                    | Preference ratings, vote counts                                                 |
| [BudgetPixel Arena](https://budgetpixel.com/arena/leaderboard)                                                                                                                                                                       | Image preference ratings, time per image, vote counts                           |
| [AutomationBench](https://zapier.com/benchmarks)                                                                                                                                                                                     | Workflow reliability (pass^5), task cost                                        |
| [ARC Prize · ARC-AGI-2](https://arcprize.org/leaderboard)                                                                                                                                                                            | Reasoning scores, task cost                                                     |
| [Arena Text](https://arena.ai/leaderboard/text)                                                                                                                                                                                      | Human preference ratings, vote counts                                           |
| [models.dev](https://models.dev/)                                                                                                                                                                                                    | Model catalog, context length, each lab's own token prices                      |
| [OpenRouter](https://openrouter.ai/rankings)                                                                                                                                                                                         | Daily share of API tokens, weekly coding token share                            |
| [Vercel AI Gateway](https://vercel.com/ai-gateway/leaderboards)                                                                                                                                                                      | Daily share of API tokens, image generations and video generations              |
| [Bluesky](https://bsky.app/search) and [Hacker News](https://hn.algolia.com/)                                                                                                                                                        | Weekly model mention counts                                                     |

Data refreshes automatically from each source.

### Honest numbers

- **No mixing.** A score from one benchmark is never blended with another's.
- **No guessing.** Task cost is what the benchmark reported, never derived from token prices. An unknown reasoning setting stays unknown.
- **No hidden context.** Every axis, tooltip and usage board names its source, and the Sources dialog links back to where it came from.

The exact meaning of terms like _score_, _task cost_ and _token price_ is in [CONTEXT.md](../CONTEXT.md).

## For AI agents

Ask your assistant for a chart and it can build the link for you. [`/llms.txt`](https://aiempirically.fyi/llms.txt) explains how chart links work and lists every metric, source and model id. An agent that requests any chart link with `Accept: text/markdown` gets that chart described in words.

## Contributing

Want to run it locally or add a benchmark? See [CONTRIBUTING.md](CONTRIBUTING.md).
