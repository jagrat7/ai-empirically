import { BACKGROUND_PARTS_TIMEOUT_MS } from "#/packages/contracts"

/** Runs the task once the browser is first idle. Answers a function that calls it off. */
export function whenIdle(task: () => void) {
  if (typeof requestIdleCallback !== "function") {
    const timer = setTimeout(task, 200)
    return () => clearTimeout(timer)
  }
  const handle = requestIdleCallback(task, { timeout: BACKGROUND_PARTS_TIMEOUT_MS })
  return () => cancelIdleCallback(handle)
}
