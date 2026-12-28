/**
 * A model list too long for its section scrolls inside it, so the section keeps its height. The
 * fixture's lists are short, so this repeats their rows to make a long one.
 */
export default async function examplesLongModelList({ page, step, check }) {
  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto("/examples?category=coding")
    const section = page.locator("section#coding")
    const list = section.locator("ul").first()
    await section.getByRole("button", { name: "Show more" }).waitFor({ timeout: 60_000 })
    await page.waitForTimeout(1_500)

    const sectionHeight = () => section.evaluate((element) => element.offsetHeight)
    const short = await sectionHeight()

    const long = await step(`a long list at ${width}`, async () => {
      await list.evaluate((element) => {
        const rows = [...element.children]
        for (let index = 0; index < 35; index++) {
          element.append(rows[index % rows.length].cloneNode(true))
        }
      })
      await page.waitForTimeout(500)
      return { short, long: await sectionHeight() }
    })
    check(Math.abs(long.long - short) <= 1, `the section keeps its height: ${short}`)

    const last = await step(`scrolled to its end at ${width}`, async () => {
      await list.hover()
      await page.mouse.wheel(0, 3_000)
      await page.waitForTimeout(500)
      return list.evaluate((element) => ({
        scrolled: element.scrollTop,
        below: Math.round(
          element.lastElementChild.getBoundingClientRect().bottom -
            element.getBoundingClientRect().bottom,
        ),
      }))
    })
    check(last.scrolled > 0 && last.below <= 1, "the last model scrolls into view")
  }
}
