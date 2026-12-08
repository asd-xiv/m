import { isFunction, isPlainObject } from "../../is/is.js"
import { type } from "../../type/type.js"
import { _getDecimals } from "../_utils/build-rounding.js"
import { round } from "../round/round.js"

/**
 * Round a number to a count of decimals, eg. `round`, `trunc`, `ceil` or
 * `floor`
 */
type Rounding = (options: { decimals: number }, input: number) => number

type FormatDurationOptions = {
  /**
   * The number of decimals to keep below 100ms and in seconds, an integer from
   * 0 up
   *
   * @default 2
   */
  decimals?: number

  /**
   * How to round each unit
   *
   * @default round
   */
  rounding?: Rounding
}

type FormatDurationFn = {
  // Step: options now, input later
  (options: FormatDurationOptions): (input: number) => string

  // Options and input together
  (options: FormatDurationOptions, input: number): string

  // Default options. Last, so `map(formatDuration, inputs)` picks it
  (input: number): string
}

const DEFAULT_DECIMALS = 2

type UncheckedRounding = (...params: unknown[]) => unknown

type DurationOptions = { decimals: number; rounding: UncheckedRounding }

const _getOptions = (options: unknown): DurationOptions => {
  if (!isPlainObject(options)) {
    throw new TypeError(
      `@asd14/m/formatDuration: expected 'options' to be 'Object', got '${type(options)}'`
    )
  }

  const decimals = _getDecimals(options, {
    name: "formatDuration",
    defaultDecimals: DEFAULT_DECIMALS,
  })
  const { rounding = round } = options

  if (!isFunction(rounding)) {
    throw new TypeError(
      `@asd14/m/formatDuration: expected 'options.rounding' to be 'Function', got '${type(rounding)}'`
    )
  }

  return { decimals, rounding }
}

const _roundWith = (
  rounding: UncheckedRounding,
  { decimals, value }: { decimals: number; value: number }
): number => {
  const result: unknown = rounding({ decimals }, value)

  if (typeof result !== "number") {
    throw new TypeError(
      `@asd14/m/formatDuration: expected 'options.rounding(input)' to be 'Number', got '${type(result)}'`
    )
  }

  return result
}

const _formatDuration = (
  input: unknown,
  { decimals, rounding }: DurationOptions
): string => {
  if (typeof input !== "number") {
    throw new TypeError(
      `@asd14/m/formatDuration: expected 'input' to be 'Number', got '${type(input)}'`
    )
  }

  if (!Number.isFinite(input)) {
    throw new TypeError(
      `@asd14/m/formatDuration: expected 'input' to be 'FiniteNumber', got '${String(input)}'`
    )
  }

  // Round in each unit, from the smallest up, and keep the first that stays
  // below its limit, so 999.6ms rounds to 1000ms and prints "1s"
  const ms = _roundWith(rounding, { decimals, value: input })

  if (Math.abs(ms) < 100) return `${ms}ms`

  const wholeMs = _roundWith(rounding, { decimals: 0, value: input })

  if (Math.abs(wholeMs) < 1000) return `${wholeMs}ms`

  const seconds = _roundWith(rounding, { decimals, value: input / 1000 })

  if (Math.abs(seconds) < 60) return `${seconds}s`

  const wholeSeconds = _roundWith(rounding, {
    decimals: 0,
    value: input / 1000,
  })
  const sign = wholeSeconds < 0 ? "-" : ""
  const absSeconds = Math.abs(wholeSeconds)
  const minutes = Math.trunc(absSeconds / 60)

  return `${sign}${minutes}m ${absSeconds - minutes * 60}s`
}

/**
 * Format a duration in milliseconds as short text, in the largest unit it
 * reaches: `0.24ms`, `842ms`, `1.26s` or `1m 5s`.
 *
 * Units:
 *
 * - Below 100ms: milliseconds with `decimals` decimals, eg. `0.24ms`
 * - Below 1s: whole milliseconds, eg. `842ms`
 * - Below 1m: seconds with `decimals` decimals, eg. `1.26s`
 * - From 1m: minutes and whole seconds, eg. `1m 5s`
 *
 * `formatDuration` rounds in a unit before it picks the next one, so `999.6`
 * prints `1s`, not `1000ms`. It rounds with `round` unless `rounding` names
 * another function, eg. `trunc`.
 *
 * A negative duration takes one `-` for the whole value, eg. `-1m 5s`. A value
 * that rounds to 0 prints `0ms`, with no sign, eg. `-0.001`.
 *
 * With one argument, `formatDuration` takes a number as the input. It takes a
 * plain object as the options, and returns a step for `pipe` or `map`.
 *
 * @param {Object} [options] - { decimals?: number, rounding?: Function }, 2 decimals and `round` by default
 * @param {number} input - Duration in milliseconds
 *
 * @returns {string} The duration as text
 *
 * @throws {TypeError} When the input is NaN or ±Infinity:
 * `@asd14/m/formatDuration: expected 'input' to be 'FiniteNumber', got 'NaN'`
 * @throws {TypeError} When `decimals` is not an integer from 0 up, eg. `1.5`:
 * `@asd14/m/formatDuration: expected 'options.decimals' to be 'NonNegativeInteger', got '1.5'`
 *
 * @example
 * formatDuration(0.2449)
 * // => "0.24ms"
 *
 * formatDuration(1264.09)
 * // => "1.26s"
 *
 * formatDuration(65_000)
 * // => "1m 5s"
 *
 * formatDuration(-842)
 * // => "-842ms"
 *
 * formatDuration(999.6)
 * // => "1s"
 *
 * map(formatDuration, [5, 1500])
 * // => ["5ms", "1.5s"]
 *
 * formatDuration({ decimals: 1, rounding: trunc }, 1299)
 * // => "1.2s"
 *
 * type FindDurationText = (input: { durationMs: number }) => string
 *
 * const findDurationText: FindDurationText = pipe(
 *   read("durationMs"),
 *   formatDuration({ decimals: 0 })
 * )
 *
 * findDurationText({ durationMs: 1500 })
 * // => "2s"
 *
 * @name formatDuration
 * @tag Number
 *
 * @see {@link round} to round milliseconds the same way, eg. for JSON
 * @see {@link trunc} to drop the decimals instead of rounding them
 */
const formatDuration = ((...params: unknown[]) => {
  // @signature (input) or (options)
  if (params.length <= 1) {
    const input = params[0]

    if (typeof input === "number") {
      return _formatDuration(input, _getOptions({}))
    }

    if (isPlainObject(input)) {
      const options = _getOptions(input)

      return (nextInput: unknown) => _formatDuration(nextInput, options)
    }

    throw new TypeError(
      `@asd14/m/formatDuration: expected 'input' to be 'Number' or 'Object', got '${type(input)}'`
    )
  }

  // @signature (options, input)
  return _formatDuration(params[1], _getOptions(params[0]))
}) as FormatDurationFn

export { formatDuration }
export type { FormatDurationFn, FormatDurationOptions, Rounding }
