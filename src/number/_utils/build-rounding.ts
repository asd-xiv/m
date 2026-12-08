import { isPlainObject } from "../../is/is.js"
import { type } from "../../type/type.js"

type RoundOptions = {
  /**
   * The number of decimals to keep, an integer from 0 up
   *
   * @default 0
   */
  decimals?: number
}

// One type for round, trunc, ceil and floor
type RoundFn = {
  // Step: options now, input later
  (options: RoundOptions): (input: number) => number

  // Options and input together
  (options: RoundOptions, input: number): number

  // No decimals. Last, so `map(round, inputs)` picks it
  (input: number): number
}

/** Round a number to an integer, eg. `Math.round` or `Math.trunc` */
type RoundMode = (input: number) => number

// Move the decimal point by `exponent` places in the decimal text of the
// number, not by multiplying, so `1.005` becomes `100.5` and not
// `100.49999999999999`
const _shift = (input: number, exponent: number): number => {
  const [mantissa, power = "0"] = String(input).split("e")

  return Number(`${mantissa}e${Number(power) + exponent}`)
}

/**
 * Round a number to a count of decimals with a rounding mode, eg.
 * `Math.round`. Shift the decimal point in the number's text, so a binary
 * fraction does not round the wrong way.
 *
 * NaN, ±Infinity and ±0 pass to the mode as they are, so the result keeps the
 * sign of zero as `Math.round` does.
 *
 * @example
 * _roundDecimals(1.005, { name: "round", decimals: 2, mode: Math.round })
 * // => 1.01, where `Math.round(1.005 * 100) / 100` gives 1
 */
const _roundDecimals = (
  input: unknown,
  { name, decimals, mode }: { name: string; decimals: number; mode: RoundMode }
): number => {
  if (typeof input !== "number") {
    throw new TypeError(
      `@asd14/m/${name}: expected 'input' to be 'Number', got '${type(input)}'`
    )
  }

  if (decimals === 0 || input === 0 || !Number.isFinite(input)) {
    return mode(input)
  }

  const shifted = _shift(input, decimals)

  // More decimals than a number holds: the input is exact already
  if (!Number.isFinite(shifted)) {
    return input
  }

  const rounded = mode(shifted)

  return rounded === 0 ? rounded : _shift(rounded, -decimals)
}

/**
 * Check the options of a rounding function, and return its decimals, or
 * `defaultDecimals` when the options have none.
 *
 * @example
 * _getDecimals({ decimals: 2 }, { name: "round" })
 * // => 2
 *
 * _getDecimals({ decimals: -1 }, { name: "round" })
 * // throws "@asd14/m/round: expected 'options.decimals' to be 'NonNegativeInteger', got '-1'"
 */
const _getDecimals = (
  options: unknown,
  { name, defaultDecimals = 0 }: { name: string; defaultDecimals?: number }
): number => {
  if (!isPlainObject(options)) {
    throw new TypeError(
      `@asd14/m/${name}: expected 'options' to be 'Object', got '${type(options)}'`
    )
  }

  const { decimals = defaultDecimals } = options

  if (typeof decimals !== "number") {
    throw new TypeError(
      `@asd14/m/${name}: expected 'options.decimals' to be 'Number', got '${type(decimals)}'`
    )
  }

  if (!Number.isInteger(decimals) || decimals < 0) {
    throw new TypeError(
      `@asd14/m/${name}: expected 'options.decimals' to be 'NonNegativeInteger', got '${String(decimals)}'`
    )
  }

  return decimals
}

/**
 * Build a rounding function, eg. `round`, from a mode that rounds to an
 * integer, eg. `Math.round`. The rounding function takes a number alone, its
 * options alone to return a step, or both, and names itself in each error.
 *
 * @example
 * const round = _buildRounding({ name: "round", mode: Math.round })
 *
 * round({ decimals: 2 }, 1.005)
 * // => 1.01
 *
 * round("1.5")
 * // throws "@asd14/m/round: expected 'input' to be 'Number' or 'Object', got 'String'"
 */
const _buildRounding = ({
  name,
  mode,
}: {
  name: string
  mode: RoundMode
}): RoundFn =>
  ((...params: unknown[]) => {
    // @signature (input) or (options)
    if (params.length <= 1) {
      const input = params[0]

      if (typeof input === "number") {
        return _roundDecimals(input, { name, decimals: 0, mode })
      }

      if (isPlainObject(input)) {
        const decimals = _getDecimals(input, { name })

        return (nextInput: unknown) =>
          _roundDecimals(nextInput, { name, decimals, mode })
      }

      throw new TypeError(
        `@asd14/m/${name}: expected 'input' to be 'Number' or 'Object', got '${type(input)}'`
      )
    }

    // @signature (options, input)
    return _roundDecimals(params[1], {
      name,
      decimals: _getDecimals(params[0], { name }),
      mode,
    })
  }) as RoundFn

export { _buildRounding, _getDecimals }
export type { RoundFn, RoundOptions }
