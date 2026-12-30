export const BROKEN_SCRIPTS = [
  `<script>self.__next_f.push([1,"oops)</script>`,
  // No closing parenthesis: the match must still stop at this script's own end tag.
  `<script>self.__next_f.push(oops</script>`,
  `<script>console.log(1)</script>`,
]

export function flightPage(
  flight: string,
  cuts: Array<number>,
  broken: Array<[number, string]> = [],
) {
  const points = [...new Set(cuts.map((cut) => cut % (flight.length + 1)))].toSorted(
    (left, right) => left - right,
  )
  const ends = [...points, flight.length]
  const scripts = [0, ...points].map(
    (start, index) =>
      `<script>self.__next_f.push(${JSON.stringify([1, flight.slice(start, ends[index])]).replaceAll("<", "\\u003c")})</script>`,
  )
  for (const [at, script] of broken) scripts.splice(at % (scripts.length + 1), 0, script)
  return scripts.join("")
}
