import test from "tape"

import { formatDuration } from "./format-duration.js"
import { map } from "../../map/map.js"
import { pipe } from "../../pipe/pipe.js"
import { read } from "../../read/read.js"
import { ceil } from "../ceil/ceil.js"
import { round } from "../round/round.js"
import { trunc } from "../trunc/trunc.js"

test("formatDuration - valid", t => {
  t.equal(
    formatDuration(0.2449),
    "0.24ms",
    "given [less than 100ms] should [keep 2 decimals]"
  )
  t.equal(
    formatDuration(842.37),
    "842ms",
    "given [less than 1s] should [keep whole milliseconds]"
  )
  t.equal(
    formatDuration(1264.09),
    "1.26s",
    "given [less than 1m] should [write seconds with 2 decimals]"
  )
  t.equal(
    formatDuration(65_000),
    "1m 5s",
    "given [1m or more] should [write minutes and whole seconds]"
  )
  t.equal(
    formatDuration(-1264.09),
    "-1.26s",
    "given [a negative duration] should [write it as a positive one, with a sign]"
  )
  t.equal(
    formatDuration(-65_000),
    "-1m 5s",
    "given [a negative duration of 1m or more] should [write one sign for the whole value]"
  )
  t.equal(
    formatDuration({ decimals: 1, rounding: trunc }, 1299),
    "1.2s",
    "given [trunc as the rounding] should [drop the decimals]"
  )
  t.equal(
    formatDuration({ decimals: 0 }, 0.6),
    "1ms",
    "given [0 decimals] should [write whole milliseconds]"
  )

  // Curried
  t.deepEqual(
    map(formatDuration, [5, 1500]),
    ["5ms", "1.5s"],
    "given [formatDuration as a map step] should [format each duration]"
  )

  {
    type FindDurationText = (input: { durationMs: number }) => string

    const findDurationText: FindDurationText = pipe(
      read("durationMs"),
      formatDuration({ decimals: 0 })
    )

    t.equal(
      findDurationText({ durationMs: 1500 }),
      "2s",
      "given [a step with 0 decimals in a pipe] should [round the seconds]"
    )
  }

  {
    const durationMs = 0.249

    t.equal(
      formatDuration(durationMs),
      `${round({ decimals: 2 }, durationMs)}ms`,
      "given [a duration below 100ms] should [write what round gives, as JSON does]"
    )
  }

  t.end()
})

test("formatDuration - edge", t => {
  t.equal(
    formatDuration(99.996),
    "100ms",
    "given [99.996ms, which rounds to 100ms] should [write whole milliseconds]"
  )
  t.equal(
    formatDuration(999.6),
    "1s",
    "given [999.6ms, which rounds to 1000ms] should [write seconds]"
  )
  t.equal(
    formatDuration(59_996),
    "1m 0s",
    "given [59.996s, which rounds to 60s] should [write minutes]"
  )
  t.equal(
    formatDuration(119_600),
    "2m 0s",
    "given [119.6s, which rounds to 120s] should [carry the seconds to the minutes]"
  )
  t.equal(
    formatDuration(3_700_000),
    "61m 40s",
    "given [more than 1h] should [write minutes]"
  )
  t.equal(formatDuration(0), "0ms", "given [0] should [write 0ms]")
  t.equal(formatDuration(-0), "0ms", "given [-0] should [write 0ms]")
  t.equal(
    formatDuration(-0.001),
    "0ms",
    "given [a negative value that rounds to 0] should [write 0ms]"
  )
  t.equal(
    formatDuration({ rounding: ceil }, -65_900),
    "-1m 5s",
    "given [ceil and a negative duration] should [round the signed value]"
  )

  t.end()
})

test("formatDuration - invalid", t => {
  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
      formatDuration("1s")
    },
    /@asd14\/m\/formatDuration: expected 'input' to be 'Number' or 'Object', got 'String'/,
    "given [a string as the only argument] should [throw TypeError]"
  )
  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
      formatDuration({ decimals: 2 }, "1s")
    },
    /@asd14\/m\/formatDuration: expected 'input' to be 'Number', got 'String'/,
    "given [a string as input] should [throw TypeError]"
  )
  t.throws(
    () => formatDuration(Number.NaN),
    /@asd14\/m\/formatDuration: expected 'input' to be 'FiniteNumber', got 'NaN'/,
    "given [NaN] should [throw TypeError]"
  )
  t.throws(
    () => formatDuration(Infinity),
    /expected 'input' to be 'FiniteNumber', got 'Infinity'/,
    "given [Infinity] should [throw TypeError]"
  )
  t.throws(
    () => formatDuration({})(-Infinity),
    /expected 'input' to be 'FiniteNumber', got '-Infinity'/,
    "given [-Infinity to the step] should [throw TypeError]"
  )
  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'FormatDurationOptions'
      formatDuration("2", 1500)
    },
    /@asd14\/m\/formatDuration: expected 'options' to be 'Object', got 'String'/,
    "given [a string as options] should [throw TypeError]"
  )
  t.throws(
    () => formatDuration({ decimals: -1 }, 1500),
    /@asd14\/m\/formatDuration: expected 'options.decimals' to be 'NonNegativeInteger', got '-1'/,
    "given [negative decimals] should [throw TypeError]"
  )
  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to type 'Rounding'
      formatDuration({ rounding: "round" }, 1500)
    },
    /@asd14\/m\/formatDuration: expected 'options.rounding' to be 'Function', got 'String'/,
    "given [a string as rounding] should [throw TypeError]"
  )
  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to type 'number'
      formatDuration({ rounding: () => "1" }, 1500)
    },
    /@asd14\/m\/formatDuration: expected 'options.rounding\(input\)' to be 'Number', got 'String'/,
    "given [a rounding that returns a string] should [throw TypeError]"
  )

  t.end()
})
