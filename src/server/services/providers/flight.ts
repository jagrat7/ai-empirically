const FLIGHT_PUSH = "self.__next_f.push("

/** Decodes each React Flight script independently so malformed chunks cannot spill over. */
export function flightText(html: string) {
  return html
    .split("</script>")
    .map((script) => {
      const call = script.lastIndexOf(FLIGHT_PUSH)
      const body = call < 0 ? "" : script.slice(call + FLIGHT_PUSH.length).trimEnd()
      if (!body.endsWith(")")) return ""
      try {
        const chunk: unknown = JSON.parse(body.slice(0, -1))
        return Array.isArray(chunk) && typeof chunk[1] === "string" ? chunk[1] : ""
      } catch {
        return ""
      }
    })
    .join("")
}

/** Reads a JSON array or object beginning at start, respecting strings and escapes. */
export function balancedJson(text: string, start: number, error: string): unknown {
  let depth = 0
  let inString = false
  for (let index = start; index < text.length; index++) {
    const char = text[index]
    if (inString) {
      if (char === "\\") index++
      else if (char === '"') inString = false
    } else if (char === '"') inString = true
    else if (char === "{" || char === "[") depth++
    else if ((char === "}" || char === "]") && --depth === 0)
      return JSON.parse(text.slice(start, index + 1))
  }
  throw new Error(error)
}
