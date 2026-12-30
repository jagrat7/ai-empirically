// @vitest-environment jsdom
import { fc, it } from "@fast-check/vitest"
import { fireEvent, render } from "@testing-library/react"
import { expect } from "vitest"

import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupTextarea } from "./ui/input-group"

it.prop([fc.boolean()])("focuses the grouped control when its addon is clicked", (multiline) => {
  const Control = multiline ? InputGroupTextarea : InputGroupInput
  const view = render(
    <InputGroup>
      <InputGroupAddon>Label</InputGroupAddon>
      <Control aria-label="Grouped control" />
    </InputGroup>,
  )

  try {
    fireEvent.click(view.getByText("Label"))
    expect(document.activeElement).toBe(view.getByRole("textbox", { name: "Grouped control" }))
  } finally {
    view.unmount()
  }
})
