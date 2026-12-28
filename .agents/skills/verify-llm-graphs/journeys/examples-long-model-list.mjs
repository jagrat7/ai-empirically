/**
 * Posts beside a model list taller than their usual cap fill the list's height, so no gap opens
 * under Show more. The fixture's lists are short, so this repeats their rows to make long ones.
 */
export default async function examplesLongModelList({ page, step, check }) {
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.goto("/examples?category=coding")
  const section = page.locator("section#coding")
  const toggle = section.getByRole("button", { name: /Show (more|less)/ })
  await toggle.waitFor({ timeout: 60_000 })
  await page.waitForTimeout(1_500)

  const heights = () =>
    section.evaluate((element) =>
      [...element.children].map((column) => {
        const top = column.getBoundingClientRect().top
        return Math.round(column.lastElementChild.getBoundingClientRect().bottom - top)
      }),
    )

  const long = await step("a long list", async () => {
    await section.locator("ul").evaluate((list) => {
      const rows = [...list.children]
      for (let index = 0; index < 35; index++) {
        list.append(rows[index % rows.length].cloneNode(true))
      }
    })
    await page.waitForTimeout(500)
    await toggle.scrollIntoViewIfNeeded()
    return heights()
  })
  check(long[0] > 768, `the list is taller than the usual cap: ${long[0]}`)
  check(Math.abs(long[0] - long[1]) <= 2, `the posts end with the list: ${long}`)

  await step("open and closed again", async () => {
    await toggle.click()
    const open = await heights()
    check(open[1] > long[1], `opening shows more: ${open}`)
    await toggle.click()
    const closed = await heights()
    check(Math.abs(closed[1] - long[1]) <= 2, `closing returns to the list's height: ${closed}`)
    return { open, closed }
  })
}
