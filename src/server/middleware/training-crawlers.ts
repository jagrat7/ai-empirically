import { defineHandler } from "nitro/h3"

import { NO_STORE } from "#/packages/contracts"

const TRAINING_CRAWLER =
  /meta-externalagent|GPTBot|Reflectionbot|ClaudeBot|CCBot|Bytespider|Amazonbot/i

export default defineHandler(({ req }) => {
  if (!TRAINING_CRAWLER.test(req.headers.get("User-Agent") ?? "")) return undefined
  if (new URL(req.url).pathname === "/robots.txt") return undefined

  return new Response("AI training crawlers aren't allowed here. See /robots.txt.\n", {
    status: 403,
    headers: { "Cache-Control": NO_STORE, "Content-Type": "text/plain; charset=utf-8" },
  })
})
