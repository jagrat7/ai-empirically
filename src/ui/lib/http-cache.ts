import { REVALIDATE } from "#/packages/contracts"

/** A JSON answer tagged with `tag`, or an empty 304 when the browser already holds it. */
export function taggedJson(request: Request, tag: string, value: () => unknown) {
  const etag = `"${tag}"`
  const headers = { "Cache-Control": REVALIDATE, ETag: etag }

  if (matchesETag(request.headers.get("If-None-Match"), etag)) {
    return new Response(null, { status: 304, headers })
  }

  return Response.json(value(), { headers })
}

/** A browser can send several tags, and compression on the way out can weaken ours to W/"…". */
function matchesETag(header: string | null, etag: string) {
  if (header == null) return false
  if (header.trim() === "*") return true

  return header.split(",").some((candidate) => candidate.trim().replace(/^W\//, "") === etag)
}
