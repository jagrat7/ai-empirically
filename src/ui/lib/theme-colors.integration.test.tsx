// @vitest-environment jsdom
import { renderHook } from "@testing-library/react"
import { expect, it, vi } from "vitest"

import { resolveCssColor, useThemeColors } from "./theme-colors"

it("resolves the current theme after the last chart unmounts and another mounts", () => {
  const name = "--test-ink"
  const style = document.documentElement.style
  const context = {
    fillStyle: "",
    fillRect() {},
    getImageData() {
      const color = Number.parseInt(this.fillStyle.slice(1), 16)
      return { data: [color >> 16, (color >> 8) & 255, color & 255, 255] }
    },
  }
  const getContext = vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the color probe uses only these 2D canvas methods
    .mockImplementation(() => context as unknown as CanvasRenderingContext2D)

  try {
    style.setProperty(name, "#445566")
    const first = renderHook(useThemeColors)
    expect(first.result.current.resolve(`var(${name})`)).toBe("#445566")
    first.unmount()

    style.setProperty(name, "#778899")
    const next = renderHook(useThemeColors)
    expect(next.result.current.resolve(`var(${name})`)).toBe("#778899")

    expect(resolveCssColor("var(--missing)", "#112233")).toBe("#112233")
    expect(resolveCssColor("var(--missing)", "#aabbcc")).toBe("#aabbcc")
    next.unmount()
  } finally {
    style.removeProperty(name)
    getContext.mockRestore()
  }
})
