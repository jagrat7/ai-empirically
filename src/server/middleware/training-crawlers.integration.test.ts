import { it } from "@fast-check/vitest"
import fc from "fast-check"
import { H3 } from "nitro/h3"
import { readFileSync } from "node:fs"
import { describe, expect } from "vitest"

import trainingCrawlers from "./training-crawlers"

const groups = readFileSync("public/robots.txt", "utf8")
  .split(/\n\s*\n/)
  .map((group) => ({
    agents: [...group.matchAll(/^User-agent: (.+)$/gm)].map(([, agent]) => agent),
    rule: /^Disallow:(.*)$/m.exec(group)?.[1].trim(),
  }))
const agentsWithRule = (rule: string) =>
  groups.filter((group) => group.rule === rule).flatMap((group) => group.agents)

const crawler = fc.constantFrom(...agentsWithRule("/"))
const allowed = fc.constantFrom(
  ...agentsWithRule(""),
  "Googlebot/2.1",
  "bingbot/2.0",
  "GoogleOther",
  "ChatGPT-User/1.0",
  "OAI-SearchBot/1.3",
  "Claude-User/1.0",
  "Claude-SearchBot/1.0",
  "PerplexityBot/1.0",
  "Perplexity-User/1.0",
  "meta-webindexer/1.1",
  "meta-externalfetcher/1.1",
  "Chrome/159.0.0.0 Safari/537.36",
)
const path = fc.constantFrom("/", "/examples", "/examples?models=a", "/usage", "/llms.txt")

const app = new H3().use(trainingCrawlers).all("/**", () => "page")
const visit = (address: string, agent: string) =>
  app.request(address, { headers: { "User-Agent": `Mozilla/5.0 (compatible; ${agent})` } })

describe("AI training crawlers", () => {
  it.prop([crawler, path, fc.boolean()])(
    "are refused every page, however their name is cased",
    async (agent, address, lower) => {
      const response = await visit(address, lower ? agent.toLowerCase() : agent)
      expect(response.status).toBe(403)
      expect(response.headers.get("Cache-Control")).toBe("no-store")
    },
  )

  it.prop([crawler])("can still read robots.txt", async (agent) => {
    expect((await visit("/robots.txt", agent)).status).toBe(200)
  })

  it.prop([allowed, path])("don't take anyone else down with them", async (agent, address) => {
    expect((await visit(address, agent)).status).toBe(200)
  })
})
