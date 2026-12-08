import test from "tape"

import { _buildRounding, _getDecimals } from "./build-rounding.js"
import { map } from "../../map/map.js"
import { pipe } from "../../pipe/pipe.js"
import { read } from "../../read/read.js"

const round = _buildRounding({ name: "round", mode: Math.round })
const trunc = _buildRounding({ name: "trunc", mode: Math.trunc })

test("_buildRounding - valid", t => {
  t.equal(round(1.4), 1, "given [a number alone] should [keep no decimals]")
  t.equal(
    round({ decimals: 2 }, 3.14159),
    3.14,
    "given [2 decimals] should [keep 2]"
  )
  t.equal(
    round({ decimals: 1 }, 1234.5678),
    1234.6,
    "given [1 decimal] should [round it]"
  )
  t.equal(
    round({ decimals: 2 }, -1.255),
    -1.25,
    "given [a negative number] should [shift it as a positive one]"
  )

  // Curried
  t.equal(
    round({ decimals: 2 })(3.14159),
    3.14,
    "given [options alone] should [return a step that rounds a number]"
  )
  t.deepEqual(
    map(round, [1.4, 1.6]),
    [1, 2],
    "given [the function as a map step] should [round each number]"
  )

  {
    type FindDurationMs = (input: { durationMs: number }) => number

    const findDurationMs: FindDurationMs = pipe(
      read("durationMs"),
      round({ decimals: 2 })
    )

    t.equal(
      findDurationMs({ durationMs: 842.376 }),
      842.38,
      "given [a step in a declared pipe] should [round the value]"
    )
  }

  t.end()
})

test("_buildRounding - edge", t => {
  t.equal(
    round({ decimals: 2 }, 1.005),
    1.01,
    "given [1.005, which is 1.00499… in binary] should [round it up]"
  )
  t.equal(
    trunc({ decimals: 2 }, 1.13),
    1.13,
    "given [1.13, whose product by 100 is 112.99…] should [keep 1.13]"
  )
  t.equal(
    round({ decimals: 2 }, 1e-7),
    0,
    "given [a number in exponent notation] should [shift its exponent]"
  )
  t.equal(
    round({ decimals: 2 }, 1.5e21),
    1.5e21,
    "given [a large number in exponent notation] should [keep it]"
  )
  t.equal(
    round({ decimals: 400 }, 1.5),
    1.5,
    "given [more decimals than a number holds] should [return the input]"
  )
  t.ok(
    Object.is(round({ decimals: 2 }, -0.004), -0),
    "given [a negative number that rounds to zero] should [return -0, as Math.round does]"
  )
  t.ok(
    Object.is(round({ decimals: 2 }, -0), -0),
    "given [-0] should [return -0]"
  )
  t.ok(
    Number.isNaN(round({ decimals: 2 }, Number.NaN)),
    "given [NaN] should [return NaN]"
  )
  t.equal(
    round({ decimals: 2 }, -Infinity),
    -Infinity,
    "given [-Infinity] should [return -Infinity]"
  )

  t.end()
})

test("_buildRounding - invalid", t => {
  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
      round("1.5")
    },
    /@asd14\/m\/round: expected 'input' to be 'Number' or 'Object', got 'String'/,
    "given [a string alone] should [throw TypeError]"
  )
  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
      round({ decimals: 2 }, "1.5")
    },
    /@asd14\/m\/round: expected 'input' to be 'Number', got 'String'/,
    "given [options and a string] should [throw TypeError]"
  )
  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
      round({ decimals: 2 })("1.5")
    },
    /@asd14\/m\/round: expected 'input' to be 'Number', got 'String'/,
    "given [a string to the step] should [throw TypeError]"
  )

  t.end()
})

test("_getDecimals - valid", t => {
  t.equal(
    _getDecimals({ decimals: 2 }, { name: "round" }),
    2,
    "given [decimals] should [return them]"
  )
  t.equal(
    _getDecimals({}, { name: "round" }),
    0,
    "given [no decimals] should [return 0]"
  )
  t.equal(
    _getDecimals({}, { name: "formatDuration", defaultDecimals: 2 }),
    2,
    "given [no decimals and a default] should [return the default]"
  )

  t.end()
})

test("_getDecimals - invalid", t => {
  t.throws(
    () => _getDecimals("2", { name: "round" }),
    /@asd14\/m\/round: expected 'options' to be 'Object', got 'String'/,
    "given [a string as options] should [throw TypeError]"
  )
  t.throws(
    () => _getDecimals({ decimals: "2" }, { name: "round" }),
    /expected 'options.decimals' to be 'Number', got 'String'/,
    "given [a string as decimals] should [throw TypeError]"
  )
  t.throws(
    () => _getDecimals({ decimals: -1 }, { name: "round" }),
    /expected 'options.decimals' to be 'NonNegativeInteger', got '-1'/,
    "given [negative decimals] should [throw TypeError]"
  )
  t.throws(
    () => _getDecimals({ decimals: 1.5 }, { name: "round" }),
    /expected 'options.decimals' to be 'NonNegativeInteger', got '1.5'/,
    "given [fractional decimals] should [throw TypeError]"
  )

  t.end()
})
